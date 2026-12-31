// Stage a cleared recording and its exact transcript in the existing index.
// No network, transcoding, speech synthesis or publishing. Dry-run by default.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {dirname, extname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {anchors} from '../city/physics-trail.js';

const self=fileURLToPath(import.meta.url);
const ids=new Set(anchors().map(s=>s.id));
const hash=b=>createHash('sha256').update(b).digest('hex');

function audioInfo(file){
  const ext=extname(file).toLowerCase(),codec=new Map([['.mp3','mp3'],['.m4a','aac']]).get(ext);
  if(!codec)throw Error('請提供 MP3 或 AAC 的 M4A 音檔。');
  if(statSync(file).size>1024*1024)throw Error('單次點播超過 1 MiB，請先檢查聲音檔。');
  const raw=execFileSync('ffprobe',['-v','error','-protocol_whitelist','file',
    '-show_entries','stream=codec_type,codec_name:format=duration,format_name','-of','json',resolve(file)]);
  const {streams,format}=JSON.parse(raw),seconds=Number(format.duration);
  if(!format.format_name.split(',').includes(ext.slice(1))||!Number.isFinite(seconds)||seconds<=0||
     streams.length!==1||streams[0].codec_type!=='audio'||streams[0].codec_name!==codec)
    throw Error('請檢查副檔名、編碼、長度及音軌數。');
  const bytes=readFileSync(file);
  return {bytes,codec,seconds,ext,sha256:hash(bytes)};
}

export function stage(root,id,file,text,write=false){
  if(!ids.has(id))throw Error('無此設備。可選 ID 為 '+[...ids].join('、'));
  const transcript=readFileSync(text,'utf8').replace(/^\uFEFF/,'').trim();
  if(!transcript||transcript.includes('\uFFFD')||transcript.includes('\0'))throw Error('需要有效的 UTF-8 逐字稿。');
  const {bytes,codec,seconds,ext,sha256}=audioInfo(file);
  const src=`assets/physics/${id}-${sha256.slice(0,16)}${ext}`;
  const catalog=join(root,'city/physics-cues.js'),page=join(root,'knowledge-city.html');
  const base=readFileSync(catalog,'utf8'),html=readFileSync(page,'utf8');
  const index=base.match(/export const narration=Object\.freeze\((\{[^]*\})\);\s*$/);
  const version=/\.\/city\/physics-cues\.js\?v=[a-zA-Z0-9_-]+/g;
  if(!index||html.match(version)?.length!==1)throw Error('講解索引或 import map 格式有變，請核對原檔。');
  const entries=JSON.parse(index[1]);
  const replaced=entries[id]?.src;
  entries[id]={src,transcript};
  const next=base.slice(0,index.index)+'export const narration=Object.freeze('+JSON.stringify(entries,null,2)+');\n';
  const url='./city/physics-cues.js?v=voice-'+hash(next).slice(0,12);
  if(write){
    const target=join(root,src);
    mkdirSync(dirname(target),{recursive:true});
    writeFileSync(target,bytes);
    writeFileSync(catalog,next);
    writeFileSync(page,html.replace(version,url));
  }
  return {id,src,url,codec,seconds,size:bytes.length,sha256,transcriptSha256:hash(transcript),replaced,write};
}

if(resolve(process.argv[1])===self){
  const [id,file,text,flag,...extra]=process.argv.slice(2);
  if(!text||extra.length||(flag&&flag!=='--write')){
    console.error('node tools/stage-physics-narration.mjs labBench recording.mp3 transcript.txt [--write]');
    process.exitCode=2;
  }else{
    const result=stage(resolve(dirname(self),'..'),id,file,text,flag==='--write');
    console.log(JSON.stringify(result,null,2));
  }
}
