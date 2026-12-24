// The back of a left hand in real proportions, fingers up, bare or gloved. Sizes are in millimeters from the middle of the wrist, y up.
// Shapes keep a height map, so knuckles, tendons and veins are relief and the light can move over them.
import{Buf,clamp,lerp,mix,spline,ramp,noise}from'./engine.mjs'
export const HAND_SKIN=[0x4a1c24,0x7a3328,0xa64f3c,0xcb7354,0xe39a74,0xf2bb94,0xfcd9b6],SWOLLEN=[0x34102c,0x642044,0x983450,0xc65464,0xe47c78,0xf6aa98,0xffdccc],GLOVE=[0x343c58,0x606c8a,0x929eb8,0xbcc6d6,0xdce2ec,0xf4f6fa,0xffffff]
// knuckle x, y, angle in degrees, length, width factor: index, middle, ring, little
export const FINGERS=[[-28,90,-8,91,1],[-6,96,-1,101,1.03],[15,91,6,94,.97],[34,79,15,74,.86]]
const THUMB=[[-13,22],[-38,38],[-57,62],[-68,86],[-74,108]],ST=[0,.22,.46,.62,.77,.9,.955],HW=[11.5,10.3,11,9.4,9.6,8.7,7.4],SW=[3,7.5,3.6,7,3.4,5,4.4]
const dir=a=>[Math.sin(a*Math.PI/180),Math.cos(a*Math.PI/180)]
// outline round a center line with half widths and a round tip
function tube(c,w){const L=[],R=[],n=c.length;for(let i=0;i<n;i++){const a=c[Math.max(0,i-1)],z=c[Math.min(n-1,i+1)],l=Math.hypot(z[0]-a[0],z[1]-a[1])||1,x=-(z[1]-a[1])/l,y=(z[0]-a[0])/l;L.push([c[i][0]+x*w[i],c[i][1]+y*w[i]]);R.push([c[i][0]-x*w[i],c[i][1]-y*w[i]])}
  const e=c[n-1],p=c[n-2],t=Math.atan2(e[1]-p[1],e[0]-p[0]),r=w[n-1],cap=[1.05,.5,0,-.5,-1.05].map(q=>[e[0]+Math.cos(t+q)*r*1.02,e[1]+Math.sin(t+q)*r*1.02]);return spline([...L,...cap,...R.reverse()],7)}
