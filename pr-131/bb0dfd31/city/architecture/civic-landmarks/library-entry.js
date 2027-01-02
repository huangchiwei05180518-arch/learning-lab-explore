// The installed library still owns the desk, loans, slats, and roof cutaway.
import * as library from '../library.js';
import {studio} from '../studio.js';
import {readingGallery} from './library.js';
export * from '../library.js';

export function* build(list){
  yield* library.build(list);
  const s=studio(list);
  readingGallery(s,!!library.interior);
  s.finish();
  yield;
}
