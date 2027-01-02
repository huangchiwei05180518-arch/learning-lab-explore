// Test an upload in a disposable copy of the index and the import map.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {stage} from '../../tools/stage-physics-narration.mjs';
import {transcriptPages} from '../../city/bench-guide.js';

const sentence='靜音測試，測試頁面用。',text=sentence.repeat(11)+'☾'.repeat(31)+'🔭';
for(const input of [text,text+'\r\n'+sentence,'？！一段。'+text]){
  const pages=transcriptPages(input);
  assert.ok(pages.every(s=>s&&s.length<=32&&!s.includes('\uFFFD')));
  assert.equal(pages.join(''),input.replace(/[\r\n]/g,''));
}
const dir=mkdtempSync(join(tmpdir(),'physics-'));
try{
  mkdirSync(join(dir,'city'));
  const index='city/physics-cues.js',html='knowledge-city.html';
  for(const path of [index,html])copyFileSync(new URL('../../'+path,import.meta.url),join(dir,path));
  const note=join(dir,'fixture.txt');
  writeFileSync(note,text);
  const src=()=>readFileSync(join(dir,index),'utf8');
  const doc=()=>readFileSync(join(dir,html),'utf8');
  const previous=src(),page=doc();
  const mp3=join(dir,'silence.mp3'),m4a=join(dir,'silence.m4a');
  for(const file of [mp3,m4a])execFileSync('ffmpeg',['-v','error','-f','lavfi','-i',
    'anullsrc=channel_layout=mono:sample_rate=24000','-t','30','-b:a','48k',file]);
  const plan=stage(dir,'labBench',mp3,note);
  assert.ok(!existsSync(join(dir,plan.src))&&previous===src()&&doc()===page);
  assert.throws(()=>stage(dir,'other',mp3,note,true),/設備/);
  const empty=join(dir,'blank.txt');
  writeFileSync(empty,'  ');
  assert.throws(()=>stage(dir,'labBench',mp3,empty,true),/逐字稿/);
  const huge=join(dir,'oversize.mp3');
  writeFileSync(huge,Buffer.alloc(1024*1024+1));
  assert.throws(()=>stage(dir,'labBench',huge,note,true),/1 MiB/);
  assert.equal(src(),previous);
  for(const [id,path] of [['labBench',mp3],['labPlate',m4a]]){
    const result=stage(dir,id,path,note,true);
    assert.ok(Math.abs(result.seconds-30)<.2);
    const once=src();
    assert.equal(doc().split(result.url).length,2);
    assert.ok(doc().includes(result.url));
    assert.deepEqual(readFileSync(join(dir,result.src)),readFileSync(path));
    assert.ok(src().includes(plan.src)&&src().includes(text));
    assert.equal(stage(dir,id,path,note,true).url,result.url);
    assert.equal(src(),once);
    console.log(id,result.codec,result.seconds,result.size,'dry run and isolated import OK');
  }
}finally{
  rmSync(dir,{recursive:true,force:true});
}
