export const model=Object.freeze({screenDistance:6,puppetHeight:1,positions:Object.freeze([2,3,4])});
export const plane=Object.freeze({x:32,y:104,unit:48,width:360,height:220});
export function measure(distance){
  if(!model.positions.includes(distance))throw new RangeError('Distance must be 2, 3 or 4 model units');
  const {x,y,unit}=plane, sx=x+model.screenDistance*unit;
  const px=x+distance*unit, py=model.puppetHeight*unit/2;
  const shadowHeight=model.puppetHeight*model.screenDistance/distance;
  const sy=shadowHeight*unit/2;
  return {
    distance,shadowHeight,magnification:shadowHeight/model.puppetHeight,
    light:[x,y],puppet:{x:px,top:y-py,bottom:y+py},
    screen:{x:sx,top:y-sy,bottom:y+sy}
  };
}
