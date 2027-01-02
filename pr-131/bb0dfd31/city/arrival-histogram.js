// Horizontally bin saved simulated arrivals, using exactly the same bins and scale.
export function arrivalHistogram(comparison, bins=26) {
  if (!comparison?.count) return null;
  const rows=['double','marked'].map(mode=>{
    const row=Array(bins).fill(0);
    for(const [x] of comparison.samples[mode]){
      const index=Math.min(bins-1,Math.max(0,Math.floor(x*bins)));
      row[index]++;
    }
    return row;
  });
  const peak=Math.max(...rows.flat(),1);
  return { count:comparison.count, peak, rows };
}
