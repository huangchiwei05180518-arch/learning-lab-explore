// Near buildings add rounded fittings and one local atlas to the same
// batched geometry and materials used for the street silhouettes.
import * as T from '../../vendor/three.module.js';
import {allocateScratch} from './resources.js';
import {shell,shape,sheet} from './shell.js';

// The return arrow is outside the character set of the common Chinese
// fonts, so some devices print an empty box. Draw the stroke instead.
const turn='↶';
const columns=text=>[...text].reduce((n,c)=>n+(c===' '?.28:c.codePointAt(0)<0x2000?.57:1),0);
function letter(c,text,W,H){
  const size=Math.round(H*2/3),[head,tail]=text.split(turn);
  if(tail===undefined){c.fillText(text,W/2,H*.51,W*.91);return;}
  const before=c.measureText(head).width,after=c.measureText(tail).width;
  const total=before+size+after,k=Math.min(1,W*.91/total);
  c.save();c.translate(W/2,H*.51);c.scale(k,1);c.textAlign='left';
  c.fillText(head,-total/2,0);
  c.fillText(tail,total/2-after,0);
  const x=before-total/2+size*.5,r=size*.3;
  c.lineWidth=size*.12;c.strokeStyle=c.fillStyle;
  c.beginPath();c.arc(x,size*.04,r,-Math.PI,.34);c.stroke();
  c.beginPath();c.moveTo(x-r-size*.21,-size*.03);c.lineTo(x-r+size*.21,-size*.03);
  c.lineTo(x-r,size*.3);c.fill();
  c.restore();
}

// A sign atlas is local to the building, so visiting one place never loads
// graphics for the rest of the island. All artwork is drawn here at runtime.
function signSheet(){
  const size=1024,pad=3,gutter=2*pad;
  const page=globalThis.document?.createElement('canvas');
  if(!page)return null;
  const ctx=page.getContext('2d',{willReadFrequently:true});
  if(!ctx)return null;
  let x=0,y=0,row=0,right=0;
  const areas=new Map();
  function draw(key,w,h,paint){
    if(areas.has(key))return areas.get(key).uv;
    if(x+w+gutter>size){x=0;y+=row;row=0;}
    if(y+h+gutter>size||w+gutter>size)throw new RangeError('Sign atlas overflow: '+key);
    const uv=[(x+pad)/size,1-(y+h+pad)/size,w/size,h/size];
    areas.set(key,{x,y,w,h,uv,paint});
    row=Math.max(row,h+gutter);x+=w+gutter;right=Math.max(right,x);
    return uv;
  }
  // A single tile-sized canvas, never a full 1024-square staging texture.
  // Pack directly into the final cropped texture, bottom row first for GL.
  function trim(layout){
    // Opt-in only. Resolve a tighter layout before allocating or painting
    // the texture. Other buildings retain their original shelf coordinates.
    const fit=layout?.([...areas.values()],size,right,y+row,gutter);
    const width=fit?.width??Math.max(1,right),height=fit?.height??Math.max(1,y+row);
    const data=new Uint16Array(width*height);
    let mw=1,mh=1;
    for(const {w,h} of areas.values()){mw=Math.max(mw,w+gutter);mh=Math.max(mh,h+gutter);}
    page.width=mw;page.height=mh;
    allocateScratch(mw*mh*4);
    for(const {x,y,w,h,paint} of areas.values()){
      const cols=w+gutter,rows=h+gutter;
      ctx.clearRect(0,0,cols,rows);ctx.save();ctx.translate(pad,pad);
      ctx.beginPath();ctx.rect(-pad,-pad,cols,rows);ctx.clip();
      paint(ctx,w,h);ctx.restore();
      const pixels=ctx.getImageData(0,0,cols,rows).data;
      allocateScratch(pixels.byteLength);
      for(let j=0,i=0;j<rows;j++){
        let k=(height-1-y-j)*width+x;
        for(let u=0;u<cols;u++,i+=4){
          data[k++]=(pixels[i]>>3)<<11|(pixels[i+1]>>3)<<6|(pixels[i+2]>>3)<<1|1;
        }
      }
      allocateScratch(-pixels.byteLength);
    }
    areas.clear();page.width=page.height=0;
    allocateScratch(-mw*mh*4);
    const map=new T.DataTexture(data,width,height,T.RGBAFormat,T.UnsignedShort5551Type);
    map.magFilter=T.LinearFilter;
    map.minFilter=T.LinearMipMapLinearFilter;
    map.generateMipmaps=true;
    map.needsUpdate=true;
    const material=new T.MeshBasicMaterial({map});
    // RGB5_A1 has no sRGB internal format. Decode after sampling to keep
    // gradients and dark interiors legible. Three already provides the EOTF.
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
        'diffuseColor *= sRGBTransferEOTF(texture2D(map, vMapUv));');
    };
    return {width,height,material,remap:fit?.remap};
  }
  return {draw,trim,size};
}

