export const chargeTimeMs=1380;
export const shootingWindow=Object.freeze([.58,.70]);
export const chargePower=elapsed=>Math.min(1,Math.max(0,elapsed/chargeTimeMs));
