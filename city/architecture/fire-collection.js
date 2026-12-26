// Four roofs form ONE street model on the existing reception-room desk.
// Coordinates of its parts are relative to the desk, not future cases.
export const trainingDesk={x:1.34,z:-1.54,width:2.82,depth:.71,
  roofs:[[-.91,.31],[-.38,.47],[.2,.36],[.73,.42]]};

// The upper drill gallery grows away from the stair. Append to this list.
// Size is [width across the case, depth, height], in island metres.
// New models can be assembled from normalized parts (see line2/fire.md).
export const fireWorks=[
  {id:'riser',name:'樓層送水',model:'riser',size:[2.036,1.092,1.557],
    note:'沿紅管往上看，各層都有接水帶的出水口。'},
  {id:'detector',name:'天花板偵煙',model:'detector',size:[2.294,1.145,1.423],
    note:'煙先在天花板下聚集，偵煙器裝在高處。'},
  {id:'ladder',name:'雲梯支腿',model:'outrigger',size:[2.581,1.323,1.435],
    note:'伸出的支腿讓雲梯車有更寬的支撐範圍。'}
];