// any body part from its outlines (in pixels): a height map to model with bump and ridge, paint on top, nails. X and Y turn millimeters into pixels.
// Finish with done(px, py), the point that drawRelief puts at x, y. Parts that lie in front of each other need one relief each.
export function relief(w,h,s,X,Y,polys){const P=p=>p.map(([x,y])=>[X(x),Y(y)]),m=new Buf(w,h),paint=new Buf(w,h),vein=new Float32Array(w*h),H=new Float32Array(w*h);for(const p of polys)m.poly(p,1)
  for(const R0 of[2,5.2,10.5]){const R=Math.max(1,Math.round(R0*s));let a=Float32Array.from(m.d);for(let q=0;q<2;q++)for(const[sx,sy,n,l]of[[1,w,w,h],[w,1,h,w]]){const o=new Float32Array(w*h);for(let j=0;j<l;j++){let z=0;for(let v=-R;v<=R;v++)z+=a[j*sy+clamp(v,0,n-1)*sx];for(let i=0;i<n;i++){o[j*sy+i*sx]=z/(2*R+1);z+=a[j*sy+clamp(i+R+1,0,n-1)*sx]-a[j*sy+clamp(i-R,0,n-1)*sx]}}a=o}for(let i=0;i<H.length;i++)H[i]+=a[i]*R}
  // relief: bumps, and ridges (positive) or grooves (negative) along a line
  const bump=(x,y,rx,ry,a,v)=>{const cx=X(x),cy=Y(y),r=Math.max(rx,ry)*s,C=Math.cos(a),S=Math.sin(a);for(let j=Math.max(0,cy-r|0);j<Math.min(h,cy+r);j++)for(let i=Math.max(0,cx-r|0);i<Math.min(w,cx+r);i++){const p=i-cx,q=j-cy,d=Math.hypot((p*C+q*S)/rx/s,(-p*S+q*C)/ry/s);if(d<1)H[j*w+i]+=v*s*(1-d*d)**2}}
  const ridge=(p,r,v,tint=0)=>{const c=spline(P(p),10,false),q=[],t=new Map(),R=r*s;for(let i=1;i<c.length;i++)for(let n=Math.ceil(Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1])*3)||1,j=0;j<n;j++)q.push([lerp(c[i-1][0],c[i][0],j/n),lerp(c[i-1][1],c[i][1],j/n)]);for(const[x,y]of q)for(let j=Math.floor(y-R);j<=y+R;j++)for(let i=Math.floor(x-R);i<=x+R;i++){const d=Math.hypot(i-x,j-y)/R;if(d<1&&i>=0&&j>=0&&i<w&&j<h){const n=j*w+i,e=1-d*d;if(!(t.get(n)>=e))t.set(n,e)}}for(const[n,e]of t){H[n]+=v*s*e;if(tint&&e>.35)vein[n]=Math.max(vein[n],tint)}}
  const line=(p,c)=>{const q=spline(P(p),8,false);for(let i=1;i<q.length;i++)paint.line(...q[i-1],...q[i],c)}
  function nail(c,d,rx,ry,k=0){const E=(q,o=0)=>spline(P([[-.86,-.72],[-1,.2],[-.8,.9],[0,1.14],[.8,.9],[1,.2],[.86,-.72],[0,-1.04]].map(([a,b])=>[c[0]+d[1]*a*rx*q+d[0]*(b*ry*q+o),c[1]-d[0]*a*rx*q+d[1]*(b*ry*q+o)])),6);paint.poly(E(1.17),k>.5?0x7a2440:0x9c4a3c);paint.poly(E(1),mix(0xf2b4a4,0xa878c0,k*.75));paint.poly(E(.84),mix(0xfccabc,0xc094d0,k*.75));const q=(a,b)=>[c[0]+d[1]*a*rx+d[0]*b*ry,c[1]-d[0]*a*rx+d[1]*b*ry];paint.poly(spline(P([q(-.6,-.78),q(0,-.42),q(.6,-.78),q(0,-.96)]),5),mix(0xffe8e0,0xe0c8ec,k));paint.poly(spline(P([q(-.78,.8),q(0,.92),q(.78,.8),q(.5,1.06),q(0,1.14),q(-.5,1.06)]),4),0xfff4ea);line([q(-.5,-.3),q(-.58,.3),q(-.46,.66)],0xffffff)}
  const done=(px,py)=>{const nx=new Float32Array(w*h),ny=new Float32Array(w*h);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;nx[i]=(H[i-1]-H[i+1])*.62;ny[i]=(H[i-w]-H[i+w])*.62}
    return{w,h,px,py,mask:m,nx,ny,paint,vein}}
  return{mask:m,paint,bump,ridge,line,nail,done}}
