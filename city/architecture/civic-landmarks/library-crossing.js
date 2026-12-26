// Keep both directions of this link legible, including when the library
// has unloaded. The public guide still supplies every waypoint and turn.
import {library,skyDeck} from '../sites.js';

export function libraryCrossing(links){
  if(Array.isArray(links)&&links.includes(library)&&links.includes(skyDeck))return .14;
}
