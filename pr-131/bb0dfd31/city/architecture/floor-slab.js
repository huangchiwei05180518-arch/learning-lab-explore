// A box given by its plan rectangle, its underside and its height.
export function slab(s,c,[l,r,n,f],y,h){
  s.box(c,(l+r)/2,y+h/2,(n+f)/2,r-l,h,f-n);
}