// s = pixels per mm, swell 0..1, curl 0..1 (fingers draw in and spread), glove = true for the space glove
export function bakeHand(s,{swell=0,curl=0,glove=false}={}){const w=Math.ceil(190*s),h=Math.ceil(268*s),X=x=>w*.56+x*s,Y=y=>h*.88-y*s,P=p=>p.map(([x,y])=>[X(x),Y(y)]),g=glove?1:0,k=swell
  const F=FINGERS.map(([x,y,a,l,f],i)=>{const A=a+curl*[-9,-3,4,9][i]+g*[-3,-1,2,4][i],[u,v]=dir(A),len=(l+g*5)*(1-curl*[.2,.26,.24,.17][i]);return{x,y,u,v,len,f,at:(t,d=0)=>[x+u*len*t+v*d,y+v*len*t-u*d]}}),hw=(i,f)=>(HW[i]+SW[i]*k)*f+g*(4.6-(i>4?1:0))
  const T=THUMB.map(([x,y],i)=>[x-curl*i*2.2,y-curl*i*1.4]),tw=[15,15.5,12.6,12,9.4].map((v,i)=>v+k*[3,5,4,6,4][i]+g*4)
  const c=g*5+k*5,palm=spline(P([[-30-g*4,-24],[-30-g*4-k*2,0],[-34-c*.6,22],[-39-c,50],[-40-c,78],[-39-c,100],[-28,112+k*3],[-17,117+k*4],[-6,121+k*3],[5,118+k*4],[15,115+k*3],[26,106+k*4],[36,101+k*2],[44+c,84],[44+c*1.2,58],[40+c,30],[33+c*.5,10],[30+g*4+k*2,0],[30+g*4,-24]]),6)
  const polys=[palm,tube(spline(P(T),4,false),spline(tw.map(v=>[v*s,0]),4,false).map(v=>v[0])),...F.map(f=>tube(P(ST.map(t=>f.at(t))),ST.map((_,i)=>hw(i,f.f)*s)))],R=relief(w,h,s,X,Y,polys),m=R.mask
  const{paint,bump,ridge,line,nail}=R,soft=1-k*.75
  // every finger stands apart from its neighbour
  F.forEach((f,i)=>{if(i<3){const n=F[i+1],a=f.at(.24,hw(1,f.f)),z=n.at(.3,-hw(1,n.f));ridge([[(a[0]+z[0])/2,(a[1]+z[1])/2+4],[(f.x+n.x)/2,(f.y+n.y)/2+17]],3.4,-1.6)}})
  if(!glove){F.forEach((f,i)=>{const a=Math.atan2(f.u,f.v)
      bump(f.x,f.y,12*f.f,10*f.f,a,3.4*soft);bump(f.x+(i<1?9:10),f.y-3,5,12,0,-1.3*soft)
      ridge([[lerp(f.x,0,.62),30],[lerp(f.x,0,.36),54],[f.x,f.y-12]],3.4,1.1*(1-k)*(1+curl*.6))
      bump(...f.at(.46),8.5*f.f,8,a,1.9*soft);for(const[t,b]of[[.405,5.6],[.435,7.2],[.465,7.6],[.5,6]])ridge([f.at(t,-b*f.f),f.at(t+(t<.45?.014:-.012),0),f.at(t,b*f.f)],1,-1.05*(1-k*.45));for(const[t,b]of[[.745,5.6],[.775,6]])ridge([f.at(t,-b*f.f),f.at(t+.008,0),f.at(t,b*f.f)],.9,-.8*(1-k*.4))
      nail(f.at(.885),[f.u,f.v],5.9*f.f*(1+k*.04),7.6*f.f,k)})
    {const n=T.length-1,u=[T[n][0]-T[n-1][0],T[n][1]-T[n-1][1]],l=Math.hypot(...u),d=[u[0]/l,u[1]/l];nail([T[n][0]-d[0]*1.5-1.6,T[n][1]-d[1]*1.5],d,6.1,8.6,k);bump(T[2][0]+2,T[2][1],10,9,.5,2*soft);bump(T[3][0]+1,T[3][1]-4,8,7,.4,1.5*soft);for(const t of[-2,1.4,4.6])ridge([[T[3][0]-7,T[3][1]-6+t],[T[3][0],T[3][1]-3+t],[T[3][0]+7,T[3][1]-2+t]],.95,-.9*(1-k*.4));ridge([[-24,20],[-40,44],[-55,66]],2.4,1.2*(1-k))}
    bump(24,4,9,9,0,1.8*soft);ridge([[-25,-2],[0,-5],[26,-2]],1,-.7)
    const v=.55+k*1.1,t=.4+k*.5;for(const q of[[[17,-10],[20,12],[13,30],[17,50],[7,66],[4,82]],[[17,50],[25,62],[25,78]],[[13,30],[-2,46],[-15,58],[-17,78]],[[-2,46],[-2,62],[7,66]],[[-22,-8],[-20,14],[-26,34],[-15,58]]])ridge(q,1.5+k*.7,v,t)}
  else{F.forEach((f,i)=>{for(let q=0;q<9;q++){const t=.13+q*.062,b=(hw(1,f.f)-1.5);ridge([f.at(t,-b),f.at(t+.016,0),f.at(t,b)],1.5,-1.5)}ridge([f.at(.72,-8*f.f),f.at(.735,0),f.at(.72,8*f.f)],1.1,-1);pad(f.at(.875),[f.u,f.v],8.2*f.f,10.5*f.f)});const d=[-.24,.97];pad([T[4][0]-.5,T[4][1]-3],d,8.6,11);for(let q=0;q<5;q++){const y=52+q*6.5;ridge([[-71+q*-1.8,y+5],[-59-q*2.2,y+1],[-46-q*2.4,y+4]],1.5,-1.3)}
    // padded back, strap with buckle, seams
    const box=[[-30,84],[-6,94],[18,88],[34,74],[32,48],[2,44],[-29,48],[-30,84]];ridge(box,1.4,-1.5);for(let q=0;q<4;q++)ridge([[-29,56+q*8],[2,53+q*9],[32,54+q*6]],1.1,-.8);ridge([[-34,38],[0,33],[42,37]],1.3,-1.1);ridge([[-31,14],[0,10],[33,13]],1.3,-1.1);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=(i-w*.56)/s,y=(h*.88-j)/s,e=y-19-(x/40)**2*3;if(m.d[j*w+i]&&e>0&&e<10&&x>-36){paint.d[j*w+i]=e<1||e>9?0x2a3148:mod4(i+j)?0x6a7690:0x5a6580}}
    for(const[x0,x1,y0,y1,c]of[[-9,11,17,31,0x20263a],[-7,9,19,29,0xc4ccda],[-4,6,21.5,26.5,0x3a4460]])paint.poly(P([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]),c);line([[-7,28],[9,28]],0xffffff);bump(-3,120,14,10,0,1)}
  function mod4(v){return(v&3)<2}
  function pad(c,d,rx,ry){const pts=n=>spline(P(Array.from({length:12},(_,i)=>{const a=i*.5236,x=Math.cos(a)*rx*n,y=Math.sin(a)*ry*n;return[c[0]+d[1]*x+d[0]*y,c[1]-d[0]*x+d[1]*y]})),3);paint.poly(pts(1.1),0x46546e);paint.poly(pts(1),(x,y)=>((x-y)%4+4)%4<1?0x6c86a4:0x8aa6c0)}
  return{...R.done(w*.56,h*.88),tips:F.map(f=>[f.at(.97)[0]*s,-f.at(.97)[1]*s])}}
