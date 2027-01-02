// One lazy client module for the flight. Keep shared imports external so a
// telescope visitor never downloads the ephemeris library or Three.js twice.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {buildNavigation} from './flight-sky.mjs';

process.chdir(fileURLToPath(new URL('../../city/flight/',import.meta.url)));
const build=process.env.ESBUILD||'esbuild';
assert.equal(execFileSync(build,['--version'],{encoding:'utf8'}).trim(),'0.25.12');
function emit(file,data){
  if(process.argv.includes('--check'))assert.ok(readFileSync(file).equals(data),file);
  else writeFileSync(file,data);
  console.log(file,data.length,'bytes',gzipSync(data).length,'gzip (local)');
}
buildNavigation(build,emit);
const option=['--target=es2022','--charset=utf8','--minify','--legal-comments=inline'];
const js=execFileSync(build,[...option,'--format=esm','--bundle','--external:../../vendor/*','--external:../architecture/*',
  '--external:../display.js','--external:./mission-log.js','--external:./lunar.min.js*','--external:./station-tour.min.js*','--external:../reading.js*','--external:../sky-frame.js','--external:../taiwan-sky.js',
  '--banner:js=/* Generated from city/flight/mission.js by checks/island/flight-assets.mjs */','mission.js']);
for(const name of ['../taiwan-sky.js','../../vendor/three.module.js','../architecture/sites.js','../sky-frame.js'])
  assert.ok(js.includes(name),'Missing external import '+name);
assert.ok(!js.includes('class WebGLRenderer'));
emit('mission.min.js',js);
emit('flight.min.css',execFileSync(build,[...option,'flight.css']));
// Preserve one visit journal across physical stations and flight stages.
// Ship UI code only when pressing E or using a workstation in the cabin.
assert.ok(js.includes('./mission-log.js')&&js.includes('../display.js'));
const ground=execFileSync(build,[...option,'--format=esm','--bundle','--external:./lab-kit.js',
  '--banner:js=/* Generated from ground-labs.js by checks/island/flight-assets.mjs */','ground-labs.js']);
assert.ok(ground.includes('./lab-kit.js'));
emit('ground.min.js',ground);
for(const name of ['lab-kit','mission-log']){
  emit(name+'.min.js',execFileSync(build,[...option,'--format=esm',name+'.js']));
}

// Bundle deck geometry and its small scoped stylesheet atomically. The
// experiments stay separate until the visitor operates a workstation.
const deck=execFileSync(build,[...option,'--format=esm','--bundle','--external:../../vendor/*',
  '--external:../architecture/*','--external:../display.js','--external:./mission-log.js','--external:./station-experiments.js*','--external:../path-hud.js',
  '--banner:js=/* Generated from city/flight/station-tour.js by checks/island/flight-assets.mjs */','station-tour.js']);
assert.ok(js.includes('import("./station-tour.min.js?')&&!js.includes('station-movement'));
assert.ok(deck.includes('../display.js')&&deck.includes('import("./station-experiments.js")')&&!deck.includes('class WebGLRenderer'));
emit('station-tour.min.js',deck);

const fieldwork=execFileSync(build,[...option,'--format=esm','--bundle','--external:./lab-kit.js',
  '--banner:js=/* Generated from fieldwork.js by checks/island/flight-assets.mjs */','fieldwork.js']);
assert.ok(fieldwork.includes('./lab-kit.js'));
emit('fieldwork.min.js',fieldwork);
const leg=execFileSync(build,[...option,'--format=esm','--bundle','--external:./fieldwork.min.js*','--external:../../vendor/*','--external:../architecture/*',
  '--external:../reading.js*','--external:../sky-frame.js','--external:../taiwan-sky.js',
  '--banner:js=/* Generated from city/flight/lunar.js by checks/island/flight-assets.mjs */','lunar.js']);
assert.ok(js.includes('import("./lunar.min.js?'));
for(const path of ['astronomy-sky-2.1.19.js','../taiwan-sky.js','../../vendor/three.module.js'])
  assert.ok(leg.includes(path),'Moon module was missing '+path);
assert.ok(leg.includes('lunar-base.min.js?')&&!leg.includes('Unknown observation site'));
emit('lunar.min.js',leg);
const taskOptions=[...option,'--format=esm','--bundle','--loader:.css=text','--external:../learning-record.js'];
emit('../challenge-room.min.js',execFileSync(build,[...taskOptions,'../challenge-room.js']));
emit('lunar-base.min.js',execFileSync(build,[...taskOptions,'lunar-base.js']));
emit('lunar.min.css',execFileSync(build,[...option,'lunar.css']));
