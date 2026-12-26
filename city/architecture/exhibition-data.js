// Append one work here. Ordering is stable within a building and storey.
// Sizes describe real display envelopes (width, depth, height), never an
// empty room or an allowance for a possible future object.
export const collection=[
  {host:'museum',floor:1,id:'earthenware',title:'雙耳彩陶',
    note:'沿著口緣往下看，兩側的陶耳接在哪裡？',
    size:[2.75,2.15,2.728],form:'vessel',glaze:0xb45130,trim:0x2f3838,
    profile:[[0,.51],[.096,.572],[.354,.948],[.591,1],[.728,.913],[.838,.391],[.961,.364],[1,.493]],
    handles:true},
  {host:'art-gallery',floor:1,id:'folded-light',title:'疊色光屏',
    note:'沿側邊走到另一面，觀察哪幾塊色片重疊。',
    size:[3.946,1.78,2.629],form:'screen',colours:[0xca6d50,0x047871,0xd8ae4e,0x557195,0x973b65]},
  {host:'physics',floor:1,id:'oscillation',title:'相位與疊加',
    note:'青色與金色曲線高度相反時，白色合成波在哪裡？',
    size:[4.216,1.521,2.086],form:'waves',phase:1.891}
];
