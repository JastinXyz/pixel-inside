// Smallest complete video: hook -> wipe inside -> rewind -> process -> back out -> loop. Copy it, then replace the drawings.
// node video.mjs still OUT.png t... | check | video OUT.mp4
import{fileURLToPath}from'node:url'
import{Buf,clamp,lerp,ss,mix,hash,noise,ramp,cells}from'../lib/engine.mjs'
import{S,H,keys,shake,blit,toScreen,wipe,rewindFx,glitch,burst,brackets,timeTag,callouts,synth,main}from'../lib/kit.mjs'
const DUR=16,HIT=.6
const out=new Buf(300,460),ins=new Buf(300,520),tissue=new Buf(300,520)
cells(tissue,0,520,18,15,[0x7a2350,0xa83e6a,0xc75a80,0xe58aa0],[0x7a2350,0x551239],3,7) // bake static texture once

// OUTSIDE: a needle meets a balloon-like surface. `d` is the needle height.
function drawOutside(d){const b=out;for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++)b.px(x,y,ramp([0x3fa9c4,0x63c6cf,0x93dfd4,0xc6f0d6],y/460,x,y,1))
  b.ball(150,360,120,[0xb8604a,0xd98563,0xeda57c,0xf8c49a],0x2a0f1c);b.cap(150,-20-d,150,236-d,4,1,[0x6d7a88,0xb9c6d0,0xffffff],0x2a0f1c);return b}
// INSIDE: every value is a pure function of t, so rewinding is just running t backwards.
function drawInside(t){const b=ins,hole=ss(3.6,4.6,t)*(1-ss(7,12,t))
  for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const open=26*hole*(1-ss(300,360,y))
    b.px(x,y,y<180+Math.sin(x/20+t)*2?ramp([0x140d12,0x1d141a,0x281b20],noise(x/20,y/20),x,y,1):Math.abs(x-150)<open?0x5a0a1c:tissue.d[y*b.w+x])}
  for(let i=0;i<40;i++){const u=t-4.4-hash(i)*2;if(u>0&&u<3)b.ball(150+(hash(i,1)-.5)*90*u,250-u*60+u*u*30,4,[0x7a0c22,0xd0343f,0xff9a86],0x3d0616)}
  return b}

const OC=[150,232,1],IC=[150,250,1]
const TIME=[[3,3.5,'<< REWIND'],[3.5,6,'> SLOW'],[6,9,'>> HOURS'],[9,12.6,'>> DAYS']],CALL=[[4,5.6,'LABEL',120,430,150,250]]
export function frame(t){let cam=null
  if(t<2||t>=12.6){const back=t>=12.6,z=back?keys([[12.6,150,240,3],[13.6,...OC],[DUR,...OC]],t):keys([[0,...OC],[1,...OC],[2,150,240,3]],t)
    if(t>=HIT&&t<1.2){const[x,y]=shake(t,8*(1.2-t));z[0]+=x;z[1]+=y}
    blit(drawOutside(back?60*ss(14,DUR,t):60*(1-clamp(t/HIT)**2)),z);const[x,y]=toScreen(z,150,240)
    if(t>=HIT&&t<HIT+.3)burst(x,y,1-(t-HIT)/.3,t);if(t>.9&&t<2)brackets(x,y,200,t)
    const w=back?1-ss(12.6,13,t):ss(1.6,2,t);wipe(w,(a,b)=>blit(drawInside(back?t:5+t-1.6),IC,a,b))
  }else if(t<3.5){cam=IC;const rw=ss(3,3.45,t);blit(drawInside(t<3?5+t-1.6:lerp(6.4,3.5,rw)),cam,0,H,t<3?null:glitch(t));if(t>=3)rewindFx(t)
  }else{cam=IC;blit(drawInside(t),cam)}
  timeTag(t,TIME);if(cam&&t>=3.5)callouts(t,cam,CALL);return S}
function audio(){const{note,bass,sweep,nz,wav}=synth(DUR),CH=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]
  for(let s=0;s<DUR*4;s++){const c=CH[Math.floor(s/8)%4];note(s/4,c[s%3]+12,.22,.06,.25,0);if(s%2===0)bass(s/4,c[0]-12,.42,.24)}
  sweep(HIT,.3,300,50,.8);nz(HIT,.2,.8,.8,.1);sweep(3,.45,220,1900,.16);return wav()}
await main(fileURLToPath(import.meta.url),{dur:DUR,frame,audio})
