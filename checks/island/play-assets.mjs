// Each sport is downloaded with its own HUD when the equipment is used.
// The island renderer, bay positions and passport stay singletons.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
process.chdir(fileURLToPath(new URL('../../city/play/',import.meta.url)));
const build=process.env.ESBUILD||'esbuild';
assert.equal(execFileSync(build,['--version'],{encoding:'utf8'}).trim(),'0.25.12');
for(const game of ['rally','carve','fence','hoop','cycle','vault','landing','ski','drone','drive']){
  const target=game+'.min.js';
  const data=execFileSync(build,['--bundle','--format=esm','--target=es2022','--minify','--charset=utf8',
    '--legal-comments=inline','--loader:.css=text','--external:../../vendor/*','--external:../architecture/*',
    '--external:../../packages/sports-hall/v2/*','--external:../shuttle.js*','--external:../shore-route.js*','--external:../display.js','--external:../learning-record.js','--external:../challenge-labels.js*',
    '--banner:js=/* Generated from city/play/'+game+'.js by checks/island/play-assets.mjs */',game+'.js']);
  assert.ok(!data.includes('class WebGLRenderer'));
  assert.ok(data.includes('../learning-record.js'));
  assert.ok(data.length<=64*1024&&gzipSync(data).length<20*1024);
  if(process.argv.includes('--check'))assert.ok(readFileSync(target).equals(data),target);
  else writeFileSync(target,data);
  console.log(target,data.length,'bytes',gzipSync(data).length,'gzip (local)');
}
