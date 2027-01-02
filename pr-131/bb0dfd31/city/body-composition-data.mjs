export const biaStation=Object.freeze({x:-22.75,z:11.55,reach:4.15,spawnX:-19.65,spawnZ:11.55});
export const biaScenarios=Object.freeze([
  Object.freeze({id:'baseline',name:'平常狀態',weight:70,estimate:20,note:'這是同一個人的示意基準。70.0 公斤是體重讀值，20.0% 是模型推估，不是儀器直接秤到的脂肪。'}),
  Object.freeze({id:'water',name:'喝水後',weight:70.5,estimate:21,note:'體重讀值多了 0.5 公斤，模型的體脂估值也動了。但示範中脂肪量不變；短時間喝水並不等於增加等重脂肪。'})
]);
export const biaCard='/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/articles.html?content=card&card=bioelectrical-impedance#found-card-bioelectrical-impedance';
export const biaSource='https://pmc.ncbi.nlm.nih.gov/articles/PMC9124033/';
export function nearBia(p){
  return p.level===0&&p.x < -18&&p.z>=-2&&Math.hypot(p.x-biaStation.x,p.z-biaStation.z)<=biaStation.reach;
}
export function hitsBia(x,z){
  return Math.abs(x-biaStation.x)<.9&&Math.abs(z-biaStation.z)<.95;
}