// Join an exhibit and a game by existing fieldDesks IDs. Keep the film out
// of the site bundle. Times below point to the supplied, burnt-in captions.
export const films=[{
  place:'camp-visitor',exhibit:'camp-compare',stamp:'camp-command',post:'post-watch',
  zone:'防空陣地',subject:'刺針',seconds:30,by:'起司',
  src:'https://pub-ca2f1d27bb994481a034d4cfdd850468.r2.dev/stinger.mp4',
  // Original miniature, shared by the post, the print and the game.
  cover:`<svg viewBox="0 0 100 60" aria-hidden="true">
    <path fill="#264c61" d="M0 0h100v60H0z"/><circle cx="64" cy="31" r="26" fill="#fbca7d"/>
    <path d="M0 47 23 37 38 45 60 36 88 46 100 42V60H0Z" fill="#267b78"/>
    <path fill="#112f37" d="M23 20h57v2H54v3h9q11 0 13 10h-7l-3 3H47l-7-6-16-4-4-7h4l2 4 14 2 5-2h6v-3H23zm26 19h3v3h9v-3h3v3h6v2H43v-2h6Z"/>
    <path d="m61 27 2 5h8q-3-5-10-5" fill="#aeefe6"/>
    <path d="m39 33-9 3m13 1-7 4m9-1-5 6" stroke="#ffb976" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  captions:[
    [0,'刺針飛彈怎麼自己追飛機？'],
    [3,'整組約十五公斤，一個人扛著對準直升機。'],
    [7.417,'飛彈頭部的紅外線感測器，看見引擎的熱。'],
    [12,'鎖定後，會發出嗶嗶聲。'],
    [14.667,'扣下扳機，飛彈先被彈出管外，'],
    [18.125,'主引擎才點火，不會燒到射手。'],
    [21.5,'它自己追熱源，射程約五公里，射手立刻跑開，'],
    [26.083,'這就叫「射後不理」。'],
    [28.5,'直升機放出熱焰彈，它還分得出來嗎？']
  ],
  get title(){return this.captions[0][1];},
  exercise:{
    title:'熱焰彈判斷',go:'進防空遊戲',choices:['亮點一定來自引擎','單看亮點還不能確定'],answer:1,
    hint:'想想片尾的熱焰彈。畫面裡只有引擎會發熱嗎？',
    result:'引擎和熱焰彈都能發出紅外線。試試看，在遊戲裡多核對一個特徵，能少一次誤判嗎？'
  }
}];

export function filmAt(place,id){
  if(!id)return;
  return films.find(f=>f.place===place&&(f.exhibit===id||f.stamp===id||f.post===id));
}
export function poster(btn,film){
  if(!film)return '';
  const label=film.seconds+' 秒先看懂';
  return btn('film',`${film.cover}<b aria-hidden="true">▶</b><span><span class="film-topic">${film.subject} · </span>${label}</span>`,
    `class="film-cover" data-clip="${film.exhibit}" aria-haspopup="dialog" aria-label="${label} · ${film.title}"`);
}
export function cueAt(film,seconds){
  return film.captions.findLastIndex(([at])=>at<=seconds);
}
