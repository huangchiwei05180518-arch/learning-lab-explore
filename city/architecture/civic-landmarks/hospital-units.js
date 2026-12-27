// The optional stop, bed footprint and care anchor use one local frame.
// This file contains no meshes. Street collision stays valid after release.
import {fixture} from '../fixtures.js';
import {hospitalPlan} from './hospital-plan.js';

export const units=hospitalPlan.rooms.map(room=>{
  const device=fixture(room.id,room.frame,[-1.06,1.06,-.443,.441],{
    views:[[0,1.172,0,room.kind==='ward'?-.43:-.178]],
    ports:{[room.id+'-care']:[0,1.104,0]}
  });
  return {room,device,stop:[room.caption,...device.views[0]]};
});
