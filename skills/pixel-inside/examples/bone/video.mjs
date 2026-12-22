// node video.mjs still OUT.png t... | check | video OUT.mp4
import{fileURLToPath}from'node:url'
import{clamp,lerp,ss,hash,mix}from'../../lib/engine.mjs'
import{S,W,H,keys,shake,blit,toScreen,wipe,rewindFx,glitch,burst,brackets,timeTag,callouts,inset,synth,main}from'../../lib/kit.mjs'
import{drawOut,MID}from'./outside.mjs'
import{bakeIn,drawInside,film,SNAP,SET,C,CY}from'./inside.mjs'
const DUR=32,HIT=.34,KR=.5
bakeIn()
const CAM=[[4.6,C,CY,.93],[5.4,C,CY,1.05],[6.25,C+4,CY,1.45],[6.5,C,CY,1.15],[8.6,C,CY,1],[10.2,C,CY,1.2],[10.6,C,CY,1.3],[12.2,C,CY,1.02],[15.8,C,CY,1.2],[20.6,C,CY,1.12],[23,C,CY,1.3],[25.4,C,CY,1.1],[27.5,C,CY,.95]]
const TIME=[[4.05,4.6,'<< REWIND'],[4.6,7.4,'> SLOW'],[7.4,9,'>> MINUTES'],[9,11.6,'>> HOURS'],[11.6,14,'>> DAYS'],[14,18.6,'>> WEEKS'],[18.6,21.4,'>> MONTHS'],[21.4,27.1,'>> MONTHS TO YEARS'],[28.2,30.9,'>> CAST OFF']]
const CALL=[[4.75,5.9,'BONE',120,430,C-34,200],[7.5,8.9,'BLEEDING',120,430,C-50,CY-12],[9.2,10.3,'BLOOD CLOT',120,430,C-46,CY-10],[10.6,11.8,'SET',130,430,C-22,CY-8],[12.2,13.9,'CLEANERS',120,430,C-52,CY-20],[14.4,15.9,'SOFT CALLUS',120,430,C-58,CY-4],[16.6,18.3,'BUILDERS',120,430,C-36,CY+30],[18.7,20.6,'NEW BONE',120,1440,C-56,CY+14],[21.7,23.6,'CARVERS',120,1440,C-60,CY+4],[25.7,27,'HEALED',120,430,C-30,CY-20]]
const OC=[150,232,1],MX=MID[0]+30
function outer(t){ // one state for both ends of the loop
  if(t<4){const f=clamp(t/HIT),drop=170*(1-.5*f-.5*f*f),bend=t<KR?0:1+.45*Math.exp(-(t-KR)*6)*Math.cos((t-KR)*30),q=t
    return{drop,bend,swell:ss(.9,2.2,t),bx:110+q*330,by:-Math.max(0,Math.sin(clamp(q/.9)*3.14))*90,ba:q*9,xr:t>=KR&&t<KR+.36&&Math.floor((t-KR)*60)%9<7?1:0,t}}
  const up=ss(30.5,31.1,t),down=clamp((t-31.1)/.9)
  if(t<31.1)return{drop:30+Math.sin(t*2.4)*2+up*430,cast:t<28.7?1:t<30?1+(t-28.7):0,curl:ss(29.2,29.5,t),bx:t>30.9?lerp(-60,110,(t-30.9)/1.1):null,t}
  return{drop:lerp(395,170,down),bx:lerp(-60,110,(t-30.9)/1.1),t}}
export function frame(t){let cam=null
  const back=t>=27.1
  if(t<2.9||back){const z=back?keys([[27.1,MID[0],MID[1]+10,2.9],[28.4,...OC],[32,...OC]],t):keys([[0,...OC],[KR,...OC],[KR+.12,165,190,1.32],[1.3,165,196,1.12],[2.9,MX,156,3]],t)
    const a=t<HIT||back?0:t<KR?3:12*Math.exp(-(t-KR)*3.2);if(a>.2){const[x,y]=shake(t,a);z[0]+=x;z[1]+=y}
    blit(drawOut(outer(t)),z)
    if(t>=KR&&t<KR+.36){const[x,y]=toScreen(z,MX,MID[1]);burst(x,y,1-(t-KR)/.36,t,0xe6f6ff,.15)}
    if(!back&&t>1.25){const[x,y]=toScreen(z,MX,MID[1]+4);brackets(x,y,lerp(440,210,ss(1.25,1.6,t))*lerp(1,1.5,ss(1.9,2.8,t)),t)}
    const w=back?1-ss(27.1,27.5,t):ss(2.5,2.9,t);if(w>0)wipe(w,(a,b)=>blit(drawInside(back?t:7.1+(t-2.5)),back?keys(CAM,t):[C,CY,1.1],a,b))
  }else if(t<4.6){const rw=ss(4,4.55,t),it=t<4?7.1+(t-2.5):lerp(8.6,4.7,rw);cam=[C,CY,lerp(1.1,1.25,ss(2.9,4,t))];if(t<4){const[x,y]=shake(t,2.4,5);cam[0]+=x;cam[1]+=y}
    blit(drawInside(it),cam,0,H,t<4?null:glitch(t));if(t>=4)rewindFx(t)
  }else{cam=keys(CAM,t);const a=t<SNAP?ss(5.4,SNAP,t)*2:t<SET?9*Math.exp(-(t-SNAP)*3.5):7*Math.exp(-(t-SET)*6);if(a>.15){const[x,y]=shake(t,a,5);cam[0]+=x;cam[1]+=y}
    blit(drawInside(t),cam)
    for(const[e,l]of[[SNAP,.3],[SET,.22]])if(t>=e&&t<e+l){const[x,y]=toScreen(cam,C,CY);burst(x,y,1-(t-e)/l,t,0xfffbe8,e===SNAP?.45:.1)}}
  if(t>=4.7&&t<27.05)inset(film(t),ss(4.7,5,t)*(1-ss(26.7,27,t)))
  timeTag(t,TIME);if(cam&&t>=4.6)callouts(t,cam,CALL)
  return S}
