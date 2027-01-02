// A depth-buffered, low-resolution view for browsers without WebGL.
// It uses the same building meshes, coordinates, and camera as the GPU view.
export function softwareRenderer(canvas, campus, {useCameraNear=false,worldMatrices=false}={}) {
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw new Error('Canvas unavailable');
  let image, pixels, depth, width, height;
  const rgba=(r,g,b)=>0xff000000|(b<<16)|(g<<8)|r;
  function mix(from,to,amount){
    const red=(from&255)*(1-amount)+(to&255)*amount;
    const green=((from>>8)&255)*(1-amount)+((to>>8)&255)*amount;
    const blue=((from>>16)&255)*(1-amount)+((to>>16)&255)*amount;
    return rgba(Math.round(red),Math.round(green),Math.round(blue));
  }
  function batch(mesh){
    const positions=mesh.geometry.attributes.position.array, normals=mesh.geometry.attributes.normal;
    const indices=mesh.geometry.index?.array;
    const base=mesh.material.color.clone().convertLinearToSRGB();
    const tint=mesh.geometry.attributes.color;
    const atlas=mesh.material.map?.image;
    const isSign=mesh.userData.architecture==='signs'&&atlas;
    const texture=isSign?{data:atlas.data,size:atlas.width,rows:atlas.height,uv:mesh.geometry.attributes.uv.array,plate:mesh.geometry.attributes.plate?.array}:null;
    const count=indices?.length??positions.length/3;
    const colors=new Uint32Array(count/3);
    const normal=worldMatrices&&normals?mesh.position.clone():null;
    if(normal)mesh.normalMatrix.getNormalMatrix(mesh.matrixWorld);
    for(let i=0;i<count;i+=3) {
      const j=indices?indices[i]:i;
      if(normal)normal.fromBufferAttribute(normals,j).applyNormalMatrix(mesh.normalMatrix);
      const light=normal?Math.max(0,-normal.x*.44+normal.y*.75+normal.z*.49)
        :normals?Math.max(0,-normals.getX(j)*.44+normals.getY(j)*.75+normals.getZ(j)*.49):1;
      if(tint)base.fromBufferAttribute(tint,j).convertLinearToSRGB();
      const shade=normals?.69+.31*light:1;
      colors[i/3]=rgba(Math.round(255*base.r*shade),Math.round(255*base.g*shade),Math.round(255*base.b*shade));
    }
    return {mesh,texture,positions,indices,colors,opacity:mesh.material.transparent?mesh.material.opacity:1,transformed:new Float32Array(positions.length)};
  }
  const batches=campus.children.map(batch);
  let additional=[],pulse=[],districts=[],vehicle=[],vehicleZ=0,shuttle=[],shuttlePose={x:0,y:0,z:0,yaw:0};
  const prepared=new WeakMap();

  function setSize(w,h){
    const scale=Math.min(1,680/w,460/h);
    const nextW=Math.max(1,Math.round(w*scale)),nextH=Math.max(1,Math.round(h*scale));
    if(nextW===width && nextH===height)return;
    width=canvas.width=nextW;height=canvas.height=nextH;
    image=ctx.createImageData(width,height);pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(width*height);
  }
  // Screen space barycentric coordinates interpolate reciprocal depth linearly.
  function triangle(ax,ay,az,bx,by,bz,cx,cy,cz,color,opacity,frontOnly,texture,uv) {
    const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    // Atlas labels and solid ink use FrontSide in WebGL. Projected Y points
    // down, so a positive winding is the unreadable back of a label.
    // Discard it before the depth write, also for near-clipped triangles.
    if(Math.abs(area)<.001||(frontOnly&&area>0))return;
    const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)-.5));
    const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(height-1,Math.floor(Math.max(ay,by,cy)-.5));
    if(x1<x0 || y1<y0)return;
    const ux=(cy-ay)/area,uy=(ax-cx)/area,vx=(ay-by)/area,vy=(bx-ax)/area;
    let uRow=(x0+.5-ax)*ux+(y0+.5-ay)*uy,vRow=(x0+.5-ax)*vx+(y0+.5-ay)*vy;
    const dz1=bz-az,dz2=cz-az;
    for(let y=y0;y<=y1;y++,uRow+=uy,vRow+=vy){
      let u=uRow,v=vRow,offset=y*width+x0;
      for(let x=x0;x<=x1;x++,offset++,u+=ux,v+=vx){
        if(u<-.00002||v<-.00002||u+v>1.00002)continue;
        const z=az+u*dz1+v*dz2;
        if(z>depth[offset]){
          if(clip){
            let hidden=false;
            for(const p of clip)if(p.dx*x+p.dy*y+p.b+p.c*z<0){hidden=true;break;}
            if(hidden)continue;
          }
          depth[offset]=z;
          if(texture){
            const {size,data}=texture;
            const a=(1-u-v)*az/z,b=u*bz/z,c=v*cz/z;
            const sx=Math.floor((a*uv[0]+b*uv[2]+c*uv[4])*size);
            const sy=Math.floor((a*uv[1]+b*uv[3]+c*uv[5])*texture.rows);
            const texel=data[sy*size+sx];
            // R8 enamel masks on the street, RGB5_A1 artwork indoors.
            const painted=data.BYTES_PER_ELEMENT===1?mix(color,rgba(255,252,241),texel/255)
              :rgba((texel>>11)*255/31,((texel>>6)&31)*255/31,((texel>>1)&31)*255/31);
            pixels[offset]=opacity===1?painted:mix(pixels[offset],painted,opacity);
          }else pixels[offset]=opacity===1?color:mix(pixels[offset],color,opacity);
        }
      }
    }
  }
  let clip=null;
  // A fixed camera may retain a single local, opaque view between
  // exchanges. The owner keeps the snapshot and must resample it after
  // a resize or camera move. Street renders never retain an extra frame.
  function background(){
    return {pixels:pixels.slice(),depth:depth.slice(),width,height};
  }
  // A cached court owns both buffers. A second portal pass can keep
  // the current frame's depth without using that cache.
  function render(scene,camera,planes,still,keepDepth=false){
    if(still&&(still.width!==width||still.height!==height||planes))still=null;
    const near=useCameraNear?camera.near:.085;
    const transform=camera.matrixWorldInverse.clone();
    const fx=camera.projectionMatrix.elements[0]*width/2,fy=camera.projectionMatrix.elements[5]*height/2;
    if(still){depth.set(still.depth);pixels.set(still.pixels);}
    else if(!keepDepth)depth.fill(0);
    // A pixel's world ray is affine in x/y. Multiplying the plane
    // distance by reciprocal depth gives the same test as WebGL.
    clip=planes?.map(p=>{
      const m=camera.matrixWorld.elements,n=p.normal;
      const dot=i=>n.x*m[i]+n.y*m[i+1]+n.z*m[i+2];
      const dx=dot(0)/fx,dy=-dot(4)/fy;
      return {dx,dy,b:(.5-width*.5)*dx+(.5-height*.5)*dy-dot(8),c:p.distanceToPoint(camera.position)};
    });
    const night=scene?.userData?.night;
    const seawater=scene?.userData?.oceanDepth||0;
    const waterColor=mix(rgba(77,144,155),rgba(25,61,82),Math.min(1,seawater/10));
    // The ground and sky meet on the horizon even while the visitor looks up or down.
    const horizon=height*.5+Math.tan(camera.rotation.x)*fy;
    if(!clip&&!still)for(let y=0;y<height;y++){
      const t=Math.max(0,Math.min(1,(horizon-y)/height));
      const background=seawater?mix(waterColor,rgba(127,191,192),t*.38)
        :night?rgba(32-14*t,56-18*t,91-24*t)
        :y<horizon?rgba(215-34*t,227-15*t,222+8*t):rgba(171,191,165);
      pixels.fill(background,y*width,(y+1)*width);
    }
    const meshes=still?[...additional]:[...batches,...districts,...additional,...pulse,...vehicle,...shuttle];
    meshes.sort((a,b)=>b.opacity-a.opacity);
    for(const {mesh,texture,positions,indices,colors,opacity:initialOpacity,transformed:q,onVehicle,onShuttle} of meshes){
      if(!mesh.layers.test(camera.layers))continue;
      const opacity=mesh.material.transparent?mesh.material.opacity:initialOpacity;
      // This renderer shades a whole triangle at once. Omit additive
      // pools on the pavement so their rims cannot obscure markings.
      if(mesh.userData.architecture==='light')continue;
      const shade=night&&!texture&&!mesh.userData.streetSign;
      let ancestor=mesh;
      while(ancestor?.visible)ancestor=ancestor.parent;
      if(ancestor)continue;
      const local=worldMatrices||mesh.userData.localGeometry;
      if(local&&!worldMatrices)mesh.updateWorldMatrix(true,false);
      const m=local
        ?transform.multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld).elements
        :camera.matrixWorldInverse.elements;
      const c=Math.cos(shuttlePose.yaw),s=Math.sin(shuttlePose.yaw);
      for(let n=0;n<positions.length;n+=3){
        let x=positions[n],y=local?positions[n+1]:positions[n+1]*mesh.scale.y+mesh.position.y,z=positions[n+2]+(onVehicle?vehicleZ:0);
        if(onShuttle){const u=x;x=c*u+s*z+shuttlePose.x;z=-s*u+c*z+shuttlePose.z;y+=shuttlePose.y;}
        q[n]=m[0]*x+m[4]*y+m[8]*z+m[12];
        q[n+1]=m[1]*x+m[5]*y+m[9]*z+m[13];
        q[n+2]=-(m[2]*x+m[6]*y+m[10]*z+m[14]);
      }
      const frontOnly=!!texture||mesh.material.userData?.inscription;
      const uv=texture?new Float32Array(6):null;
      for(let i=0;i<colors.length;i++){
        const n=i*3;
        const a=(indices?indices[n]:n)*3,b=(indices?indices[n+1]:n+1)*3,c=(indices?indices[n+2]:n+2)*3;
        const za=q[a+2],zb=q[b+2],zc=q[c+2];
        if(za<near && zb<near && zc<near)continue;
        const color=seawater?mix(colors[i],waterColor,Math.min(.9,Math.max(za,zb,zc)/43)):
          shade?mix(colors[i],rgba(19,33,68),mesh.userData.architecture?.32:.55):colors[i];
        const hw=width/2,hh=height/2;
        if(texture)for(let k=0;k<3;k++){
          const j=(indices?indices[n+k]:n+k)*2;
          uv[k*2]=texture.uv[j];uv[k*2+1]=texture.uv[j+1];
          // No blending here. Faded lettering becomes the blank plate.
          const p=texture.plate,v=j*1.5;
          if(p?.[v+2]>.5){uv[k*2]=p[v];uv[k*2+1]=p[v+1];}
        }
        if(za>=near && zb>=near && zc>=near){
          triangle(hw+fx*q[a]/za,hh-fy*q[a+1]/za,1/za,hw+fx*q[b]/zb,hh-fy*q[b+1]/zb,1/zb,hw+fx*q[c]/zc,hh-fy*q[c+1]/zc,1/zc,color,opacity,frontOnly,texture,uv);
          continue;
        }
        const points=[],corners=[a,b,c];
        for(let k=0;k<3;k++){
          const a=corners[k],b=corners[(k+1)%3],z=q[a+2],next=q[b+2];
          const j=k*2,l=(j+2)%6;
          if(z>=near)points.push([q[a],q[a+1],z,uv?.[j],uv?.[j+1]]);
          if((z>=near)!==(next>=near)){
            const t=(near-z)/(next-z);points.push([q[a]+t*(q[b]-q[a]),q[a+1]+t*(q[b+1]-q[a+1]),near,
              uv&&uv[j]+t*(uv[l]-uv[j]),uv&&uv[j+1]+t*(uv[l+1]-uv[j+1])]);
          }
        }
        const p=points.map(([x,y,z])=>[hw+fx*x/z,hh-fy*y/z,1/z]);
        for(let k=1;k<p.length-1;k++)triangle(...p[0],...p[k],...p[k+1],color,opacity,frontOnly,texture,
          texture&&[0,k,k+1].flatMap(i=>points[i].slice(3)));
      }
    }
    ctx.putImageData(image,0,0);
  }
  return {setSize,render,background,setVehicle(meshes){vehicle=meshes.map(mesh=>({...batch(mesh),onVehicle:true}));},setVehicleZ(z){vehicleZ=z;},setShuttle(meshes){shuttle=meshes.map(mesh=>({...batch(mesh),onShuttle:true}));},setShuttlePose(pose){shuttlePose=pose;},setDynamic(meshes){additional=meshes.map(batch);},setPulse(meshes){pulse=meshes.map(batch);},
    setDistricts(meshes){districts=meshes.flatMap(root=>{
      if(!root.isGroup)return [root];
      const children=[];root.traverse(mesh=>{if(mesh.isMesh)children.push(mesh);});
      return children;
    }).map(mesh=>{
      if(!prepared.has(mesh))prepared.set(mesh,batch(mesh));
      return prepared.get(mesh);
    });}};
}
