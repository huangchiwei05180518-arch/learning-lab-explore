// Compose with the installed school. The clock tower, roof cutaway, room,
// apparatus and their interaction IDs keep the original lifecycle.
import {build as school} from '../school.js';
import {studio} from '../studio.js';
import {schoolCourts} from './school.js';
export * from '../school.js';

export function* build(list){
  yield* school(list);
  const s=studio(list);
  schoolCourts(s);
  s.finish();
  yield;
}
