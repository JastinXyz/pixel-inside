import{Buf,clamp,lerp,ss,mod,mix,hash,noise,ramp,spline,cells}from'../../lib/engine.mjs'
export const IW=300,IH=520,C=150,CY=260,SNAP=6.3,SET=10.5
const b=new Buf(IW,IH),TH=680,OF=80
const bone=new Buf(IW,TH),mar=new Buf(IW,TH),clot=new Buf(IW,IH),cart=new Buf(IW,IH),flesh=new Buf(IW,TH),NO=0xffffffff
const BO=[0xb98a5a,0xdcb580,0xf1d7a4,0xfcecc6,0xfffbe8]
const w0=y=>42+((y-CY)/250)**2*9
const fr=x=>{const u=(x-C+60)/8,i=Math.floor(u);return CY+(x-C)*.3+lerp((hash(i,3)-.5)*26,(hash(i+1,3)-.5)*26,u-i)}
export function bakeIn(){
  cells(mar,0,TH,13,11,[0x8a4416,0xcf8428,0xe8a83e,0xf8cc66],[0xffe9a8,0xd8404c],1.6,5,1.6)
  for(let Y=0;Y<TH;Y++)for(let x=0;x<IW;x++){const y=Y-OF,dx=x-C,a=Math.abs(dx),w=w0(y);let c=NO
    if(a<=w+3){if(a>w+1.5)c=0x4a1a20;else if(a>w-1)c=0xe88a90;else if(a>w-15){const e=(w-a)/15,l=mod(a+Math.sin(y/19)*1.2,4)<1
        c=ramp(BO,.86-(dx>0?.28*e:0)-(dx<0?.1*(1-e):0)-(l?.2:0)+(noise(x/3,y/12)-.5)*.3,x,y,.4);const ox=mod(x+((y/26|0)&1)*6,12)-6,oy=mod(y,26)-13;if(ox*ox*2.2+oy*oy*.35<3.4)c=0x9c6238}
      else if(a>w-17)c=0x8a5a38
      else{const n=Math.abs(noise(x/9,y/11,2)-.5),edge=(w-17-a);c=n<.05+Math.max(0,.09-edge*.009)?ramp(BO,.7+(noise(x/3,y/3)-.5)*.4,x,y):mar.d[Y*IW+x]
        const v=Math.abs(dx-Math.sin(y/24)*5);if(v<5)c=v>4?0x4a0a1c:v>2.6?0xd8404c:0x8f1428}}
    bone.d[Y*IW+x]=c}
  for(let Y=0;Y<TH;Y++)for(let x=0;x<IW;x++){const a=x-C,y=Y+Math.sin(x/12)*4,u=x+Math.sin(Y/46+x/60)*4,k=Math.floor(u/12),f=mod(u,12);let c=f<1.2?0x2e0714:ramp([0x4f0e20,0x6e1729,0x8c2433,0xa63440],.95-Math.abs(f-5)/8,x,Y,.5);if(mod(y+k*3,4)<1&&f>=1.2)c=mix(c,0x2e0714,.32)
    if((f-6)**2/4+(mod(Y+hash(k)*70,70)-35)**2/40<1)c=0x2e0a2a;flesh.px(x,Y,c)}
  const fat=new Buf(IW,TH),skin=new Buf(IW,TH);cells(fat,0,TH,18,20,[0x9c5a3e,0xd99a35,0xf0c14e,0xffe08a],[0xf0c14e,0xf0c14e],0,3,2.2);cells(skin,0,TH,8,9,[0xa83e6a,0xd8688a,0xef90a6,0xf9b2ba],[0x7c1f55,0x551239],1.7,9)
  for(let Y=0;Y<TH;Y++)for(let x=0;x<IW;x++){const a=Math.abs(x-C)+Math.sin(Y/21)*1.6;if(a>136)flesh.px(x,Y,ramp([0x140d12,0x1d141a,0x281b20],noise(x/20,Y/20),x,Y,1));else if(a>132)flesh.px(x,Y,0xf6cfa0);else if(a>110)flesh.d[Y*IW+x]=skin.d[Y*IW+x];else if(a>107)flesh.px(x,Y,0xf6d5b4);else if(a>90)flesh.d[Y*IW+x]=fat.d[Y*IW+x];else if(a>88)flesh.px(x,Y,0xe6cfc4)}
  cells(clot,0,IH,9,8,[0x4a0616,0x8a1428,0xb32234,0xd23a42],[0x7a0c22,0x6a0a1e],2.2,31,1.2)
  cells(cart,0,IH,14,12,[0x6f9fc0,0xa9d3e4,0xcdeaf0,0xeefcfa],[0x4f7fae,0x35608f],2.6,41,1.8)}
