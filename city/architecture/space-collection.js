// Visitor exhibits in walking order. Size is [face width, depth, height]
// in island metres. The last pedestal sets the position of the rear window.
// Use one of the model families or supply normalized box parts, each
// [color,x,y,z,width,height,depth,roll] with y measured from the plinth.
export const spaceWorks=[
  {id:'rover',model:'lunar-cart',size:[2.167,1.218,1.513],name:'月面探測車',
    note:'找四個網輪，再看座椅旁朝上伸出的天線。'},
  {id:'orbiter',model:'solar-telescope',size:[2.574,1.223,1.457],name:'軌道望遠鏡',
    note:'找鏡筒兩側的太陽能板，看看光從哪裡進入。'}
];
