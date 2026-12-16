import {Matrix3, Vector3} from './vendor/three.module.js';

// Rasterize the same textured GLB meshes on Canvas when WebGL is unavailable.
export function createSoftwareRenderer() {
  const surface = document.createElement('canvas');
  const context = surface.getContext('2d');
  const textures = new WeakMap();

  function textureData(map) {
    if (textures.has(map)) return textures.get(map);
    const image = map.image;
    const scale = Math.min(1,1024/Math.max(image.width,image.height));
    const width = Math.round(image.width*scale), height = Math.round(image.height*scale);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    ctx.drawImage(image,0,0,width,height);
    const pixels = ctx.getImageData(0,0,width,height).data;
    const texture = {width,height,pixels,flipY:map.flipY};
    textures.set(map,texture);
    return texture;
  }

  function prepare(model) {
    const meshes = [];
    model.updateMatrixWorld(true);
    model.traverse(node => {
      if (!node.isMesh) return;
      const {position, normal, uv} = node.geometry.attributes;
      const index = node.geometry.index;
      const {map, emissiveMap, transparent} = node.material;
      const normalMatrix = new Matrix3().getNormalMatrix(node.matrixWorld);
      const point = new Vector3(), direction = new Vector3();
      const vertices = Array.from({length:position.count}, (_, i) => {
        point.fromBufferAttribute(position,i).applyMatrix4(node.matrixWorld).divideScalar(500);
        direction.fromBufferAttribute(normal,i).applyMatrix3(normalMatrix).normalize();
        return [point.x,point.y,point.z,direction.x,direction.y,direction.z,uv.getX(i),uv.getY(i)];
      });
      meshes.push({
        vertices, indices:index?.array, texture:textureData(emissiveMap || map),
        emissive:Boolean(emissiveMap), transparent
      });
    });
    return meshes;
  }

  function drawBody(target, body, view) {
    const {id,x,y,radius,meshes} = body;
    const spin=body.basis?0:(body.spin??0);
    const extent=radius*(id==='saturn'?2.4:1.06);
    const left=Math.max(0,x-extent), top=Math.max(0,y-extent);
    const visibleWidth=Math.min(view.width,x+extent)-left;
    const visibleHeight=Math.min(view.height,y+extent)-top;
    if (visibleWidth<=0||visibleHeight<=0) return;
    // At high zoom only rasterize the visible part of the model.
    const density=Math.min(view.ratio,Math.sqrt(480000/(visibleWidth*visibleHeight)));
    const width=Math.ceil(visibleWidth*density), height=Math.ceil(visibleHeight*density);
    if (surface.width!==width) surface.width=width;
    if (surface.height!==height) surface.height=height;
    const image = context.createImageData(width,height);
    const depth = new Float32Array(width*height).fill(-Infinity);
    const scaleX=width/visibleWidth, scaleY=height/visibleHeight;
    const cy = Math.cos(view.yaw+spin), sy = Math.sin(view.yaw+spin);
    const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);

    for (const {vertices,indices,texture,emissive,transparent} of meshes) {
      const projected = vertices.map(([px,py,pz,nx,ny,nz,u,v]) => {
        if(body.basis){
          const [a,b,c]=body.basis;
          [px,py,pz]=[a[0]*px+b[0]*py+c[0]*pz,a[1]*px+b[1]*py+c[1]*pz,a[2]*px+b[2]*py+c[2]*pz];
          [nx,ny,nz]=[a[0]*nx+b[0]*ny+c[0]*nz,a[1]*nx+b[1]*ny+c[1]*nz,a[2]*nx+b[2]*ny+c[2]*nz];
        }
        const z = px*sy+pz*cy, normalZ = nx*sy+nz*cy;
        const screenX = (x-left+(px*cy-pz*sy)*radius)*scaleX;
        const screenY = (y-top-(py*cp+z*sp)*radius)*scaleY;
        const light = (nx*cy-nz*sy)*-.38+(ny*cp+normalZ*sp)*.39+(normalZ*cp-ny*sp)*.84;
        return [screenX,screenY,z*cp-py*sp,u,v,emissive ? 1 : .43+.57*Math.max(0,light)];
      });
      const count = indices?.length ?? projected.length;
      for (let i = 0; i < count; i += 3) {
        const a = projected[indices?.[i] ?? i], b = projected[indices?.[i+1] ?? i+1];
        const c = projected[indices?.[i+2] ?? i+2];
        rasterizeTriangle(image,depth,texture,transparent,a,b,c);
      }
    }
    context.putImageData(image,0,0);
    target.drawImage(surface,left,top,visibleWidth,visibleHeight);
  }

  return {prepare, drawBody};
}

function rasterizeTriangle({width:stride,height:rows,data}, depth, texture, transparent, a,b,c) {
  const [ax,ay,az,au,av,al] = a, [bx,by,bz,bu,bv,bl] = b, [cx,cy,cz,cu,cv,cl] = c;
  const abx = bx-ax, aby = by-ay, acx = cx-ax, acy = cy-ay;
  const area = abx*acy-aby*acx;
  if (area >= -1e-6) return;
  const x0 = Math.max(0,Math.floor(Math.min(ax,bx,cx)));
  const x1 = Math.min(stride-1,Math.ceil(Math.max(ax,bx,cx)));
  const y0 = Math.max(0,Math.floor(Math.min(ay,by,cy)));
  const y1 = Math.min(rows-1,Math.ceil(Math.max(ay,by,cy)));
  const {width,height,pixels,flipY} = texture;

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const px = x+.5-ax, py = y+.5-ay;
      const wb = (px*acy-py*acx)/area, wc = (abx*py-aby*px)/area, wa = 1-wb-wc;
      if (wa < 0 || wb < 0 || wc < 0) continue;
      const offset = y*stride+x;
      const z = wa*az+wb*bz+wc*cz;
      if (z <= depth[offset]) continue;
      const u = wa*au+wb*bu+wc*cu;
      const v = wa*av+wb*bv+wc*cv;
      const tx = Math.max(0,Math.min(width-1,Math.floor(u*width)));
      const ty = Math.max(0,Math.min(height-1,Math.floor((flipY ? 1-v : v)*height)));
      const src = 4*(ty*width+tx), dst = 4*offset;
      const opacity = transparent ? pixels[src+3]/255 : 1;
      if (!opacity) continue;
      const light = wa*al+wb*bl+wc*cl;
      const remainder = data[dst+3]/255*(1-opacity);
      const alpha = opacity+remainder;
      for (let channel = 0; channel < 3; channel++) {
        data[dst+channel]=(pixels[src+channel]*light*opacity+data[dst+channel]*remainder)/alpha;
      }
      data[dst+3]=255*alpha;
      depth[offset]=z;
    }
  }
}