const kick=t=>t<SNAP?0:1+Math.exp(-(t-SNAP)*7)*.5*Math.cos((t-SNAP)*26)
export function state(t){const k=kick(t),s=t<SET?1:0,p=ss(SET-.5,SET,t)*(t<SET?.25:0) // a pull, then the click
  return{k,s:s*(1+p),bow:ss(5,SNAP,t)*(t<SNAP?13:0),blood:ss(6.4,8.4,t),clot:ss(8.6,10,t),soft:ss(13.2,16,t),hard:clamp((t-16.4)/4.2),carve:clamp((t-21.4)/4.4),gap:t<SET?0:7}}
const front=h=>lerp(CY+64,CY-64,h),cut=c=>lerp(CY-72,CY+76,c)
export function halfW(y,t,S){const B=(S.blood*30+S.soft*4)*Math.exp(-(((y-CY)/40)**2));return B<2?0:w0(y)+B}
const RB=[0x7a0c22,0xa81a30,0xd0343f,0xf0605a,0xff9a86]
const rbc=(x,y,r,s)=>{b.ell(x,y,r+1,r*s+1,0x3d0616);b.ell(x,y,r,r*s,(X,Y)=>ramp(RB,.62-(X-x)/r*.25-(Y-y)/r*.35,X,Y,.3));if(s>.7)b.ell(x+.5,y+.5,r*.42,r*s*.38,0x9a1428)}
function blob(x,y,r,t,i,rm,o){const pts=[];for(let k=0;k<12;k++){const a=k/12*6.283,q=r*(1+.16*Math.sin(a*3+t*4+i)+.1*Math.sin(a*5-t*3+i*2));pts.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}const p=spline(pts,3);b.poly(p,(X,Y)=>ramp(rm,.7-(X-x)/r*.25-(Y-y)/r*.35,X,Y,.5));b.stroke(p,o,true)}
const DEB=[...Array(18)].map((_,i)=>({a:hash(i,61)*6.28,v:26+hash(i,62)*44,r:2+hash(i,63)*3.4}))
const deb=(d,t)=>{const q=1-Math.exp(-(t-SNAP)*3.2);return[C+Math.cos(d.a)*(14+d.v*q),CY+Math.sin(d.a)*(8+d.v*.62*q)+Math.sin(t+d.a)*1.5]}
export function drawInside(t){const S=state(t),{k,s}=S,sw=1-.07*S.blood*(1-ss(16,24,t)),pulse=Math.sin(t*5)*.6*S.blood
  const U=[-11*k*s,2*k*s,.075*k*s],L=[16*k*s,-15*k*s,-.12*k*s],cu=Math.cos(U[2]),su=Math.sin(U[2]),cl=Math.cos(L[2]),sl=Math.sin(L[2])
  const crack=ss(5.3,SNAP,t)
  for(let y=0;y<IH;y++){const hw=halfW(y,t,S),ff=front(S.hard),cy=cut(S.carve),bow=S.bow*Math.exp(-(((y-CY)/95)**2)),bend=k*s*7*Math.exp(-(((y-CY)/60)**2))
    for(let x=0;x<IW;x++){const dx=x-C,a=Math.abs(dx),i=y*IW+x
      let c=flesh.d[clamp(Math.round(y+OF),0,TH-1)*IW+clamp(Math.round(C+(dx-bow*.8-bend)*(sw+pulse*.004)),0,IW-1)]
      if(a<w0(y)+9&&a>w0(y)-4)c=mix(c,0x2a0612,.55)
      const healed=S.carve>0&&y<cy+Math.sin(x/5)*2
      if(healed){const v=bone.d[(y+OF)*IW+x];if(v!==NO)c=v}
      else{const n=noise(x/8,y/8,5),inC=(a<hw&&Math.abs(y-CY)<62)||(a<w0(y)&&Math.abs(y-CY)<34&&S.blood>0)
        if(inC&&n*.6+Math.hypot(dx/90,(y-CY)/62)*.55<S.blood*1.25){c=S.clot>n?clot.d[i]:ramp([0x4a0616,0x6d0c20,0x8f1428,0xad2234],.5+noise(x/10,y/7-t*2,6)*.5-a/260,x,y,.8)
          if(S.soft>0&&n*.45+(1-a/90)*.55<S.soft*1.02)c=cart.d[i]
          const by=Math.floor(y/6),bx=Math.floor((x+(by&1)*5)/10),fy=ff+(hash(bx,by)-.5)*16+Math.abs(bx*10-C)*.12
          if(S.hard>0&&by*6>fy){const gx=mod(x+(by&1)*5,10),gy=mod(y,6);c=gx<1||gy<1?0xa87848:by*6<fy+7&&S.hard<1?0xffffff:ramp(BO,.82-a/230-gy*.05-hash(bx,by+3)*.22,x,y,.3);if(hash(bx,by+9)>.8&&(gx-5)**2+(gy-3)**2<3)c=0x9c4a40}
          if(a>hw-1.6&&hw)c=S.hard>0&&y>ff?0x6a4028:0x3a0614}
        // two fragments
        for(let q=0;q<2;q++){const T=q?L:U,co=q?cl:cu,si=q?sl:su,py=q?480:40,X=x-C-T[0]-bow,Y=y-py-T[1],lx=co*X+si*Y+C,ly=-si*X+co*Y+py;if(lx<0||lx>=IW)continue;const e=ly-fr(lx),g=S.gap+(S.gap?Math.sin(lx)*1.5:0)
          if(q?e<g:e>=-g)continue;const v=bone.d[clamp(Math.round(ly)+OF,0,TH-1)*IW+(lx|0)];if(v===NO)continue;c=v
          if(k>0&&Math.abs(e)<g+1.8&&S.hard<.5)c=0x5a2a20;else if(k>0&&Math.abs(e)<g+4&&S.hard<.5)c=mix(v,0xffffff,.45)
          if(k===0&&crack>0&&Math.abs(e)<1.3&&(lx-C+46)/92>1-crack)c=0x2a0f1c}}
      b.d[i]=c}}
  // branch cracks and dust before the snap
  if(k===0&&crack>.25)for(let i=0;i<7;i++){const x=C+44-i*13,y=fr(x);if((44+i*13)/92<0||(x-C+46)/92<1-crack)continue;const sgn=i%2?1:-1,l=16*crack;b.line(x+S.bow,y,x+S.bow+4,y+sgn*l*.6,0x2a0f1c);b.line(x+S.bow+4,y+sgn*l*.6,x+S.bow-2,y+sgn*l,0x2a0f1c)}
  // shock wave travelling up the bone
  if(t>4.9&&t<6.3)for(let r=0;r<2;r++){const y=lerp(500,CY,mod((t-4.9)*1.4+r*.5,1));b.ring(C,y,52,9,0xfff2c0,.7)}
  // nerve + artery alongside
  const side=(y)=>halfW(y,t,S)?Math.max(0,halfW(y,t,S)-56)*(1-ss(22.2,25.4,t)):0
  for(let y=0;y<IH;y++){const m=k*s*7*Math.exp(-(((y-CY)/60)**2))+S.bow*.8*Math.exp(-(((y-CY)/95)**2)),xn=C+66+side(y)+Math.sin(y/22)*3+m,xa=C-68-side(y)+Math.sin(y/27)*3+m*.5
    const hot=t>SNAP&&t<10.4&&mod(y/IH+t*1.7,.34)<.1;b.rect(xn-3,y,7,1,0x4a2a10);b.rect(xn-2,y,5,1,hot?0xffffff:0xe9b83c);b.rect(xn-1,y,1,1,hot?0xffffff:0xffe48a)
    b.rect(xa-5,y,11,1,0x3d0616);b.rect(xa-4,y,9,1,0xd8505c);b.rect(xa-2,y,6,1,0x7d1830);b.rect(xa-3,y,1,1,0xff9a9a)}
  for(let i=0;i<24;i++){const y=mod(hash(i,31)*IH-t*60,IH),m=Math.sin(y/27)*3;rbc(C-68-side(y)+m+.5,y,2.6,.8)}
  if(t>SNAP&&t<10.4){const f=Math.floor(t*18);for(let n=0;n<3;n++){let y=CY+(hash(f,n)-.5)*110,x=C+66+side(y);for(let j=0;j<5;j++){const X=x+6+hash(f+j,n+3)*9,Y=y+(hash(f+j,n+7)-.5)*18;b.line(x,y,X,Y,0xfff6a0);b.line(x,y+1,X,Y+1,0xffa52a);x=X;y=Y}}}
  // blood spray, then drifting cells
  if(t>SNAP&&t<12)for(let i=0;i<90;i++){const t0=SNAP+hash(i,41)*2.4,u=t-t0;if(u<0||u>3)continue;const a=hash(i,42)*6.283,v=(26+hash(i,43)*70)*(1-Math.exp(-u*2.6)),x=C+Math.cos(a)*v*.95,y=CY+Math.sin(a)*v*.62+u*u*3;b&&rbc(x,y,3.6+hash(i,44)*1.6,.55+.45*Math.abs(Math.sin(u*4+i)))}
  // shards; cleaners eat them
  if(t>SNAP&&t<16)DEB.forEach((d,i)=>{const gone=12.4+i*.13;if(t>gone)return;const[x,y]=deb(d,t),r=d.r,a=d.a+t*(t<SNAP+1?9:0.3);const p=[0,1,2,3].map(j=>[x+Math.cos(a+j*1.57+.3*j)*r*(1+j%2*.5),y+Math.sin(a+j*1.57)*r]);b.poly(p.map(([X,Y])=>[X+1,Y+1]),0x4a1a20);b.poly(p,j=>BO[4-(i%3)]);})
  // fibrin
  if(S.clot>0&&S.soft<1)for(let i=0;i<34;i++)if(hash(i,51)<S.clot*(1-S.soft)){const x=C+(hash(i,52)-.5)*140,y=CY+(hash(i,53)-.5)*70,a=(hash(i,54)-.5)*1.4;if(Math.abs(x-C)<halfW(y,t,S))b.line(x-Math.cos(a)*15,y-Math.sin(a)*15,x+Math.cos(a)*15,y+Math.sin(a)*15,0xffe9c8,.85)}
  // cleaners
  const cl2=ss(11.4,12.2,t)*(1-ss(15,16,t));if(cl2>0)for(let i=0;i<8;i++){const d=DEB[(i*2+Math.floor(clamp((t-12.2)/.4,0,8)))%18],[tx,ty]=deb(d,Math.max(t,SNAP)),sx=C+(i%2?1:-1)*150,sy=CY+(hash(i,71)-.5)*180,e=ss(0,1,cl2),hx=C+(i%2?1:-1)*(22+hash(i,72)*54),hy=CY+(i-3.5)*15
    const x=lerp(sx,lerp(hx,tx,.35),e)+Math.sin(t*2+i)*4,y=lerp(sy,lerp(hy,ty,.3),e)+Math.cos(t*2.3+i)*4;blob(x,y,10+Math.sin(t*9+i),t,i,[0xb7a6d8,0xd8ccec,0xf2ecfb,0xffffff],0x3a2a5c);b.ell(x-1,y+1,4.4,3.4,0x7a5fb4);b.ell(x-2,y,2,1.4,0xa58ad8);b.disc(x+5,y-3,1.4,0xf1d7a4)}
  // builders with hard hats ride the brick front
  if(t>15.8&&t<21.6){const inn=ss(15.8,16.6,t),off=ss(20.8,21.5,t),y0=front(S.hard);for(let i=0;i<9;i++){const u=(i-4)*17.5,edge=halfW(y0,t,S)||48;const x=C+clamp(u,-edge-4,edge+4)+(i<4.5?-1:1)*((1-inn)*130+off*150),y=y0-7+Math.abs(u)*.12-Math.abs(Math.sin(t*9+i*1.3))*3.5
      b.ball(x,y,6.6,[0x1f7a8a,0x2fa7ae,0x5fd6cc,0xa8f5e2],0x0c2f3c);b.ell(x,y+1.5,2.4,2,0x17596e);b.ell(x,y-3.6,7,4,0x5a3208);for(let Y=-8;Y<-2;Y++)for(let X=-6;X<=6;X++)if(X*X/36+(Y+2.5)**2/30<1)b.px(x+X,y+Y,X<-1&&Y<-4?0xfff0a0:0xffc62e);b.rect(x-8,y-3,16,1,0xe08a1a)
      if(Math.sin(t*9+i*1.3)<-.5)for(let q=0;q<3;q++)b.rect(x+(hash(i+q,Math.floor(t*12))-.5)*16,y+8+hash(q,i)*4,2,2,0xffffff)}}
  // carvers munch the bulge away
  if(t>20.9&&t<26.6){const y0=cut(S.carve),inn=ss(20.9,21.4,t),off=ss(25.9,26.6,t);for(const sd of[-1,1]){const x=C+sd*(58+(1-inn)*110+off*120),y=clamp(y0,CY-66,CY+70)+4,m=Math.abs(Math.sin(t*11));blob(x,y,18,t,sd,[0x5a2a8a,0x7d44b4,0xa56ad6,0xcf9cf0],0x260a40)
      for(let q=0;q<5;q++)b.ball(x+sd*(4+(q%2)*6),y-9+q*4.5,3,[0x2e0f52,0x46206e,0x6a3a9a]);for(let q=-3;q<=3;q++)b.cap(x-sd*13,y+q*4*(.6+m*.5),x-sd*(19+m*3),y+q*4*(.6+m*.5),1.8,1.2,[0xe9c4ff],0x260a40)
      for(let q=0;q<9;q++){const u=mod(t*2.4+hash(q,81),1);b.rect(x-sd*22+sd*u*34*(hash(q,82)),y+(hash(q,83)-.5)*30-u*14+u*u*30,2+(q%2),2,BO[2+q%3])}}
    for(let q=0;q<10;q++){const x=C+(hash(q,84)-.5)*84,y=y0+3-hash(q,Math.floor(t*14))*7;b.rect(x,y,2,2,0xfffbe8)}}
  // shine when done
  if(t>25.6){const q=mod((t-25.6)/1.1,1);if(t<26.8)for(let y=0;y<IH;y++)for(let x=C-44;x<C+44;x++){const d=x*.6+y-lerp(-20,640,q);if(d>0&&d<34)b.bl(x,y,0xffffff,d<26?.42:.2)}
    for(let i=0;i<7;i++){const u=mod(t*1.3+hash(i,91),1),x=C+(hash(i,92)-.5)*100,y=CY+(hash(i,93)-.5)*190,r=Math.sin(u*3.14)*5;b.line(x-r,y,x+r,y,0xffffff);b.line(x,y-r,x,y+r,0xffffff)}}
  return b}