export function studio(list,x=0,y=0,z=0,signHeight=66){
  const {piece,finish,...base}=shell(list,x,y,z);
  let atlas;
  // Round a profile in the XY plane and extrude it in depth.
  function soft(color,x,y,z,w,h,d,r,rx=0,ry=0,rz=0){
    const u=w/2,t=h/2;
    r=Math.min(u,t,r);
    const geo=shape(`profile/${w}/${h}/${r}`,()=>{
      const path=new T.Shape();
      path.moveTo(-u+r,-t);
      path.lineTo(u-r,-t);path.quadraticCurveTo(u,-t,u,-t+r);
      path.lineTo(u,t-r);path.quadraticCurveTo(u,t,u-r,t);
      path.lineTo(-u+r,t);path.quadraticCurveTo(-u,t,-u,t-r);
      path.lineTo(-u,-t+r);path.quadraticCurveTo(-u,-t,-u+r,-t);
      return new T.ExtrudeGeometry(path,{depth:1,bevelEnabled:false,curveSegments:2}).translate(0,0,-.5);
    });
    piece(geo,color,x,y,z,1,1,d,rx,ry,rz);
  }
  function oval(c,x,y,z,rx,ry,rz,tilt=0,yaw=0,roll=0){
    const geo=shape('oval',()=>new T.SphereGeometry(1,9,6));
    piece(geo,c,x,y,z,rx,ry,rz,tilt,yaw,roll);
  }
  function ring(c,x,y,z,r,g,rx=0,ry=0,rz=0){
    const geo=shape(`ring/${g/r}`,()=>new T.TorusGeometry(1,g/r,5,16));
    piece(geo,c,x,y,z,r,r,r,rx,ry,rz);
  }
  function art(key,x,y,z,w,h,yaw,iw,ih,paint,fallback=0x273448,pitch=0,line=0){
    atlas??=signSheet();
    const uv=atlas?.draw(key,iw,ih,paint);
    // Plates with the same words share the first tile drawn, whatever its
    // proportions. Measure the text on that tile, not on this plate.
    piece(sheet,fallback,x,y,z,w,h,1,pitch,yaw,0,uv&&line?[...uv,Math.min(.91,line/(uv[2]*atlas.size))]:uv);
  }
  function sign(text,x,y,z,w,h,yaw=0,back='#253449',fg='#fff1cf'){
    // Choose one texel density per sheet. The footprint in metres and
    // the proportions of a glyph are independent of the source resolution.
    const width=Math.round(Math.min(448/66,Math.max(96/66,w/h))*signHeight);
    art(text+back+fg,x,y,z,w,h,yaw,width,signHeight,(c,W,H)=>{
      c.fillStyle=back;c.fillRect(-3,-3,W+6,H+6);
      c.textAlign='center';c.textBaseline='middle';
      c.font='bold '+Math.round(H*2/3)+'px "Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
      c.fillStyle=fg;letter(c,text,W,H);
    },new T.Color(back).getHex(),0,columns(text)*signHeight*2/3);
  }
  // A continuous bronze rail stays in the doorway. Only its lettering
  // fades when the viewer can no longer see the complete destination.
  function exitInlay(y,z,w,trim,wood,ink){
    base.box(wood,0,y,z,w,.429,.027);
    for(const d of [-1,1]){
      base.box(trim,0,y+d*.205,z-.016,w,.022,.018);
      base.box(trim,d*(w/4+.464),y,z-.015,w/2-1.095,.022,.014);
      base.box(trim,d*1.011,y,z-.019,.079,.079,.021,0,0,Math.PI/4);
    }
    base.part({lintel:true,localGeometry:true},()=>{
      sign('出口 · 中央廣場',0,y,z-.019,1.746,.34,Math.PI,ink);
    });
  }
  return {...base,piece,soft,oval,ring,art,sign,exitInlay,finish:layout=>finish(atlas,layout)};
}
