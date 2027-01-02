// Both the 3D gauge and the control panel read the same teaching capacities.
export const rainOptions=[12,32];
export const dryRoom=8,wetRoom=2,bedRoom=12;
export function streetMarks(){
  const marks=new Set();
  for(const rain of rainOptions){
    for(const room of [dryRoom,wetRoom]){
      const excess=Math.max(0,rain-room);
      marks.add(excess);
      marks.add(Math.max(0,excess-bedRoom));
    }
  }
  return marks;
}
