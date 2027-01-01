// Public lobby and installed equipment are independent of the cases.
export const admissions=[-3.256,.108,-2.197,0],scan=[2.678,.108,-6.157,0],
  cot=[-3.069,.108,-5.536,0],body=[0,.108,-2.773,0];
export const healthWorks=[
  {id:'joint',name:'髖關節',size:[2.018,1.202,1.583],model:'joint',
    control:['轉動大腿骨','把大腿骨轉回來'],change:'紅色球頭留在藍圈裡，下面的大腿骨轉了方向。',
    note:'大腿骨頂端像一顆球，可以在骨盆的凹窩裡轉動。'},
  {id:'column',name:'脊柱',size:[1.695,1.111,1.623],model:'column',
    control:['拉開椎骨看夾層','合回椎骨'],change:'中間分成三段，藍片是椎間盤，兩側保留原來的排列。',
    note:'觀察側面的彎曲，看看椎骨之間柔軟的椎間盤。'},
  {id:'eye',name:'眼球剖面',size:[2.215,1.258,1.456],model:'eye',
    control:['照亮眼球剖面','關閉光束'],change:'順著黃線看，光穿過瞳孔和水晶體，在後方視網膜上聚成一點。',
    note:'光線穿過瞳孔和水晶體，最後到達眼球後面的視網膜。'}
];
