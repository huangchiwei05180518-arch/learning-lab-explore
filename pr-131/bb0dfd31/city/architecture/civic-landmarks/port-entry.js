// Keep the original shore facilities, ride, vessel, lamps and route.
import * as port from '../harbour.js';
import {studio} from '../studio.js';
import {landing} from './port.js';
export * from '../harbour.js';

export function* build(list){
  yield* port.build(list);
  const s=studio(list);
  landing(s);
  s.finish();
  yield;
}

// Bound a single guided advance on slow displays, including the return.
// Manual walking, the bicycle and every other district retain their timings.
export const frameLimit=(_place,guided)=>guided ? .125 : undefined;
