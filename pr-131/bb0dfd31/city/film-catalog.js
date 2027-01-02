// A view over the shared lab records, not another set of publications.
// This module and the cover files stay out of the initial 3D download.
import {videoLibrary} from '../data/island-videos.js';

export {videoLibrary};
export const {videos,series,formats}=videoLibrary;
export const mainTrack=film=>film?.editions['zh-Hant-wide'];
export function mediaURL(track){
  const url=track?.cloud||track?.local;
  return /^https:\/\//.test(url)||/^\.\/assets\//.test(url)?url:null;
}
export function youtubeURL(track){
  const url=track?.youtube;
  return /^https:\/\/youtu\.be\/[\w-]{11}$/.test(url)?url:null;
}
export function atPlace(id,rows=videos){
  return id?rows.filter(f=>f.place===id&&f.status==='live'&&f.exhibit):[];
}
export function lessonFor(seal){
  const film=atPlace(seal.place).find(f=>f.exhibit===seal.id&&f.stamp===seal.id);
  const track=mainTrack(film);
  const video=mediaURL(track);
  const clip=video?{video,captions:track.transcript}:null;
  return {...seal,film,youtube:youtubeURL(track),clip:seal.clip??clip};
}

// Make the same records available to consumers of the shared site catalogue.
// An ordinary page which doesn't open the library has no video dependencies.
if(typeof labContentCatalog!=='undefined')Object.assign(labContentCatalog,{
  videos,videoSeries:series,videoFormats:formats
});
