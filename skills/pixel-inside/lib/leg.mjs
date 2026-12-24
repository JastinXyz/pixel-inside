// A bare leg and a running shoe seen from the side, facing right, in real proportions. s = pixels per meter.
// Thigh, kneecap and calf are separate outlines, merged by bakeFlesh into one lit shape, so any bend keeps a round knee and a full calf.
import{lerp,mix,spline,ramp}from'./engine.mjs'
import{bakeFlesh,SKIN,LINE}from'./flesh.mjs'
export const THIGH=.44,SHIN=.43
// half widths in 1/1000 m: [place along the bone 0..1, towards the front, towards the back]
const TH=[[.42,99,-100],[.55,98,-94],[.7,90,-85],[.82,80,-76],[.92,73,-69],[1,68,-64]],SH=[[0,68,-60],[.08,69,-68],[.17,66,-84],[.27,61,-98],[.37,56,-103],[.48,51,-96],[.59,47,-79],[.7,43,-61],[.8,41,-48],[.9,40,-43],[1.02,42,-47]]
const unit=(a,c)=>{const l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return[(c[0]-a[0])/l,(c[1]-a[1])/l,l]}
// the knee follows from hip and ankle, so the bones never change length; it always bends forward
export const kneeOf=(h,a,s)=>{const A=THIGH*s,B=SHIN*s,[x,y,l0]=unit(h,a),l=Math.min(l0,A+B-1),m=(A*A-B*B+l*l)/(2*l),q=Math.sqrt(Math.max(0,A*A-m*m));return[h[0]+x*m+y*q,h[1]+y*m-x*q]}
const stamp=(o,polys,tones,line)=>{const P=polys.flat(),x0=Math.floor(Math.min(...P.map(p=>p[0])))-4,y0=Math.floor(Math.min(...P.map(p=>p[1])))-4,w=Math.ceil(Math.max(...P.map(p=>p[0])))-x0+5,h=Math.ceil(Math.max(...P.map(p=>p[1])))-y0+5,f=bakeFlesh(w,h,polys.map(q=>q.map(([x,y])=>[x-x0,y-y0])),tones,line,[4,9,16],0);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(f.d[y*w+x])o.px(x+x0,y+y0,f.d[y*w+x])}
const curve=(o,p,c,w=1)=>{const q=spline(p,8,false);for(let i=1;i<q.length;i++)for(let k=0;k<w;k++)o.line(q[i-1][0],q[i-1][1]+k,q[i][0],q[i][1]+k,c)}
// returns the knee and helpers: T(q, front) on the thigh, Z(q, front) on the shin (meters), n = where the kneecap points
export function drawLeg(o,h,a,s,{tones=SKIN,line=LINE,sock=[0xb8c0d0,0xdce2ec,0xffffff]}={}){const k=kneeOf(h,a,s),[dx,dy]=unit(h,k),[ex,ey]=unit(k,a),f=[dy,-dx],g=[ey,-ex],m=s/1000,bend=Math.acos(Math.max(-1,Math.min(1,dx*ex+dy*ey)))
  const T=(q,w)=>[h[0]+dx*THIGH*s*q+f[0]*w*s,h[1]+dy*THIGH*s*q+f[1]*w*s],Z=(q,w)=>[k[0]+ex*SHIN*s*q+g[0]*w*s,k[1]+ey*SHIN*s*q+g[1]*w*s],side=(F,L)=>[...spline(L.map(([q,u])=>F(q,u/1000)),7,false),...spline(L.map(([q,,v])=>F(q,v/1000)),7,false).reverse()]
  const nx=f[0]+g[0],ny=f[1]+g[1],nl=Math.hypot(nx,ny)||1,n=[nx/nl,ny/nl],disc=(x,y,r)=>Array.from({length:24},(_,i)=>[x+Math.cos(i*.2618)*r,y+Math.sin(i*.2618)*r])
  // round end of the thigh bone, then the kneecap: a low, wide bump, never a corner
  const cap=[lerp(f[0],n[0],.6),lerp(f[1],n[1],.6)]
  stamp(o,[side(T,TH),side(Z,SH),disc(...k,67*m),disc(k[0]+cap[0]*17*m,k[1]+cap[1]*17*m,58*m)],tones,line)
  const t=tones;curve(o,[T(.66,.052),T(.8,.05),T(.9,.036)],t[2]);curve(o,[T(.62,-.05),T(.8,-.05),T(.94,-.044)],t[2])
  {const c=[k[0]+cap[0]*30*m,k[1]+cap[1]*30*m],u=[-cap[1],cap[0]],P=(i,j)=>[c[0]+u[0]*i*m+cap[0]*j*m,c[1]+u[1]*i*m+cap[1]*j*m];curve(o,[P(-34,8),P(-24,-14),P(0,-22),P(24,-14),P(32,6)],t[2]);curve(o,[P(-20,10),P(0,16),P(18,10)],t[5],2)}
  curve(o,[Z(.2,-.03),Z(.36,-.05),Z(.52,-.05),Z(.6,-.034),Z(.63,-.012)],t[2],2);curve(o,[Z(.16,.042),Z(.42,.034),Z(.76,.026)],t[4],2);curve(o,[Z(.64,-.046),Z(.74,-.03),Z(.84,-.024)],t[2])
  if(bend>.7)curve(o,[[k[0]-n[0]*44*m,k[1]-n[1]*44*m],[k[0]-n[0]*62*m,k[1]-n[1]*62*m]],t[1])
  if(sock){const q=side(Z,[[.8,44,-48],[.86,44,-47],[.93,44,-47],[1.04,48,-52]]);stamp(o,[q],[sock[0],sock[0],sock[1],sock[1],sock[2],sock[2]],line);for(const v of[.83,.86])curve(o,[Z(v,-.042),Z(v+.006,0),Z(v,.038)],sock[0])}
  return{k,n,T,Z,bend,tan:[-n[1],n[0]]}}
