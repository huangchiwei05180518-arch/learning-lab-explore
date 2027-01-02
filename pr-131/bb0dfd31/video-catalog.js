// Lazy extension of the existing shared catalogue. Do not block the lab,
// walking or a lesson on the availability of short films.
export const loadVideoCatalog=()=>import('./city/film-catalog.js');
if(typeof labContentCatalog!=='undefined'){
  labContentCatalog.loadVideos=async()=>(await loadVideoCatalog()).videos;
}
