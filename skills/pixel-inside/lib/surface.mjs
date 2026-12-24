// Cloth and metal. Folds and shadows step along the color ramp the shape already has, so they follow its light instead of lying on top as lines.
import{clamp,lerp,spline,ramp,noise}from'./engine.mjs'
// move every pixel of `tones` inside the outline by `by` steps
export function shade(o,poly,tones,by){o.poly(poly,(x,y)=>{const c=o.d[y*o.w+x],k=tones.indexOf(c);return k<0?-1:tones[clamp(k+by,0,tones.length-1)]})}
// a fold: thick and dark where the cloth is pinched (first point), fading out, with a lit ridge beside it. w < 0 puts the shadow on the other side
export function fold(o,p,w,tones){const q=spline(p,10,false),m=new Map(),sg=Math.sign(w)||1;w=Math.abs(w);for(let i=1;i<q.length;i++){const dx=q[i][0]-q[i-1][0],dy=q[i][1]-q[i-1][1],l=Math.hypot(dx,dy)||1,f=i/q.length,t=w*(1-f)**.7*Math.min(1,.35+f*5)
    for(let e=0;e<l;e+=.5)for(let j=-t*.8;j<=t;j+=.5){const x=Math.round(q[i-1][0]+dx/l*e-dy/l*j*sg),y=Math.round(q[i-1][1]+dy/l*e+dx/l*j*sg),v=j<0?1:j<t*.45?-2:-1,k=y*o.w+x;if(x>=0&&y>=0&&x<o.w&&y<o.h&&(!m.has(k)||v<m.get(k)))m.set(k,v)}}
  for(const[k,v]of m){const c=tones.indexOf(o.d[k]);if(c>=0)o.d[k]=tones[clamp(c+v,0,tones.length-1)]}}
// a straight beam from a to b with widths wa, wb. bands: [width share, color] from left to right, like the faces of a metal profile
export function beam(o,a,b,wa,wb,bands,line=0x16121c){const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,sum=bands.reduce((s,v)=>s+v[0],0),P=(q,t)=>{const w=lerp(wa,wb,t),c=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];return[c[0]+nx*w*(q-.5),c[1]+ny*w*(q-.5)]},quad=(u,v)=>[P(u,0),P(v,0),P(v,1),P(u,1)];let u=0;for(const[s,c]of bands){o.poly(quad(u/sum,(u+s)/sum),c);u+=s}o.stroke(quad(0,1),line,true)}
// a round pipe or padded grip along a path. ribs > 0 cuts grooves every `ribs` pixels
export function pipe(o,p,r,tones,{ribs=0,line=0x16121c}={}){const q=spline(p,10,false);for(const[x,y]of q)o.disc(x,y,r+1.2,line);let s=0;for(let i=1;i<q.length;i++){const dx=q[i][0]-q[i-1][0],dy=q[i][1]-q[i-1][1],l=Math.hypot(dx,dy)||1;for(let e=0;e<l;e+=.5)for(let j=-r;j<=r;j+=.5){const x=q[i-1][0]+dx/l*e-dy/l*j,y=q[i-1][1]+dy/l*e+dx/l*j,up=(dy/l*j*.4-dx/l*j*.9)/r;o.px(x,y,ramp(tones,.5+up*.46-(up<-.75?-.12:0)-(ribs&&(s+e)%ribs<1.5?.26:0),x|0,y|0,.12))}s+=l}}
