// Skin shapes: union of traced outlines, lit from the top left in hard steps, with one dark contour.
import{Buf,clamp,noise,hash,mix,ramp}from'./engine.mjs'
export const SKIN=[0x7a3328,0xa64f3c,0xcb7354,0xe39a74,0xf2bb94,0xfcd9b6],LINE=0x3a1418
export function bakeFlesh(w,h,polys,tones=SKIN,line=LINE,radii=[3,8,15],grain=.16){const m=new Buf(w,h),out=new Buf(w,h),H=new Float32Array(w*h);for(const p of polys)m.poly(p,1)
  for(const R of radii){let a=Float32Array.from(m.d,v=>v?1:0);for(let k=0;k<2;k++)for(const[sx,sy,n,l]of[[1,w,w,h],[w,1,h,w]]){const o=new Float32Array(w*h);for(let j=0;j<l;j++)for(let i=0,q=0,first=true;i<n;i++){const at=v=>a[j*sy+clamp(v,0,n-1)*sx];if(first){for(let v=-R;v<=R;v++)q+=at(v);first=false}else q+=at(i+R)-at(i-R-1);o[j*sy+i*sx]=q/(2*R+1)}a=o}for(let i=0;i<H.length;i++)H[i]+=a[i]*R}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,at=(X,Y)=>H[clamp(Y,0,h-1)*w+clamp(X,0,w-1)],on=(X,Y)=>X<0||Y<0||X>=w||Y>=h||m.d[Y*w+X]
    if(!m.d[i])continue;if(!(on(x-1,y)&&on(x+1,y)&&on(x,y-1)&&on(x,y+1))){out.d[i]=line;continue}
    out.d[i]=tones[clamp(Math.floor((.6+(at(x+1,y)-at(x-1,y))*.13+(at(x,y+1)-at(x,y-1))*.1+(noise(x/7,y/16)-.5)*grain)*tones.length),0,tones.length-1)]}
  return out}

// Something sharp coming OUT of (or going into) skin that is already drawn in b. Call it before drawing the object.
// up 0..1 skin pushed up, hole = radius of the object at skin level, tear 0..1 split corners, red 0..1 bruise, wet = blood pool radius, k = scale
export function stab(b,x,y,{up=0,hole=0,tear=0,red=0,wet=0,k=1,seed=1}={}){const R=Math.ceil(46*k),w=2*R+1,src=new Int32Array(w*w),X=Math.round(x),Y=Math.round(y),at=(i,j)=>i<0||j<0||i>=b.w||j>=b.h?0:b.d[j*b.w+i]
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++)src[(j+R)*w+i+R]=at(X+i,Y+j)
  const near=(a,c)=>Math.abs(Math.atan2(Math.sin(a-c),Math.cos(a-c))),sp=[0,1,2,3].map(i=>[hash(9,seed)*6.283+i*1.571+(hash(i,seed)-.5)*1.3,[10,2.5,6,3.5][i]*(.8+hash(i,seed+1)*.4),.24+hash(i,seed+6)*.2]),cr=Array.from({length:13},(_,i)=>[i*.483+(hash(i,seed+2)-.5)*.3,9+hash(i,seed+3)*17])
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const r=Math.hypot(i,j)/k,a=Math.atan2(j,i),cs=Math.cos(a),sn=Math.sin(a);if(r>45||X+i<0||Y+j<0||X+i>=b.w||Y+j>=b.h)continue
    let E=hole*(.9+.3*noise(cs*2+9,sn*2+9,seed));if(tear&&hole)for(const[c,l,v]of sp)E=Math.max(E,hole+tear*l*(1-near(a,c)/v));E+=hole?(noise(cs*6+20,sn*6+20,seed+7)-.5)*2.4*tear:0;const d=r-E;let c
    if(d<0){const q=r/E;c=q>.62?ramp([0x5a0a18,0x8c1424,0xc42c3c,0xf07070],.25+(q-.62)*1.2+(noise(a*5,r/2,seed)-.5)*.7,i,j,.3):ramp([0x1c040c,0x34060f,0x5a0a18],q*1.2,i,j,.4)}
    else{const e=hole*Math.exp(-d/11)+up*5*Math.exp(-d/9),f=Math.max(0,r-e)/Math.max(r,.01);c=src[(Math.round(j*f)+R)*w+Math.round(i*f)+R]
      const lit=(-cs*.67-sn*.74)*up*Math.min(1,d/4+(hole?.6:0))*Math.exp(-d/10);c=lit>0?mix(c,0xfff2dc,Math.min(.8,lit*1.1)):mix(c,0x6a2020,Math.min(.75,-lit*1.15))
      if(!hole)c=mix(c,0xffe6d0,.7*up*Math.exp(-((r/4.5)**2)));if(up>.15)for(const[q,l]of cr)if(near(a,q)*r<.75&&r>5&&d<l*up)c=mix(c,0x8a3a34,.55*(1-d/l))
      if(red){const q=red*(Math.exp(-d/13)+(noise(i/5+9,j/5+9,seed)-.5)*.25);if(q>.08)c=mix(c,q>.5?0xb82840:0xe04c50,Math.min(.62,q*.8))}
      if(hole&&d<1.1)c=0xe85860;else if(hole&&d<2.8)c=-cs-sn>.1?0xffe4cc:0xa84a40;else if(hole&&d<3.8&&cs+sn>.2)c=0x5c1c20}
    if(wet){const L=wet*(.35+.65*clamp(.5+sn*.7))*(.55+.9*noise(cs*2.4+5,sn*2.4+5,seed+4))-d;if(L>0&&r>hole*.55)c=L<1.1?0x6a0a18:-cs-sn>.3&&L<2.6?0xff8a88:ramp([0x8c1020,0xb01828,0xd02c38],.5+(noise(i/4,j/4,seed+5)-.5)*.9,i,j,.3)}
    b.d[(Y+j)*b.w+X+i]=c}}
// A thick run of blood: dark edge, wet highlight, heavy drop at the end
export function bloodRun(b,x,y,len,w=3,seed=1){if(len<1)return;const at=k=>x+(noise(k/13,seed,7)-.5)*9*Math.min(1,k/10)+(noise(k/4,seed,8)-.5)*1.6
  for(let k=0;k<len;k++){const h=(w*(1-.35*k/len)+(noise(k/6,seed,9)-.5)*1.2)/2,c=at(k);for(let q=-h-1;q<=h+1;q++)b.px(c+q,y+k,Math.abs(q)>h?0x5c0814:q<-h*.35&&noise(k/5,seed,10)>.36?0xff8080:q>h*.4?0x980f20:0xc81c2c)}
  const c=at(len),r=w*.62+.8;b.disc(c,y+len,r+1,0x5c0814);b.disc(c,y+len,r,0xc81c2c);b.rect(c-r*.45,y+len-r*.4,1,2,0xffc0b8)}
