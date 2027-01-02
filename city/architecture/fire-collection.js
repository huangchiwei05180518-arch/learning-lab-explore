// The drill table sits on the first bay's window side, opposite the riser.
// Dimensions include trim. Local +Z faces the aisle.
export const trainingDesk={name:'街區演練桌',room:'訓練教室',width:2.36,depth:.60,
  note:'順著桌上的街區找出口，想想遇到濃煙時怎麼離開。',
  roofs:[[-.91,.13],[-.38,.19],[.2,.15],[.73,.17]]};

// Low pieces below the windows of the other two bays.
export const crewFurniture=[
  {kind:'settle',bay:1,width:1.5,depth:.36},
  {kind:'sideboard',bay:2,width:1.3,depth:.4}
];

// The upper room grows away from the stair. Append to this list.
// Size is [width along the wall, depth, height], in island metres. Anything
// without mount:'floor' stands on a workbench. New equipment can also be
// assembled from normalized parts (see line2/fire.md).
export const fireWorks=[
  {id:'riser',name:'水帶接口',mount:'floor',model:'riser',size:[2.036,.62,1.557],
    note:'紅管穿過每一層樓，隊員在樓層裡接上水帶就有水可用。'},
  {id:'detector',name:'偵煙器檢修',mount:'floor',model:'detector',size:[2.294,.72,1.423],
    note:'煙會先聚在天花板下，所以偵煙器裝在高處，用長桿舉上去測試。'},
  {id:'ladder',name:'支腿墊板',mount:'floor',model:'outrigger',size:[2.581,.9,1.435],
    note:'支腿踩在墊板上，重量分散開來，雲梯車才站得穩。'}
];
