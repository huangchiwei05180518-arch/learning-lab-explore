// The island guide, search results and earned passport seals share the
// same public labels. These seals are separate from the 15 nearby goals.
export const moonSeals=['選登陸點','撐過月夜'].map((name,index)=>({
  name,id:index?'moon-night':'moon-base',place:'spaceport',zone:'月球生存',source:'月面觀察站',
  instruction:'從太空中心搭電梯登艙，在太空站觀景窗選「飛向月球」。登上月面後開啟「月球生存」'+(index?'，先完成選址再試供電。':'。')
}));
export const challenges=[...moonSeals];
