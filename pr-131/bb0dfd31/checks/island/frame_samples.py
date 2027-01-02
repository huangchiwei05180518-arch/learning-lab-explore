# Small observation surface in the test page only. Frame rate is deliberately
# capped. A quiet scene can hold the last frame indefinitely.
PROBE = """()=>{
  const canvas=document.querySelector('#world');
  const track=canvas.captureStream(8).getVideoTracks()[0];
  const reader=new MediaStreamTrackProcessor({track}).readable.getReader();
  const ctx=new OffscreenCanvas(32,18).getContext('2d',{willReadFrequently:true});
  window.sampleLeg='start';
  const rows=[];
  const observe=(async()=>{
    for(;;){
      const {value:frame,done}=await reader.read();
      if(done)break;
      try{
        ctx.drawImage(frame,0,0,32,18);
        const px=ctx.getImageData(0,0,32,18).data;
        let max=0,sum=0;
        for(let i=0;i<px.length;i+=4){
          const light=(px[i]+2*px[i+1]+px[i+2])/4;
          max=Math.max(max,light);sum+=light;
        }
        rows.push([window.sampleLeg,Math.round(frame.timestamp/1000),max,Math.round(sum/576)]);
      }finally{frame.close();}
    }
  })();
  window.endSampling=async()=>{
    await reader.cancel();track.stop();await observe;
    return rows;
  };
}"""


def collect(page):
    frames=page.evaluate('endSampling()')
    assert len(frames)>9
    dark=[row for row in frames if row[2]<=26]
    assert not dark,dark
    return frames
