// Tiny pixel-art rasterizer: no antialiasing, no dependencies. Colors are 0xRRGGBB.
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v
export const lerp=(a,b,t)=>a+(b-a)*t
export const ss=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
export const mod=(a,n)=>((a%n)+n)%n
export const hash=(a,b=0)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
export const mix=(a,b,t)=>{if(t<=0)return a;if(t>=1)return b
  const r=(a>>16)+((b>>16)-(a>>16))*t,g=(a>>8&255)+((b>>8&255)-(a>>8&255))*t,l=(a&255)+((b&255)-(a&255))*t
  return r<<16|g<<8|l}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5)
export const dither=(x,y)=>BAYER[(y&3)*4+(x&3)]
export const ramp=(r,v,x,y,d=.8)=>r[clamp(Math.floor(v*r.length+dither(x,y)*d),0,r.length-1)]
export const noise=(x,y,s=0)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(0,1,x-i),v=ss(0,1,y-j)
  return lerp(lerp(hash(i+s*91,j),hash(i+1+s*91,j),u),lerp(hash(i+s*91,j+1),hash(i+1+s*91,j+1),u),v)}

export class Buf{
  constructor(w,h){this.w=w;this.h=h;this.d=new Uint32Array(w*h)}
  px(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<this.w&&y<this.h)this.d[y*this.w+x]=c}
  bl(x,y,c,a){x|=0;y|=0;if(x>=0&&y>=0&&x<this.w&&y<this.h){const i=y*this.w+x;this.d[i]=mix(this.d[i],c,a)}}
  rect(x,y,w,h,c){for(let j=y|0;j<y+h;j++)for(let i=x|0;i<x+w;i++)this.px(i,j,c)}
  // c: color or (x,y)=>color|-1
  poly(p,c){const f=typeof c==='function';let y0=1e9,y1=-1e9;for(const q of p){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
    y0=Math.max(0,Math.floor(y0));y1=Math.min(this.h-1,Math.ceil(y1))
    for(let y=y0;y<=y1;y++){const xs=[],s=y+.5
      for(let i=0,j=p.length-1;i<p.length;j=i++){const[ax,ay]=p[i],[bx,by]=p[j];if((ay>s)!==(by>s))xs.push(ax+(s-ay)/(by-ay)*(bx-ax))}
      xs.sort((a,b)=>a-b)
      for(let k=0;k+1<xs.length;k+=2)for(let x=Math.max(0,Math.round(xs[k]));x<Math.min(this.w,Math.round(xs[k+1]));x++){
        if(f){const v=c(x,y);if(v>=0)this.d[y*this.w+x]=v}else this.d[y*this.w+x]=c}}}
  line(x0,y0,x1,y1,c,a=1){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)this.bl(Math.round(lerp(x0,x1,i/n)),Math.round(lerp(y0,y1,i/n)),c,a)}
  stroke(p,c,closed=false,w=1){for(let i=closed?0:1;i<p.length;i++){const a=p[(i||p.length)-1],b=p[i];for(let k=0;k<w;k++)this.line(a[0],a[1]+k,b[0],b[1]+k,c)}}
  disc(x,y,r,c,a=1){for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++)if((i-x)**2+(j-y)**2<=r*r)this.bl(i,j,c,a)}
  ell(x,y,rx,ry,c,a=1){const f=typeof c==='function';for(let j=Math.floor(y-ry);j<=y+ry;j++)for(let i=Math.floor(x-rx);i<=x+rx;i++)if(((i-x)/rx)**2+((j-y)/ry)**2<=1)this.bl(i,j,f?c(i,j):c,a)}
  ring(x,y,rx,ry,c,a=1){const n=Math.ceil((rx+ry)*3.2);for(let i=0;i<n;i++){const t=i/n*6.283;this.bl(Math.round(x+Math.cos(t)*rx),Math.round(y+Math.sin(t)*ry),c,a)}}
  ball(x,y,r,rm,out=-1){if(out>=0)this.disc(x,y,r+1,out);for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++){const u=(i-x)/r,v=(j-y)/r;if(u*u+v*v<=1)this.px(i,j,ramp(rm,clamp(.55-u*.35-v*.45),i,j,.3))}}
  cap(x0,y0,x1,y1,r0,r1,rm,out=-1){const L=Math.hypot(x1-x0,y1-y0)||1,ux=(x1-x0)/L,uy=(y1-y0)/L,m=Math.max(r0,r1)+2
    for(let y=Math.floor(Math.min(y0,y1)-m);y<=Math.max(y0,y1)+m;y++)for(let x=Math.floor(Math.min(x0,x1)-m);x<=Math.max(x0,x1)+m;x++){
      const t=clamp(((x-x0)*ux+(y-y0)*uy)/L),r=lerp(r0,r1,t),dx=x-x0-ux*L*t,dy=y-y0-uy*L*t,d=Math.hypot(dx,dy)
      if(d<=r)this.px(x,y,ramp(rm,clamp(.55-(dx*.35+dy*.5)/r),x,y,.4));else if(out>=0&&d<=r+1.1)this.px(x,y,out)}}
  spr(s,x,y,pal,a=1){x=Math.round(x-s[0].length/2);y=Math.round(y-s.length/2);for(let j=0;j<s.length;j++)for(let i=0;i<s[j].length;i++){const c=pal[s[j][i]];if(c!==undefined)this.bl(x+i,y+j,c,a)}}
}
export function spline(p,n=6,closed=true){const o=[],L=p.length,g=i=>closed?p[mod(i,L)]:p[clamp(i,0,L-1)]
  for(let i=0;i<(closed?L:L-1);i++){const[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];for(let k=0;k<n;k++){const t=k/n,q=m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t);o.push([q(0),q(1)])}}
  if(!closed)o.push(p[L-1]);return o}
