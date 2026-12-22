// Skin shapes: union of traced outlines, lit from the top left in hard steps, with one dark contour.
import{Buf,clamp,noise}from'./engine.mjs'
export const SKIN=[0x7a3328,0xa64f3c,0xcb7354,0xe39a74,0xf2bb94,0xfcd9b6],LINE=0x3a1418
export function bakeFlesh(w,h,polys,tones=SKIN,line=LINE,radii=[3,8,15],grain=.16){const m=new Buf(w,h),out=new Buf(w,h),H=new Float32Array(w*h);for(const p of polys)m.poly(p,1)
  for(const R of radii){let a=Float32Array.from(m.d,v=>v?1:0);for(let k=0;k<2;k++)for(const[sx,sy,n,l]of[[1,w,w,h],[w,1,h,w]]){const o=new Float32Array(w*h);for(let j=0;j<l;j++)for(let i=0,q=0,first=true;i<n;i++){const at=v=>a[j*sy+clamp(v,0,n-1)*sx];if(first){for(let v=-R;v<=R;v++)q+=at(v);first=false}else q+=at(i+R)-at(i-R-1);o[j*sy+i*sx]=q/(2*R+1)}a=o}for(let i=0;i<H.length;i++)H[i]+=a[i]*R}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,at=(X,Y)=>H[clamp(Y,0,h-1)*w+clamp(X,0,w-1)],on=(X,Y)=>X<0||Y<0||X>=w||Y>=h||m.d[Y*w+X]
    if(!m.d[i])continue;if(!(on(x-1,y)&&on(x+1,y)&&on(x,y-1)&&on(x,y+1))){out.d[i]=line;continue}
    out.d[i]=tones[clamp(Math.floor((.6+(at(x+1,y)-at(x-1,y))*.13+(at(x,y+1)-at(x,y-1))*.1+(noise(x/7,y/16)-.5)*grain)*tones.length),0,tones.length-1)]}
  return out}
