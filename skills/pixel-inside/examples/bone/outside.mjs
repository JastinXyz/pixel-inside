import{Buf,clamp,lerp,ss,mix,hash,noise,ramp,spline,text}from'../../lib/engine.mjs'
const OUT=0x2a0f1c,SK=[0x8e4238,0xb8604a,0xd98563,0xeda57c,0xf8c49a,0xffdcb6],XR=[0x0f2a55,0x173a70,0x1f4c8a,0x2c62a6],BN=[0x7fb4dc,0xb8dcf2,0xe6f6ff,0xffffff],CAST=[0xa9b4c0,0xcdd6dc,0xeaf0f0,0xffffff]
export const OW=300,OH=460
const b=new Buf(OW,OH),lay=new Buf(OW,OH),NO=0xffffffff
let bg=null
function bake(){bg=new Buf(OW,OH);for(let y=0;y<OH;y++)for(let x=0;x<OW;x++){let c
  if(y<322){c=ramp([0x3fa9c4,0x63c6cf,0x93dfd4,0xc6f0d6,0xf6efc6],clamp(y/330),x,y,1)}
  else{c=ramp([0x8d8c98,0xa3a2aa,0xb6b4b8,0xc8c6c4],.72-(y-322)/420+(noise(x/18,y/6)-.5)*.35,x,y,.8);if(hash(x,y)>.988)c=0x77768a}
  bg.px(x,y,c)}
  for(const[cx,cy,r]of[[60,70,1.3],[236,110,1],[150,34,.8]])for(const[dx,dy,q]of[[-14,2,8],[0,-3,12],[14,2,9],[5,4,10]])bg.ell(cx+dx*r,cy+dy*r,q*1.3*r,q*.7*r,0xf8fff4)
  for(let i=0;i<15;i++){const x=i*22-8,h=40+hash(i,2)*70,c=[0x4f8fa6,0x5b9cae,0x467f9a][i%3];bg.rect(x,322-h,20,h,c);for(let q=0;q<h/10-1;q++)for(let k=0;k<3;k++)if(hash(i*9+k,q)>.4)bg.rect(x+3+k*6,322-h+5+q*10,3,5,0xd8f2d0)}
  for(let x=0;x<OW;x++){const h=70*ss(170,320,x);for(let y=322-h|0;y<322;y++)bg.px(x,y,y<326-h?0xf2e2b8:ramp([0x5f5a78,0x7a7490,0x938ca4],.8-(y-322+h)/120,x,y,.7))}
  bg.rect(0,320,OW,3,0x5b5a70);for(let k=0;k<4;k++)bg.line(40+k*80,323,-60+k*120,459,0x77768a);bg.line(0,392,OW,392,0x77768a)}
// one continuous limb through [x,y,r] points, shaded across its width only
function limb(b,p,rm,out){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y,r]of p){x0=Math.min(x0,x-r-3);x1=Math.max(x1,x+r+3);y0=Math.min(y0,y-r-3);y1=Math.max(y1,y+r+3)}
  for(let y=Math.max(0,y0|0);y<=Math.min(b.h-1,y1);y++)for(let x=Math.max(0,x0|0);x<=Math.min(b.w-1,x1);x++){let e=1e9,v=0
    for(let i=1;i<p.length;i++){const[ax,ay,ar]=p[i-1],[bx,by,br]=p[i],L=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/L,uy=(by-ay)/L,t=clamp(((x-ax)*ux+(y-ay)*uy)/L),r=lerp(ar,br,t),dx=x-ax-ux*L*t,dy=y-ay-uy*L*t,d=Math.hypot(dx,dy)-r;if(d<e){e=d;v=(dx*(.45+Math.abs(uy)*.55)+dy*.3)/r}}
    if(e<=0)b.px(x,y,ramp(rm,clamp(.6-v*.45),x,y,.4));else if(e<=2&&out>=0)b.px(x,y,out)}}
function board(x,y,a){const c=Math.cos(a),s=Math.sin(a),M=(u,v)=>[x+u*c-v*s,y+u*s+v*c]
  for(const u of[-26,26]){const[wx,wy]=M(u,8);b.ball(wx,wy,6,[0xb87a2a,0xf0b03c,0xffe08a],OUT);b.disc(wx,wy,1.6,OUT)}
  b.cap(...M(-44,-5),...M(-34,0),3.4,3.4,[0x7a2a4a,0xc23a5c,0xf0607a],OUT);b.cap(...M(44,-5),...M(34,0),3.4,3.4,[0x7a2a4a,0xc23a5c,0xf0607a],OUT);b.cap(...M(-34,0),...M(34,0),3.6,3.6,[0x7a2a4a,0xc23a5c,0xf0607a],OUT)}
