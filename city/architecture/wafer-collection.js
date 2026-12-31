// Real workbench anchors are shared with the lesson. The visitor
// collection after the garden is independent of the simulator.
// Preserve the spacing of the validated eight-tool cell. The new gowning
// and metrology lobby extends the workshop, not the public pavement.
export const entryDepth=3.39;
const tools={
  load:[-10.74,46.20,1,1.19,0x527f9e],
  coat:[-10.74,47.48,1,1.19,0x8777ae],
  expose:[-8,48.66,0,1.21,0x477f9a],
  etch:[-10.74,48.77,1,1.19,0xb1764d],
  inspect:[-10.74,50.02,1,1.19,0x418e80],
  dice:[-5.27,50.02,-1,1.21,0x9f844b],
  pack:[-5.27,48.72,-1,1.21,0x557e77],
  test:[-5.27,47.39,-1,1.21,0x5a7094]
};
export const waferEquipment=Object.fromEntries(Object.entries(tools)
  .map(([id,[x,z,...rest]])=>[id,[x,Number((z+entryDepth).toFixed(4)),...rest]]));
// Local exhibit width along the aisle, depth into the case, height.
// New entries can describe their geometry directly in parts.
export const gownNote='連身衣包住袖口和褲腳，減少人身上的微粒飄到晶圓上。';
export const waferWorks=[
  {id:'gowns',name:'入室更衣',size:[2.117,1.18,1.534],model:'gowns',
    note:gownNote},
  {id:'shower',name:'風淋室',size:[1.812,1.227,1.573],model:'shower',
    note:'兩側的噴嘴吹落衣服上的微粒，濾網再把微粒攔下。'},
  {id:'amber',name:'黃光觀察',size:[2.229,1.257,1.407],model:'amber',
    note:'黃光區濾掉容易讓光阻提前感光的短波長光線。'},
  {id:'carrier',name:'高架運送',size:[2.428,1.228,1.553],model:'carrier',
    note:'軌道沿著天花板延伸，載具在機台上方垂直升降。'}
];
