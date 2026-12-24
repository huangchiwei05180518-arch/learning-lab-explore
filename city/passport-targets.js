// Public labels for existing measurements, shared by the island and search.
// This file deliberately has no dependency on the viewer, storage or lesson data.
export const firstGoals=new Map([
  ['electron-slits','電子的落點'],
  ['city-museum-ribbon','連續的邊'],
  ['city-power-five-stations','電能的旅程']
]);
export const ground=[
  ['weather','雲與風速','氣象台',0,'cloud'],
  ['missionBoard','慣性與最高點','航線台',0,'rocket'],
  ['tracking','圓軌道速度','追蹤台',0,'orbit','missionBoard'],
  ['crewSeal','通訊往返時間','太空衣架',1,'radio'],
  ['crewWindow','看得多遠','返回艙剖面',2,'window'],
  ['studyThrust','推力與重量','發射場',3,'flame'],
  ['recovery','重心與穩定','回收腳',4,'legs']
];
export const orbit=[
  ['hatch','艙壓平衡','對接口','gauge'],
  ['air','二氧化碳過濾','空氣處理機','filter'],
  ['microgravity','一起自由落下','微重力實驗艙','drop'],
  ['power','太陽能發電','配電盤','panel'],
  ['observation','地球的弧度','觀景艙','earth']
];
