// The field desk only handles films paired with a field exercise.
// A second film in the same building cannot take over this post.
// This desk itself is lazy. If the media catalogue fails, keep its other tasks usable.
const {videos=[],mainTrack,mediaURL}=await import('../film-catalog.js').catch(()=>({}));

export const films=videos.filter(f=>f.status==='live'&&f.exercise&&mediaURL(mainTrack(f)))
  .map(f=>{
    const track=mainTrack(f);
    return {...f,src:mediaURL(track),captions:track.transcript,
      seconds:track.previewSeconds??Math.round(track.seconds),cover:'<img src="'+f.cover+'" alt="">'};
  });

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