// ankle joint at a, r = turn of the foot (0 = flat). The sole lies SOLE meters below the ankle
export const SOLE=.108
export function drawShoe(o,a,r,s,{upper=[0x0c4c50,0x14787c,0x20a8a4,0x5cd8c8,0xa8f4e0],foam=[0xa8b0c0,0xccd4e0,0xeef2f8,0xffffff],accent=0xf06c3c,line=0x16121c}={}){const C=Math.cos(r),S=Math.sin(r),m=s/1000,P=p=>p.map(([x,y])=>[a[0]+(x*C-y*S)*m,a[1]+(x*S+y*C)*m]),sp=(p,n=6)=>spline(P(p),n)
  // foam first, then the upper sits in it
  stamp(o,[sp([[-80,70],[-40,74],[30,78],[110,80],[180,76],[222,66],[236,64],[238,74],[222,92],[190,104],[130,108],[40,106],[-50,108],[-78,104],[-90,88]])],foam,line)
  stamp(o,[sp([[-66,-30],[-54,-34],[-42,-18],[-14,-10],[20,-14],[40,-34],[56,-40],[66,-26],[92,0],[126,24],[164,36],[200,46],[220,62],[216,76],[180,82],[100,84],[20,82],[-50,78],[-74,70],[-72,40],[-62,10]])],upper,line)
  const L=(p,c,w=1)=>curve(o,P(p),c,w),fill=(p,c)=>o.poly(sp(p),c)
  fill([[-58,0],[-36,14],[-24,40],[-26,74],[-66,68],[-66,40]],upper[1]);L([[-38,14],[-24,40],[-26,74]],upper[0]);fill([[178,46],[200,50],[214,64],[210,74],[176,78],[168,64]],upper[1])
  // side stripes, tongue, laces with eyelets, outsole
  for(const i of[0,1])L([[10+i*30,76],[34+i*28,44],[52+i*26,18]],foam[3],3);L([[-40,-14],[-14,-6],[20,-10],[42,-28]],upper[0],2);L([[42,-22],[70,8],[104,34],[150,48]],upper[0])
  for(let i=0;i<5;i++){const x=56+i*17,y=-18+i*13.5-(i>2?(i-2)*3:0);L([[x+8,y-6],[x,y+4],[x-9,y+12]],foam[3],2);o.disc(...P([[x-10,y+14]])[0],1,upper[0])}
  L([[-80,100],[-40,103],[40,101],[130,103],[186,99],[222,86]],accent,3);L([[-76,84],[20,90],[120,92],[200,84]],foam[1])}