// draw a baked relief: light = [x, y] towards the light. rim = color of light from behind (planet, lamp), from rimDir
export function drawRelief(o,z,tones,light,{x=0,y=0,rot=0,sc=1,line=0x1c1220,rim=0,rimDir=[-.75,.66],shine=0,veinTone=0x6a3c86,cut=1e9,warp=null}={}){const C=Math.cos(rot),S=Math.sin(rot),R=Math.hypot(z.w,z.h)*sc,{w,h}=z,M=z.mask.d;for(let Y=Math.max(0,y-R|0);Y<Math.min(o.h,y+R);Y++)for(let X=Math.max(0,x-R|0);X<Math.min(o.w,x+R);X++){let dx=(X-x)/sc,dy=(Y-y)/sc;if(warp)[dx,dy]=warp(dx,dy);const u=Math.round(z.px+dx*C+dy*S),v=Math.round(z.py-dx*S+dy*C);if(u<1||v<1||u>=w-1||v>=h-1||v>cut)continue;const i=v*w+u;if(!M[i])continue
  let c;if(!M[i-1]||!M[i+1]||!M[i-w]||!M[i+w])c=line;else{const nx=z.nx[i]*C-z.ny[i]*S,ny=z.nx[i]*S+z.ny[i]*C,l=.57+(nx*light[0]+ny*light[1])*.2;c=z.paint.d[i];if(c)c=l<.36?mix(c,0x1a1430,.45):l<.5?mix(c,0x1a1430,.18):l>.86?mix(c,0xffffff,.2):c;else{c=ramp(tones,l+(noise(u/26,v/26,3)-.5)*.035,X,Y,.1);if(z.vein[i])c=mix(c,veinTone,z.vein[i]*.55);if(shine&&l>1.02)c=mix(c,0xffffff,shine)}
    if(rim){const e=nx*rimDir[0]+ny*rimDir[1];if(e>1.2&&l<.52)c=mix(c,rim,Math.min(.6,.25+(e-1.2)*.4))}}o.px(X,Y,c)}}