// little x-ray film
const m=new Buf(46,68)
export function film(t){const S=state(t),q=S.k*S.s,ca=t>SET+.3;for(let y=0;y<68;y++)for(let x=0;x<46;x++)m.px(x,y,y%4<1?0x0a1430:0x07102a)
  m.cap(23,-6,23,48,13,8.5,[0x173a70,0x1f4c8a],ca?0xd8e6f0:0x3f86c8);m.cap(23,50,23,58,8,7,[0x173a70,0x1f4c8a])
  const F=[0xb8dcf2,0xf4fcff];for(const s of[-1,1]){const x=23+s*4.5;m.cap(x,-4,x-2.5*q,24-s*2,2.4,1.8,F);m.cap(x+3.5*q,27-s*2-2*q,x*.8+4.6,48,1.8,2.2,F);const g=S.hard*(1-S.carve);if(S.soft>0&&t<26)m.disc(x,25-s*2,1.8+2*g+S.soft*.5*(1-S.carve),mix(0x5f93c0,0xf4fcff,S.hard))
    if(!S.hard&&S.k)m.rect(x-3,25-s*2,6,1,0x07102a)}
  for(let i=0;i<4;i++)m.cap(17+i*4,54,16+i*4.6,64,1.2,1,F);if(S.k&&t<10&&Math.floor(t*4)%2)m.ring(23,25,11,9,0xff5a5a);return m}