function audio(){const{note,bass,sweep,nz,sq,wav}=synth(DUR)
  const CH=[[50,53,57],[46,50,53],[53,57,60],[48,52,55]],MEL=[74,0,77,76,0,74,72,0,69,0,72,74,0,77,81,0]
  const e=t=>t<KR?0:t<3?.4:t<4?1:t<4.6?0:t<SNAP?.3:t<9?.7:t<SET?.4:t<16.3?.6:t<27?1:.7
  for(let s=0;s<DUR*8;s++){const t=s/8,v=e(t),c=CH[Math.floor(t/2)%4];if(!v||(s%2&&v<.6))continue;const k=v<.6?s/2:s;note(t,c[k%3]+12*(1+Math.floor(k/3)%2),v<.6?.24:.12,.04+.035*v,.25,(s%4-1.5)*.25)}
  for(let b=0;b<DUR*2;b++){const t=b/2,v=e(t),c=CH[Math.floor(t/2)%4];if(!v)continue;bass(t,c[0]-12+(b%4===3?7:0),.42,.24);if(v>.5||b%2===0)sweep(t,.13,150,42,.42);if(v>.5){if(b%2)nz(t,.12,.28,.7,.5);for(const o of[0,.25])nz(t+o,.03,.12,.98,.98)}}
  for(let s=64;s<DUR*4;s++){const t=s/4,m=MEL[s%16];if(m&&t>16.3&&t<30.5)note(t,m,.22,.08,.5,.1)}
  const krak=(t,v)=>{for(const[o,a]of[[0,1],[.022,.8],[.05,.6],[.085,.9],[.14,.4]]){nz(t+o,.035,1.5*v*a,.95,.5);sweep(t+o,.03,1500-o*5000,240,.5*v*a,sq)}sweep(t,.5,120,32,.8*v);nz(t,.35,.8*v,.3,.03)}
  nz(0,.34,.5,.05,.5,x=>x);sweep(HIT,.2,170,50,.8);nz(HIT,.15,.7,.4,.1);krak(KR,1);sweep(KR+.1,1.1,2600,2500,.05)
  sweep(1.3,.07,900,900,.12,sq);sweep(1.45,.07,1350,1350,.12,sq);for(const[t,a,c]of[[2.4,.03,.5],[27.1,.5,.03]])nz(t,.5,.8,a,c,x=>Math.sin(x*3.14))
  sweep(4,.58,220,1900,.16,sq);nz(4,.6,.35,.2,.9,x=>.6+.4*Math.sign(Math.sin(x*70)))
  sweep(4.9,1.4,60,240,.3);for(let i=0;i<14;i++){const t=5.2+1.05*(1-(1-i/14)**1.8);nz(t,.03,.3+i*.03,.95,.6);sweep(t,.025,900+hash(i)*900,300,.14,sq)}
  krak(SNAP,1.1);nz(SNAP+.2,1.8,.4,.1,.03);for(let i=0;i<9;i++)sweep(6.7+i*.38,.13,i%2?70:85,42,.4);for(let i=0;i<12;i++)nz(6.6+i*.3,.06,.18,.9,.4)
  sweep(SET-.5,.5,160,420,.16,sq);nz(SET,.05,1.3,.95,.6);sweep(SET,.09,1700,500,.4,sq);sweep(SET+.02,.3,150,50,.6);sweep(SET+.12,.35,1320,1320,.12);sweep(SET+.2,.4,1760,1760,.12)
  for(let i=0;i<18;i++)sweep(12.4+i*.13,.09,300+hash(i,3)*200,760,.13)
  for(let i=0;i<34;i++){const t=16.4+i*.122;nz(t,.025,.42,.9,.7);sweep(t,.05,620+(i%8)*70,560+(i%8)*70,.13,sq)}
  for(let i=0;i<30;i++)nz(21.4+i*.146,.075,.42,i%2?.5:.35,.2,x=>(1-x)*(hash(Math.floor(x*9),i)>.35?1:.2))
  ;[74,78,81,86].forEach((m,i)=>note(25.7+i*.1,m,.4,.13,.25));krak(28.82,.45);nz(29.4,.2,.6,.3,.05)
  nz(30.75,.5,.4,.1,.5,x=>x);nz(30.9,1.1,.25,.25,.35,x=>.5+.5*Math.sign(Math.sin(x*60)))
  return wav()}
await main(fileURLToPath(import.meta.url),{dur:DUR,frame,audio})
