// Shallow changing locker to one side of the glass frontage, on the
// existing sidewalk. Both garment states use the workshop's one atlas.
export function buildLocker(s,rack){
  const {group,soft,box,tube,oval,sign,part}=s;
  const ink=0x13394d,blue=0x386382,ice=0xa4ded9,white=0xf3fbf7,
    gold=0xffc264,mint=0x57dfbe,pale=0xc1e7ef;
  group(...rack.mount(),()=>{
    soft(blue,0,1.332,0,1.21,2.502,.09,.087);
    soft(ink,0,1.368,.058,1.12,2.338,.055,.063);
    sign('無塵衣',0,2.345,.101,.855,.303,0,'#14394d','#f7ffe9');
    box(ice,0,2.169,.129,1.071,.025,.172);
    for(const a of [-1,1]){
      box(blue,.562*a,1.24,.14,.085,2.256,.187);
      box(ice,.562*a,1.266,.237,.021,2.024,.01);
      // Hanger remains behind when the coat is taken.
      tube(gold,[0,1.974,.115],[a*.282,1.84,.119],.017);
      for(let j=0;j<4;j++)box(ink,.441*a,.36+j*.046,.179,.099,.02,.016);
    }
    tube(gold,[0,1.97,.115],[0,2.155,.115],.021);
    soft(blue,0,.382,.127,1.161,.473,.137,.044);
    box(ink,0,.164,.122,1.19,.155,.231);
    part({channel:rack.id,active:false},()=>{
      oval(white,0,1.894,.147,.149,.169,.073);
      soft(blue,0,1.915,.212,.217,.109,.026,.045);
      box(ice,0,1.934,.227,.17,.026,.006);
      soft(pale,0,1.834,.209,.178,.065,.034,.019);
      soft(white,0,1.514,.147,.443,.558,.121,.097);
      box(ice,0,1.328,.211,.44,.052,.023);
      box(blue,0,1.533,.216,.016,.503,.013);
      box(blue,.118,1.581,.211,.117,.081,.016);
      box(gold,.118,1.595,.222,.097,.019,.012);
      for(const a of [-1,1]){
        const limb=(c,x,y,w,h,tilt)=>soft(c,x*a,y,.15,w,h,.131,w*.41,0,0,tilt*a);
        limb(white,.292,1.553,.149,.505,.359);
        limb(white,.412,1.203,.122,.301,.23);
        limb(blue,.438,1.101,.126,.046,.23);
        limb(white,.119,1.019,.196,.614,.069);
        limb(blue,.134,.784,.201,.061,.069);
        limb(pale,.151,.689,.218,.112,0);
      }
      sign('取 用',0,.425,.205,.481,.184,0,'#ffc264','#173549');
    });
    part({channel:rack.id,active:true},()=>{
      // Printed checkmark and word, so colour is never the only feedback.
      for(const [p,q] of [[[-.233,1.492,.116],[-.061,1.308,.117]],
          [[-.061,1.308,.117],[.256,1.683,.117]]])tube(mint,p,q,.037);
      sign('已穿好',0,1.046,.119,.709,.241,0,'#14394d','#d8fff3');
      sign('歸 還',0,.425,.205,.481,.184,0,'#57dfbe','#14394d');
    });
  });
}
