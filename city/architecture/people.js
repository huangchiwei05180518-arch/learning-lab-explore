// Visitor-facing staff figures. Local +Z is forward. Hands meet the workstation
// or the headset instead of every figure sharing one rigid pose.
export function attendant(s,x,y,z,yaw,{coat=0x30546c,pants=0x22344a,trim=0xfcc765,
  skin=0xe6ac83,hair=0x342539,bun=false,headset=false,hands=[[-.21,1.13,.32],[.16,1.09,.39]]}={}){
  const {group,oval,tube,box,soft}=s;
  group(x,y,z,yaw,()=>{
    for(const a of [-1,1]){
      tube(pants,[a*.112,.08,.015],[a*.095,.92,0],.072,.103);
      oval(0x242434,a*.11,.058,.055,.088,.067,.16);
    }
    oval(pants,0,.855,0,.212,.145,.135);
    tube(coat,[0,.89,0],[0,1.30,0],.19,.227);
    oval(coat,0,1.29,0,.235,.096,.21);
    tube(skin,[0,1.32,0],[0,1.48,0],.084);
    tube(trim,[0,1.35,0],[0,1.38,0],.122,.114);
    box(trim,.105,1.24,.195,.093,.045,.012);
    box(0xfff1d9,0,1.145,.207,.012,.33,.009);
    for(const a of [-1,1]){
      const hand=hands[a<0?0:1],elbow=[a*.31,hand[1]>1.4?1.27:1.015,.136];
      tube(coat,[a*.192,1.29,0],elbow,.092,.077);
      oval(coat,elbow[0],elbow[1],elbow[2],.079,.079,.079);
      tube(coat,elbow,hand,.074,.054);
      oval(skin,...hand,.061,.065,.073);
    }
    group(0,1.54,.025,.14,()=>{
      oval(skin,0,0,0,.147,.184,.153);
      oval(hair,0,.06,-.038,.16,.163,.158);
      oval(hair,-.051,.137,.065,.125,.057,.092,0,0,.23);
      if(bun)oval(hair,.012,.062,-.178,.095,.102,.083);
      for(const a of [-1,1]){
        oval(skin,a*.144,-.013,-.009,.031,.044,.021);
        oval(0x302333,a*.058,.002,.141,.012,.017,.01);
        soft(hair,a*.055,.04,.14,.042,.009,.009,.004,0,0,-a*.12);
        if(headset)tube(0x293949,[a*.139,.001,0],[a*.19,.001,0],.066);
      }
      oval(0xd58f6c,0,-.035,.15,.02,.021,.018);
      soft(0x94514a,0,-.081,.139,.05,.009,.008,.004);
      if(headset){
        tube(0x232d3f,[-.184,-.02,0],[-.084,-.10,.21],.009);
        oval(0x253146,-.072,-.092,.209,.035,.022,.02);
      }
    });
  });
}
