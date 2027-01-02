// Shared by the outdoor builders. Keep soil, asphalt, interior floors and
// the natural trails separate from the city's pedestrian network.
export const paving=0xeadcc3, lawn=0x9caf80;

export function cityMaterial(T,color,roughness){
  const ground=color===paving||color===lawn;
  const material=new T.MeshStandardMaterial({color,roughness:ground?1:roughness,side:T.DoubleSide});
  // A double-sided slab casting onto itself shows the shadow map's diagonal
  // boundary on flat ground. Trees and structures still cast onto it.
  material.userData.ground=ground;
  return material;
}
