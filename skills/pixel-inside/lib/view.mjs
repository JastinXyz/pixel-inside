// A buffer whose pixels keep one size on screen while the camera zooms. Shapes are given in units of the drawing and land straight on the screen grid.
// const v = new View(270, 480); v.look([cx, cy, zoom]); v.disc(...); then blit(v, [135, 240, .8]) for 4 px per drawn pixel.
// Camera values are the same as for blit and callouts of kit.mjs. Color functions get drawing units, so texture stays on the object.
// For dither use the `ramp` of this file: it follows the screen grid. In your own pixel loops set dot.x and dot.y first.
import{Buf,lerp,ramp as ramp0}from'./engine.mjs'
export const dot={x:0,y:0},ramp=(r,v,x,y,d)=>ramp0(r,v,dot.x,dot.y,d)
export class View extends Buf{
  constructor(w,h){super(w,h);this.look([w/2,h/2,w/216])}
  look([cx,cy,z]){this.g=z*5*this.w/1080;this.ox=this.w/2-cx*this.g;this.oy=this.h/2-cy*this.g}
  // middle of screen pixel x, y in drawing units
  unit(x,y){return[(x+.5-this.ox)/this.g,(y+.5-this.oy)/this.g]}
  raw(x,y,w,h,c){for(let j=Math.max(0,y);j<Math.min(this.h,y+h);j++)for(let i=Math.max(0,x);i<Math.min(this.w,x+w);i++)this.d[j*this.w+i]=c}
  fn(c){return typeof c==='function'?(x,y)=>{dot.x=x;dot.y=y;return c(...this.unit(x,y))}:c}
  P(p){return p.map(([x,y])=>[x*this.g+this.ox,y*this.g+this.oy])}
  poly(p,c){super.poly(this.P(p),this.fn(c))}
  disc(x,y,r,c,a){super.disc(x*this.g+this.ox,y*this.g+this.oy,r*this.g,c,a)}
  ell(x,y,p,q,c,a){super.ell(x*this.g+this.ox,y*this.g+this.oy,p*this.g,q*this.g,this.fn(c),a)}
  line(x0,y0,x1,y1,c){const w=Math.max(1,Math.round(this.g*.8)),[a,z]=this.P([[x0,y0],[x1,y1]]),n=Math.ceil(Math.max(Math.abs(z[0]-a[0]),Math.abs(z[1]-a[1])))||1;for(let i=0;i<=n;i++)this.raw(Math.round(lerp(a[0],z[0],i/n)-w/2),Math.round(lerp(a[1],z[1],i/n)-w/2),w,w,c)}
  stroke(p,c,closed){for(let i=closed?0:1;i<p.length;i++)this.line(...p[(i||p.length)-1],...p[i],c)}
  rect(x,y,w,h,c){const X=Math.round(x*this.g+this.ox),Y=Math.round(y*this.g+this.oy);this.raw(X,Y,Math.max(1,Math.round((x+w)*this.g+this.ox)-X),Math.max(1,Math.round((y+h)*this.g+this.oy)-Y),c)}
  px(x,y,c){this.rect(x,y,1,1,c)}}
