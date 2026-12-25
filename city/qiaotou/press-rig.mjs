// One scale drawing for the original activity and its museum mount.
// Callers supply the material and batching strategy.
export function pressFrame({box,roller}){
  box(0,-.2,0,8.4,.32,3.85,0x8a9a87);
  box(-2.45,1.39,0,3.45,.14,1.55,0x826743);
  box(2.27,1.39,0,3.15,.14,1.38,0x826743);
  for(const x of [-3.8,-1.25,1.1,3.65])for(const z of [-.64,.64])box(x,.67,z,.12,1.34,.13,0x565c4c);
  for(const z of [-.94,.94]){box(0,1.19,z,.37,2.42,.16,0x34514f);box(0,2.36,z,1.05,.17,.2,0x34514f);}
  for(const y of [1.14,1.89]){roller(0,y,0,.291,1.74,0x526564);roller(0,y,0,.124,2.12,0xb49965);}
  box(.48,.13,.29,1.9,.24,1.36,0x657b73);
  for(const z of [-.4,.98])box(.48,.37,z,1.91,.27,.1,0x526863);
  for(const x of [-.46,1.43])box(x,.37,.29,.1,.27,1.36,0x526863);
}
export function pressOutputs(value,{box,stem,juice}){
  if(!value){for(let i=0;i<5;i++)stem(i%2?0x769644:0x5e782d,-2.04,1.515,(i-2)*.19);}
  else{
   for(let i=0;i<7;i++)box(1.92+i*.22,1.48+(i%3)*.037,(i%3-1)*.29,.51,.065,.28,i%2?0x937649:0xb59459);
   box(.48,.278,.29,1.68,.045,1.17,0xe8af32);
   for(const [x,z] of [[.34,.14],[.55,.29],[.25,.53]])juice(0xe8af32,x,.61,z);
  }
}
