// An ideal constant-power DC sender and the total resistance of the
// outgoing/return pair. The receiver takes the remaining power.
export const watts=1000,low=100,high=400;
export function measure(volts,long=false){
  if(!Number.isFinite(volts)||volts<low||volts>high)throw new RangeError('Outside the line model');
  const resistance=long?2:1;
  const current=watts/volts;
  const heat=resistance*current**2;
  return {volts,long,resistance,current,heat,received:watts-heat};
}
export function createBench(){
  const initial=measure(low);
  return {
    now:initial,saved:initial,figures:false,
    adjust(volts,long){this.now=measure(volts,long);},
    remember(){this.saved=this.now;}
  };
}
export const lineBench=createBench();
