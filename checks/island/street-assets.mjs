// Keep the public modules independent. Their dynamic imports still load
// only on demand and all paths continue to resolve beside the sources.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('../../city/',import.meta.url)));
const build=process.env.ESBUILD||'esbuild';
assert.equal(execFileSync(build,['--version'],{encoding:'utf8'}).trim(),'0.25.12');
for(const source of ['world.js','district-world.js','z01-surfaces.js','architecture/reserves.js','architecture/water-tower.js','architecture/post-office-plan.js','architecture/post-office.js','architecture/post-inside.js','architecture/priority-lane.js','architecture/z01-ground.js','expansion.js','short-lesson.js','video-shelf.js','slit-lesson.js','city.css','display.js','first-route.js',
  'walk.js','walk-keys.js','rain-visit.js','care-visit.js','counter-visit.js','handset.js','sky-tags.js','architecture/museum-layout.js','architecture/art-layout.js','architecture/blocks.js','architecture/sites.js','architecture/visits.js','architecture/waymarks.js',
  'architecture/studio.js','architecture/sign-legibility.js','architecture/terminal-batches.js','architecture/mall.js','architecture/cinema.js',
  'architecture/air-rim.js','architecture/garden-forms.js','architecture/terminal-forms.js','architecture/arena-forms.js','architecture/campus-forms.js','architecture/plaza-forms.js','architecture/shell.js','architecture/street-forms.js','architecture/spaceport.js']){
  const kind=source.split('.').pop(),output=source.replace(/\.(js|css)$/,'.min.$1');
  const flags=kind==='js'?['--format=esm']:[];
  if(source==='video-shelf.js')flags.push('--bundle','--loader:.css=text','--external:./film-catalog.js');
  // One lazy unit for all storefronts sharing the arcade, and a second for
  // the cinema upstairs. Keep the renderer, layout, palette and budget
  // tracker identical to the plaza's.
  const mall=source==='architecture/mall.js',unit=mall||source==='architecture/cinema.js';
  if(unit)flags.push('--bundle',...['../../vendor/three.module','../mall-layout','../mall-stairs',
    'annex-plan','book-plan','department-plan','fixtures','interior-plan','mall-plan','resources','sites',
    'street-forms','studio'].map(id=>'--external:./'+id+'.js'));
  const credit=mall?' · KayKit Furniture Bits 1.0 by Kay Lousberg (CC0-1.0)':'';
  const bytes=execFileSync(build,['--target=es2022','--minify','--charset=utf8','--legal-comments=inline',...flags,
    '--banner:'+kind+'=/* Generated from city/'+source+' by checks/island/street-assets.mjs'+credit+' */',
    unit?source.split('/').pop():source],unit?{cwd:'architecture'}:{});
  if(process.argv.includes('--check'))assert.ok(readFileSync(output).equals(bytes),output);
  else writeFileSync(output,bytes);
  console.log(output,bytes.length);
}
