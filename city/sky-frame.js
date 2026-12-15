// The street camera looks along -Z at yaw 0. Astronomy azimuth increases
// clockwise from true north. Use this frame for the paving AND the sky.
export const RAD=Math.PI/180;
export const deckElevation=36;
export const compass=['北','東北','東','東南','南','西南','西','西北'];
export const turn=degrees=>((degrees%360)+360)%360;
export const direction=az=>compass[Math.round(turn(az)/45)%8];
export const azimuthFromYaw=yaw=>turn(-yaw/RAD);
export const yawFromAzimuth=az=>-az*RAD;
export function groundOffset(azimuth,distance,siteHeading=0){
  const angle=azimuth*RAD+siteHeading;
  return [distance*Math.sin(angle),-distance*Math.cos(angle)];
}

// Unit vectors in the observer's north, east, up frame.
export function skyVector(azimuth,altitude){
  const az=azimuth*RAD,alt=altitude*RAD,h=Math.cos(alt);
  return [h*Math.cos(az),h*Math.sin(az),Math.sin(alt)];
}

// Both the experiment drawer and the physical instrument use the lab's
// record. Older catalogue caches and offline text still have a usable label.
export function skyEntry(){
  const row=typeof labContentCatalog==='undefined'?null:
    labContentCatalog.destinations.find(row=>row.id==='city-observatory-sky'&&row.type==='experiment');
  return row||{id:'city-observatory-sky',name:'知識島星空望遠鏡'};
}
