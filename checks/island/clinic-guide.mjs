// Produce the static, accessible no-engine directory from the same rooms,
// entrances and fixtures used by the walk. The two axes fit the poster.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hospitalPlan as plan} from '../../city/architecture/civic-landmarks/hospital-plan.js';
import {clinic as site} from '../../city/architecture/sites.js';
import {clinicDesk,clinicSeats,torso} from '../../city/hospital-lobby.js';

const west=plan.services;
const x=u=>Math.round(350+u*20.8);
const y=v=>Math.round(177+v*11.2);
const main=site.entrances.hospital[0],urgent=west.door.axis;
const tint='#126a66',red='#a03b32',ink='#183b43';
const names={consult:'門診',pharmacy:'藥局',triage:'檢傷',theatre:'手術',ward:'病房'};
function room([l,r,n,s],fill){
  return `<rect x="${x(l)}" y="${y(n)}" width="${x(r)-x(l)}" height="${y(s)-y(n)}" rx="5" fill="${fill}" stroke="#839e9a" stroke-width="2"/>`;
}
function label(at,text,colour=ink){
  return `<text x="${x(at[0])}" y="${y(at[1])+7}" fill="${colour}">${text}</text>`;
}
function entrance(u,text,colour,target){
  const tip=y(target);
  return `<path d="M${x(u)} 214V${tip}m-10 10 10-10 10 10" fill="none" stroke="${colour}" stroke-linejoin="round" stroke-width="6"/>\n`+
    label([u,5.3],text,colour);
}
const map=`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270"
  text-anchor="middle" font-family="system-ui,sans-serif" font-size="20" font-weight="600">
<title>教學醫院分流示意</title>
<desc>由下往上看。門診與衛教共用正門，急診在左邊。向前直走，人體模型在衛教區右側。</desc>
<rect width="480" height="270" fill="#f6f3e9"/>
<text x="122" y="47" fill="${ink}" font-size="21">教學醫院・示意</text>
${room(west.precinct.bounds,'#fffdfa')}
${west.rooms.map(({id,bounds})=>{
  const [l,r,n,s]=bounds;
  const u=id==='triage'?(l+urgent)/2:(l+r)/2;
  return room(bounds,id==='triage'?'#f9dbd2':'#e5ecec')+'\n'+label([u,(n+s)/2],names[id]);
}).join('\n')}
${room(plan.hall.bounds,'#e4eee5')}
${room(site.gallery.room.bounds,'#c9e8dd')}
${west.doors.map(d=>`<path d="M${x(d.x)-6} ${y(d.z)}h12" stroke="#fffdfa" stroke-width="10"/>`).join('\n')}
${label(clinicDesk.position,'報到')}
${label([Math.min(clinicSeats.position[0],plan.hall.bounds[1]-1.52),clinicSeats.position[1]],'候診')}
${label([0,site.gallery.room.bounds[2]+2.15],'衛教操作區',tint)}
${label(torso.position,'人體')}
${entrance(main,'正門',tint,site.gallery.mid+1.1)}
${entrance(urgent,'急診入口',red,west.door.inner-1.1)}
</svg>\n`;
const output=new URL('../../city/hospital-lobby.svg',import.meta.url);
if(process.argv.includes('--check'))assert.equal(readFileSync(output,'utf8'),map,'Regenerate the clinic directory');
else writeFileSync(output,map);
