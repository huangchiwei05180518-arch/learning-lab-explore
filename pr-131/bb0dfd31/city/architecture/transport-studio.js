// Shared by public waiting rooms, stationary display craft and service vehicles.
import * as T from '../../vendor/three.module.js';
import {studio} from './studio.js';

export function workPoints(list,name,points){
  const root=new T.Group();
  root.name=name;root.userData.architecture='anchors';
  for(const [key,x,y,z] of points){
    const mark=new T.Group();
    mark.name=key;mark.position.set(x,y,z);
    root.add(mark);
  }
  list.push(root);
}

export function exhibitRig(name,pose,origin,draw){
  const root=new T.Group();
  root.name=name;root.userData.architecture='vehicle';
  const parts=[],s=studio(parts);
  draw(s);s.finish();
  for(const mesh of parts){mesh.userData.localGeometry=true;root.add(mesh);}
  function mount(label,x,y,z){
    const part=new T.Group();
    part.name=label;part.position.set(x,y,z);
    root.add(part);
    return part;
  }
  function setPose({x,z,y=origin,yaw}){
    Object.assign(pose,{x,z,yaw});
    root.position.set(x,y,z);root.rotation.y=yaw;
    root.updateMatrixWorld(true);
  }
  setPose(pose);
  root.rig={root,setPose,mount};
  return root.rig;
}

// Surfaces traced around an ordered set of transverse frames.
// Each station is an array of matching corners in local model coordinates.
export function skin(s,frames,paint,caps=true){
  for(let row=1;row<frames.length;row++){
    const a=frames[row-1],b=frames[row];
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      s.face(paint(row-1,i),a[i],a[j],b[j],b[i]);
    }
  }
  if(!caps)return;
  const front=frames[0],back=frames.at(-1);
  for(let i=1;i<front.length-1;i++){
    s.face(paint(0,i),front[0],front[i+1],front[i]);
    s.face(paint(frames.length-2,i),back[0],back[i],back[i+1]);
  }
}

// Two relieved side faces and a closed rim form a thin plate. Points are
// counter-clockwise when viewed from the positive side of the extrusion.
export function plate(s,paint,points,delta){
  const other=points.map(p=>p.map((x,i)=>x+delta[i]));
  skin(s,[points,other],()=>paint);
}

export function luggage(s,x,y,z,color=0xcf6039,yaw=0){
  s.group(x,y,z,yaw,()=>{
    for(const a of [-1,1])s.tube(0x233a46,[a*.127,.037,-.04],[a*.127,.037,.04],.042,.042,7);
    s.soft(color,0,.253,0,.384,.414,.254,.058);
    for(let i=-1;i<=1;i++)s.box(0xf8ce88,i*.079,.251,.128,.022,.304,.011);
    s.box(0x2c4a4e,0,.256,.002,.39,.033,.262);
    for(const a of [-1,1])s.tube(0x253740,[a*.078,.432,0],[a*.078,.527,0],.014);
    s.tube(0x253740,[-.079,.527,0],[.079,.527,0],.017);
    s.box(0xfff4d7,.082,.417,.136,.08,.134,.011,0,0,-.256);
  });
}

// Panes use a separate transparent pass in the static street renderer.
// Attach a door's glass to the moving leaf, not to the fixed coach glazing.
export function leafWindow(leaf,...dimensions){
  const parts=[],s=studio(parts);
  s.pane(...dimensions);
  s.finish();
  for(const part of parts){
    part.userData.localGeometry=true;
    leaf.add(part);
  }
}
