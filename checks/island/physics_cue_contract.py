"""Local-only six-station opt-in wiring. Synthetic silence, no lesson audio."""
import io,json,wave
from urllib.parse import urlsplit
from campus import press
from physics_recall import check,VOICE
from visit_receipt import test_visit

def verify(v):
    p=v.page
    assert urlsplit(p.url).hostname in ('127.0.0.1','localhost')
    probes=v.data['probes']=[]
    v.data['fixtureNote']='Local silent media contract only. 1 s / 8 kHz, unsigned 8-bit midpoint.'
    stations=['labPlate','labBench','labCompare','labGraph','labCopy','exit']
    clips={k:dict(src=k+'-test.wav',transcript='靜音測試 '+k) for k in stations}
    p.route('**/city/physics-cues.js*',lambda r:r.fulfill(content_type='application/javascript',
        body='export const narration='+json.dumps(clips,ensure_ascii=False)))
    buffer=io.BytesIO()
    with wave.open(buffer,'wb') as f:
        f.setparams((1,1,8000,0,'NONE',''))
        f.writeframes(bytes([128])*8000)
    requests=[]
    def reply(r):
        requests.append(r.request.url.split('/')[-1])
        r.fulfill(content_type='audio/wav',body=buffer.getvalue())
    p.route('**/*-test.wav',reply)
    p.evaluate("""()=>{
      const Native=Audio;
      window.players=[];
      window.Audio=class extends Native {constructor(){
        super();players.push(this);this.addEventListener('playing',()=>this.didPlay=true);
      }};
    }""")
    def probe(k):
        i=len(probes)
        assert stations[i]==k and len(requests)==i
        assert p.evaluate("players.every(a=>a.paused&&!a.getAttribute('src'))")
        assert p.locator('#recall-guide blockquote').inner_text()==clips[k]['transcript']
        press(p,VOICE)
        p.wait_for_function('i=>players[i]?.didPlay===true',arg=i)
        assert requests==[clips[x]['src'] for x in stations[:i+1]]
        probes.append(dict(id=k,played=requests[-1],priorReleased=True))
    check(v,probe)
    assert len(probes)==6 and p.evaluate("players.every(a=>a.paused&&!a.getAttribute('src'))")

if __name__=='__main__':
    test_visit(verify,phones={800:360,844:390})