// Voronoi tissue, periodic in x. rm: [border,dark,mid,light], nuc: [edge,core]
export function cells(b,y0,y1,sx,sy,rm,nuc,nr,seed,edge=1.3){const P=b.w,n=Math.round(P/sx);sx=P/n
  for(let y=y0;y<y1;y++)for(let x=0;x<P;x++){const gi=Math.floor(x/sx),gj=Math.floor(y/sy);let d1=1e9,d2=1e9,ox=0,oy=0,id=0
    for(let j=gj-1;j<=gj+1;j++)for(let i=gi-1;i<=gi+1;i++){const m=mod(i,n),X=(i+.5+(j&1)*.5-.25+(hash(m+seed,j)-.5)*.6)*sx,Y=(j+.5+(hash(m,j+seed)-.5)*.6)*sy
      const d=Math.hypot(x-X,(y-Y)*sx/sy);if(d<d1){d2=d1;d1=d;ox=x-X;oy=y-Y;id=hash(m*3+seed,j)}else if(d<d2)d2=d}
    let c;if(d2-d1<edge)c=rm[0];else if(d1<nr)c=nuc[d1<nr*.6?1:0];else c=rm[clamp(1+Math.floor((.5-ox/sx*.8-oy/sy*.8)*(rm.length-1)*.8+id*.7),1,rm.length-1)]
    b.d[y*P+x]=c}}

const F={_:'0000000000001f',A:'0e11111f111111',B:'1e11111e11111e',C:'0e11101010110e',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0e11101713110f',H:'1111111f111111',I:'0e04040404040e',J:'0702020202120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1f02040201110e',4:'02060a121f0202',5:'1f101e0101110e',6:'0608101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01020c','-':'0000001f000000','!':'04040404040004','?':'0e110102040004','+':'0004041f040400',',':'00000000000408','.':'00000000000004','(':'02040808080402',')':'08040202020408','=':'00001f001f0000','>':'181c1e1f1e1c18','<':'03070f1f0f0703'}
export const textW=(s,k)=>s.length*6*k-k
export function text(b,s,x,y,k,c=0xffffff,o=0x0b0a10){const go=(dx,dy,col)=>{for(let n=0;n<s.length;n++){const g=F[s[n]];if(g)for(let j=0;j<7;j++){const r=parseInt(g.substr(j*2,2),16);for(let i=0;i<5;i++)if(r>>(4-i)&1)b.rect(x+(n*6+i)*k+dx,y+j*k+dy,k,k,col)}}}
  for(const[dx,dy]of[[-k,0],[k,0],[0,-k],[0,k],[k,k],[-k,k],[k,-k],[-k,-k]])go(dx,dy,o);go(0,0,c)}
