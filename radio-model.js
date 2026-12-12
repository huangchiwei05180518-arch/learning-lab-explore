export function state(side,time){return {earthBlocked:side==='far',sunBlocked:time==='night',text:side==='far'?(time==='night'?'背面＋月夜：月球擋住地球與太陽的直接射電訊號，是較安靜的觀測條件。但銀河與儀器雜訊仍在。':'背面＋白天：地球的直接射電訊號被月球擋住，但太陽仍在當地天空中。'):(time==='night'?'正面＋月夜：太陽在地平線下，但地球仍在天空中；入夜不會擋住來自地球的無線電。':'正面＋白天：地球與太陽都可能帶來強烈的射電干擾。')}}

// A one-variable comparison always uses the other value of that same control.
// Describe only direct paths, not a measured change in received signal strength.
export function contrast(side, time, changed) {
  const {earthBlocked,sunBlocked} = state(side,time);
  const sideName = side === 'far' ? '背面' : '正面';
  const timeName = time === 'night' ? '月夜' : '白天';
  const path = blocked => blocked ? '被月球遮住' : '可以直接到達';
  if (changed === 'side') {
    const before = side === 'far' ? '正面' : '背面';
    return '同是'+timeName+'，天線從'+before+'換到'+sideName+'。地球的訊號現在'+path(earthBlocked)+'；太陽的訊號仍'+path(sunBlocked)+'。';
  }
  if (changed === 'time') {
    const before = time === 'night' ? '白天' : '月夜';
    return '同在'+sideName+'，從'+before+'換到'+timeName+'。太陽的訊號現在'+path(sunBlocked)+'；地球的訊號仍'+path(earthBlocked)+'。';
  }
  return '';
}
