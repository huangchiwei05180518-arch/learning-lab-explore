// Keep the terminal's four zones, lazy interior, prefetch and aircraft rigs.
import * as terminal from '../terminal.js';
import {studio} from '../studio.js';
import {departures} from './air.js';
export * from '../terminal.js';

export function* build(list){
  yield* terminal.build(list);
  const s=studio(list);
  departures(s);
  s.finish();
  yield;
}