export const MID=[148,150]
// drop: px above ground; bend 0..1planted; xr x-ray; cast 0 none,1 on,>1 falling apart; curl fist
export function drawOut({drop=0,bend=0,xr=0,cast=0,curl=0,swell=0,bx=null,by=0,ba=0,t=0}){if(!bg)bake();b.d.set(bg.d)
  if(xr)for(let i=0;i<b.d.length;i++)b.d[i]=(i/OW|0)%4<1?0x0a1430:0x07102a
  if(!xr){b.ell(170,346,lerp(66,24,clamp(drop/300)),6,0x5b5a70,.55);if(bx!=null)board(bx,330+by,ba)}
  const o=-drop,rm=xr?XR:SK,out=xr?0x3f86c8:OUT,M=[MID[0]+38*bend,MID[1]+o+4*bend],E=[140,-70+o+14*bend],Wr=[150,288+o]
  const arm=[[E[0],E[1],37],[139+20*bend,70+o+8*bend,35],[M[0],M[1],30+swell*4],[M[0]-26*bend,M[1]+20*bend,28+swell*4],[lerp(149,M[0],.2),lerp(M[1],Wr[1],.6),22+swell],[Wr[0],Wr[1],16.5]]
  // back of a left-side-lit hand: thumb, index, middle, ring, pinky. Each finger: knuckle, middle joint, tip, radius
  const wig=(i,[p,q,e,w])=>{const k=curl*Math.sin(t*10+i*.8)*5;return[[p[0],p[1]+o],[q[0],q[1]+o+k*.3],[e[0]+k*.2,e[1]+o+k],w]}
  const F=[[[130,322],[125,344],[121,363],7.3],[[144,326],[143,350],[142,371],7.6],[[158,325],[161,348],[164,367],7.2],[[170,319],[177,336],[183,351],6.2]].map((f,i)=>wig(i+1,f))
  const th=wig(0,[[135,300],[112,314],[98,331],8.2])
  const palm=spline([[134,284],[131,298],[124,312],[122,325],[130,331],[144,335],[158,334],[171,328],[177,318],[173,303],[166,284]].map(([x,y])=>[x,y+o]),5)
  const web=[[133,293+o],[112,313+o],[115,323+o],[126,324+o]]
  limb(b,[...arm.slice(0,-1),[Wr[0],Wr[1],16.5]],rm,out);b.stroke(web,out,true,2);for(const d of[1,2])b.stroke(palm.map(([x,y])=>[x+(x<150?-d:d),y]),out,true,2)
  if(bend>.05){limb(b,[[M[0]+12*bend,M[1]-10,12],[M[0]+20*bend,M[1]+2,15]],rm,out)}
  for(const f of[th,...F]){limb(b,[[...f[0],f===th?9.5:f[3]],[...f[1],f[3]],[...f[2],f[3]*.84]],rm,out)
    if(!xr){const dx=f[2][0]-f[1][0],dy=f[2][1]-f[1][1],n=Math.hypot(dx,dy),ux=dx/n,uy=dy/n,at=(u,v)=>[f[2][0]+ux*u-uy*v,f[2][1]+uy*u+ux*v]
      b.poly([at(-4,-3.2),at(-4,3.2),at(2,3.4),at(4.6,1.8),at(4.6,-1.8),at(2,-3.4)],0xb8604a);b.poly([at(-3,-2.4),at(-3,2.4),at(2,2.6),at(4,1.4),at(4,-1.4),at(2,-2.6)],0xffd3c4)
      for(const u of[-1.5,1.5]){const[x,y]=f[1];b.line(x-uy*3+ux*u,y+ux*3+uy*u,x+uy*3+ux*u,y-ux*3+uy*u,0xc87052)}}}
  limb(b,arm,rm,-1)
  const pf=(x,y)=>ramp(rm,clamp(.62-(x-150)/27*.36-Math.max(0,y-o-322)*.012),x,y,.4);b.poly(web,pf);b.poly(palm,pf)
  if(!xr){for(const[x,y]of[[131,322],[144,326],[158,325],[170,319]]){b.ell(x-1,y+o-2,4,2.6,0xffdcb6,.55);b.line(x-3,y+o+3,x+3,y+o+3,0xc87052)}
    for(const[x,y,u]of[[144,316,148],[157,315,152],[167,310,156]])b.line(x,y+o,u,296+o,0xb8604a,.35)}
  const H=[0,th,...F]
  if(!xr){ // creases, redness, sleeve
    if(swell>0)for(let y=M[1]-46|0;y<M[1]+46;y++)for(let x=M[0]-44|0;x<M[0]+44;x++){const d=Math.hypot((x-M[0])/40,(y-M[1])/42),i=y*OW+x;if(d<1&&y>=0&&b.d[i]!==OUT&&SK.includes(b.d[i])&&hash(x>>1,y>>1)*.5+(1-d)>.5)b.bl(x,y,d+hash(x>>1,y>>1,1)*.35<.62?0x8a3a78:0xe0403f,(.25+.3*(1-d))*swell)}
    if(bend>.3){b.stroke(spline([[M[0]-31,M[1]-5],[M[0]-21,M[1]+2],[M[0]-11,M[1]-2]],5,false),0x8e4238,false,2);b.stroke(spline([[M[0]-31,M[1]+7],[M[0]-22,M[1]+9]],4,false),0x8e4238)}
    limb(b,[[140,-90+o,46],[139+16*bend,34+o,45]],[0x15434a,0x1d5d62,0x2b7a7b,0x3d9893],0x0c2329);limb(b,[[102+16*bend,40+o,7],[177+16*bend,40+o,7]],[0x15434a,0x2b7a7b,0x3d9893],0x0c2329)
  }else{ // skeleton
    const j=bend>.02,g=j?7:0
    for(const s of[-1,1]){const w=11*s;b.cap(E[0]+w,E[1],M[0]+w*.9-(j?7:0),M[1]-g+s*5,8,6.4,BN);b.cap(M[0]+w*.9-(j?24*bend:0),M[1]+g*2.2+s*5,Wr[0]+w*.7,Wr[1]-6,6.2,7,BN)
      if(j)for(let k=0;k<7;k++)b.poly([[0,0],[5,2],[2,6]].map(([x,y])=>[M[0]+w+(hash(k,s+5)-.5)*46+x,M[1]+(hash(k,s+7)-.5)*34+y]),0xffffff)}
    for(let i=0;i<4;i++)b.ball(Wr[0]-5+(i%2)*10,Wr[1]+5+(i>>1)*9,5,BN);for(const f of H.slice(1)){b.cap(150+(f[0][0]-150)*.45,300+o,f[0][0],f[0][1]-2,2.4,2.6,BN);b.cap(f[0][0],f[0][1]+2,f[1][0]-1,f[1][1]-1,2.8,2.2,BN);b.cap(f[1][0]+1,f[1][1]+2,...f[2],2.2,1.6,BN)}
  }
  if(cast>0){const q=Math.max(0,cast-1),L=lay;L.d.fill(NO);limb(L,[[141,66+o,43],[147,170+o,36],[150,280+o,25],[151,312+o,25]],CAST,OUT)
    for(let k=0;k<11;k++){const y=78+k*22+o;for(let x=90;x<205;x++){const Y=y+Math.sin((x-90)/115*3.14)*7|0;if(Y>=0&&CAST.includes(L.d[Y*OW+x]))L.px(x,Y,0xa9b4c0)}}
    text(L,'UNRENDERED',118,199+o,1,0x7a8794,0xeaf0f0);text(L,'.LAB',136,208+o,1,0x7a8794,0xeaf0f0);text(L,'OUCH',118,130+o,2,0xe0403f,0xeaf0f0);for(const[x,y]of[[0,0],[2,0],[-1,1],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[1,3]])L.rect(136+x*3,176+y*3+o,3,3,0xf0607a);text(L,'XD',134,222+o,2,0x2f7fd0,0xeaf0f0)
    const zz=y=>147+(Math.abs((y%22)-11)-5)*1.3
    if(cast>1.001)for(let y=0;y<OH;y++)for(let k=-1;k<1;k++)if(y>20+o&&y<342+o)L.px(zz(y)+k,y,q<.12?0xfff2a0:OUT)
    const v=Math.max(0,q-.12);for(let y=0;y<OH;y++)for(let x=0;x<OW;x++){const c=L.d[y*OW+x];if(c===NO)continue;const s=x<zz(y)?-1:1;b.px(x+s*(v*150+v*(y-180)*.35*s*0),y+v*v*620-v*70+s*(x-147)*v*.5,c)}}
  return b}
