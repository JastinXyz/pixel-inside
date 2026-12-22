// Reference picture -> pixel sprite {w,h,k,pal,px}: background removed, downscaled, reduced to a small palette.
import{spawnSync}from'node:child_process'
export const lum=c=>(c[0]*3+c[1]*6+c[2])/10,sat=c=>Math.max(...c)-Math.min(...c)
export const inside=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r}
// width: sprite width in pixels. bg(x,y,rgb): is this backdrop? Default: close to the top left pixel.
// seeds: [[x,y]] points in enclosed backdrop gaps. keep(x,y,rgb): true or false overrides the mask, undefined leaves it.
export function makeSprite(file,{width,colors=40,bg,seeds=[],keep}){
  const pr=spawnSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',file]),[W,H]=String(pr.stdout).split(',').map(Number)
  if(!W||!H)throw Error('cannot read image '+file)
  const raw=spawnSync('ffmpeg',['-v','error','-i',file,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:W*H*3+1024}).stdout
  if(raw?.length!==W*H*3)throw Error('cannot decode image '+file)
  const K=width/W,w=Math.round(W*K),h=Math.round(H*K),at=(x,y)=>{const i=(y*W+x)*3;return[raw[i],raw[i+1],raw[i+2]]}
  const c0=at(0,0),isBg=bg||((x,y,c)=>Math.hypot(c[0]-c0[0],c[1]-c0[1],c[2]-c0[2])<40),mask=new Uint8Array(W*H).fill(1),q=[...seeds]
  for(let x=0;x<W;x++)q.push([x,0],[x,H-1]);for(let y=0;y<H;y++)q.push([0,y],[W-1,y])
  while(q.length){const[x,y]=q.pop();if(x<0||y<0||x>=W||y>=H||!mask[y*W+x]||!isBg(x,y,at(x,y)))continue;mask[y*W+x]=0;q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}
  if(keep)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=keep(x,y,at(x,y));if(v!==undefined)mask[y*W+x]=v?1:0}
  const px=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){let n=0,m=0;const s=[0,0,0];for(let j=Math.floor(y/K);j<Math.min(H,(y+1)/K);j++)for(let i=Math.floor(x/K);i<Math.min(W,(x+1)/K);i++){n++;if(mask[j*W+i]){m++;at(i,j).forEach((v,o)=>s[o]+=v)}}
    if(!n||m/n<.5){px.push(null);continue}const c=s.map(v=>v/m),L=lum(c);px.push(c.map(v=>Math.max(0,Math.min(255,((L+(v-L)*1.35)-120)*1.18+128))))} // punchier, to match the drawn parts
  const on=px.filter(Boolean);if(!on.length)throw Error('nothing left after removing the background')
  const srt=[...on].sort((a,b)=>lum(a)+sat(a)*2-lum(b)-sat(b)*2);let pal=Array.from({length:colors},(_,i)=>srt[Math.floor((i+.5)/colors*srt.length)])
  const near=c=>{let b=0,e=1e9;pal.forEach((p,i)=>{const d=(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2;if(d<e){e=d;b=i}});return b}
  for(let r=0;r<14;r++){const s=pal.map(()=>[0,0,0,0]);for(const c of on){const o=s[near(c)];o[0]+=c[0];o[1]+=c[1];o[2]+=c[2];o[3]++}pal=s.map((o,i)=>o[3]?[o[0]/o[3],o[1]/o[3],o[2]/o[3]]:pal[i])}
  return{w,h,k:K,pal:pal.map(p=>p.map(Math.round).reduce((a,v)=>a*256+v,0)),px:px.map(c=>c?near(c):-1)}}
// draw onto a Buf with a one pixel outline
export function drawSprite(b,m,x0,y0,out=0x120e1c){const on=(x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h&&m.px[y*m.w+x]>=0
  for(let y=-1;y<=m.h;y++)for(let x=-1;x<=m.w;x++)if(on(x,y))b.px(x0+x,y0+y,m.pal[m.px[y*m.w+x]]);else if(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1))b.px(x0+x,y0+y,out)}
