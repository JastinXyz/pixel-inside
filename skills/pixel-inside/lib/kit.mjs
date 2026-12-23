// Shared plumbing: camera blit, HUD, parallel encoding, chiptune synth. Topic files only describe scenes.
import{spawn,spawnSync}from'node:child_process'
import{writeFileSync,mkdtempSync,rmSync}from'node:fs'
import{once}from'node:events'
import{tmpdir}from'node:os'
import{join}from'node:path'
import{Buf,clamp,lerp,ss,mix,hash,text,textW}from'./engine.mjs'
// tall phones crop up to about 110 px off each side, and app menus cover the top: keep text and insets inside SAFE
export const SAFE={x:120,y:230}
export const W=1080,H=1920,FPS=60,S=new Buf(W,H)
export const keys=(k,t)=>{let i=0;while(i<k.length-2&&t>=k[i+1][0])i++;const a=k[i],b=k[i+1],e=ss(a[0],b[0],t);return a.slice(1).map((v,j)=>lerp(v,b[j+1],e))}
export const shake=(t,a,s=3)=>[(hash(Math.floor(t*60),s)-.5)*a,(hash(Math.floor(t*60),s+1)-.5)*a]
export function blit(src,[cx,cy,z],y0=0,y1=H,rowFx){const k=5*z,m=new Int32Array(W);for(let x=0;x<W;x++)m[x]=clamp(Math.floor(cx+(x-W/2)/k),0,src.w-1)
  for(let y=Math.max(0,y0|0);y<Math.min(H,y1|0);y++){const o=clamp(Math.floor(cy+(y-H/2)/k),0,src.h-1)*src.w,sh=rowFx?rowFx(y):0;for(let x=0;x<W;x++)S.d[y*W+x]=src.d[o+m[clamp(x+sh,0,W-1)]]}}
export const toScreen=(c,x,y)=>[W/2+(x-c[0])*5*c[2],H/2+(y-c[1])*5*c[2]]
export function wipe(q,draw){if(q<=0)return;const h=q*H/2;draw(H/2-h,H/2+h);if(q<1)for(const y of[H/2-h-8,H/2+h])S.rect(0,y,W,10,0x9dffe0)}
export function rewindFx(t){for(let y=0;y<H;y+=10)for(let q=0;q<5;q++)for(let x=0;x<W;x++)S.d[(y+q)*W+x]=mix(S.d[(y+q)*W+x],0x0a0a1c,.32)}
export const glitch=t=>{const f=Math.floor(t*30);return y=>{const b=Math.floor(y/60);return((hash(b,f)-.5)*(hash(b,f+7)>.6?180:16))|0}}
export function burst(cx,cy,q,t,col=0xfff6dc,dark=.5){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=(x/6|0)*6,Y=(y/6|0)*6,a=Math.atan2(Y-cy,X-cx),d=Math.hypot(X-cx,Y-cy),r=hash(Math.floor(a*22),Math.floor(t*20)),i=y*W+x;S.d[i]=r>.7&&d>lerp(660,320,q)+r*160?mix(S.d[i],col,.85):mix(S.d[i],0x120a14,dark*q)}}
export function brackets(cx,cy,r,t){const L=60;if(Math.floor(t*8)%4)for(const a of[-1,1])for(const c of[-1,1]){S.rect(cx+a*r-(a>0?L:0),cy+c*r,L,9,0xd8fff0);S.rect(cx+a*r-(a>0?9:0),cy+c*r-(c>0?L:0),9,L,0xd8fff0)}}
export function timeTag(t,list){for(const[a,b,s]of list)if(t>=a+.06&&t<b){const ic=s.match(/^[<>]+/)[0];text(S,ic,SAFE.x,SAFE.y,5);text(S,s.slice(ic.length+1),SAFE.x+ic.length*30+14,SAFE.y,5)}}
export function callouts(t,cam,list){for(const[a,b,s,x,y,wx,wy]of list)if(t>=a&&t<b-.12){const q=ss(a,a+.25,t),n=Math.min(s.length,Math.floor((t-a-.12)*32)),[sx,sy]=toScreen(cam,wx,wy)
  const ex=lerp(sx,clamp(sx,x+10,x+textW(s,5)-10),q),ey=lerp(sy,sy>y?y+52:y-14,q),L=Math.ceil(Math.hypot(ex-sx,ey-sy)/3)||1
  for(const[k,c]of[[10,0x0b0a10],[4,0xffffff]])for(let i=0;i<=L;i++)S.rect(lerp(sx,ex,i/L)-k/2,lerp(sy,ey,i/L)-k/2,k,k,c)
  S.rect(sx-12,sy-12,24,24,0x0b0a10);S.rect(sx-7,sy-7,14,14,0xffffff);if(n>0)text(S,s.slice(0,n),x,y,5)}}
export function inset(src,q,k=5){if(q<=0)return;const w=src.w*k,h=src.h*k,x0=Math.round(lerp(W+20,W-w-SAFE.x,q)),y0=SAFE.y-10;S.rect(x0-15,y0-15,w+30,h+30,0x0b0a10);S.rect(x0-10,y0-10,w+20,h+20,0xf4ecd8);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(x0+x<W)S.d[(y0+y)*W+x0+x]=src.d[(y/k|0)*src.w+(x/k|0)]}

export function synth(dur){const SR=44100,N=dur*SR,L=new Float32Array(N),R=new Float32Array(N)
  const add=(t,len,fn,pan=0)=>{const s=Math.round(t*SR);for(let i=0;i<len*SR;i++){const v=fn(i/SR,i),k=(s+i)%N;L[k]+=v*(1-Math.max(0,pan));R[k]+=v*(1+Math.min(0,pan))}}
  const hz=m=>440*2**((m-69)/12),sq=(p,d=.5)=>(p%1)<d?1:-1,tri=p=>4*Math.abs((p%1)-.5)-1
  const note=(t,m,len,v,d,pan)=>add(t,len,x=>sq(hz(m)*x*(1+.002*Math.sin(x*34)),d)*v*Math.min(1,x*200)*Math.exp(-x*3/len)*Math.min(1,(len-x)*80),pan)
  const bass=(t,m,len,v)=>add(t,len,x=>tri(hz(m)*x)*v*Math.min(1,x*200)*(1-x/len))
  const sweep=(t,len,f0,f1,v,w=tri)=>{let p=0;add(t,len,x=>{p+=(f0*(f1/f0)**(x/len))/SR;return w(p)*v*Math.min(1,x*300)*(1-x/len)})}
  const nz=(t,len,v,c0,c1,env=x=>1-x)=>{let y=0,z=0;const sd=Math.round(t*999);add(t,len,(x,i)=>{const c=lerp(c0,c1,x/len);y+=c*((hash(i,sd)*2-1)-y);z+=c*(y-z);return z*v*env(x/len)*3})}
  const wav=()=>{const o=Buffer.alloc(44+N*4);o.write('RIFF',0);o.writeUInt32LE(36+N*4,4);o.write('WAVEfmt ',8);o.writeUInt32LE(16,16);o.writeUInt16LE(1,20);o.writeUInt16LE(2,22);o.writeUInt32LE(SR,24);o.writeUInt32LE(SR*4,28);o.writeUInt16LE(4,32);o.writeUInt16LE(16,34);o.write('data',36);o.writeUInt32LE(N*4,40)
    for(let i=0;i<N;i++){o.writeInt16LE(Math.tanh(L[i]*1.3)*25000|0,44+i*4);o.writeInt16LE(Math.tanh(R[i]*1.3)*25000|0,46+i*4)}return o}
  return{add,note,bass,sweep,nz,sq,wav,L,R}}

const enc=(a,o)=>spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','bgr0','-s',`${W}x${H}`,...a,o],{stdio:['pipe','inherit','inherit']})
async function pipe(p,ts,frame){for(const t of ts){frame(t);if(!p.stdin.write(Buffer.from(Buffer.from(S.d.buffer))))await once(p.stdin,'drain')}p.stdin.end();const[c]=await once(p,'close');if(c)throw Error('ffmpeg exit '+c)}
// CLI: still OUT.png t... | check | audio OUT.wav | video OUT.mp4
export async function main(file,{dur,frame,audio}){const[,,mode,out,...rest]=process.argv
  if(mode==='still'){const ts=rest.map(Number),c=Math.min(6,ts.length);await pipe(enc(['-r','1','-i','-','-vf',`scale=${ts.length>2?360:540}:-1:flags=area,tile=${c}x${Math.ceil(ts.length/c)}`,'-frames:v','1'],out),ts,frame)}
  if(mode==='audio')writeFileSync(out,audio())
  if(mode==='check'){ // every half second must draw, and the last frame must run into the first
    const snap=t=>{frame(t);return S.d.slice()},a=snap(0),z=snap(dur-1/FPS);let n=0;for(let i=0;i<a.length;i++)if(a[i]!==z[i])n++
    for(let t=0;t<dur;t+=.5){const f=snap(t),c=f[0];if(f.every(v=>v===c))throw Error('blank frame at '+t)}
    const y=snap(dur-2/FPS);let m=0;for(let i=0;i<y.length;i++)if(y[i]!==z[i])m++
    // a fast scene changes a lot in every frame, so the seam is judged against the step just before it
    const pct=100*n/a.length,usual=100*m/a.length;console.log(`frames ok, loop seam differs in ${pct.toFixed(1)}% of pixels, a normal step in ${usual.toFixed(1)}%`);if(pct>Math.max(35,usual*1.25))throw Error('loop seam jumps: make the last frame continue into frame 0')}
  if(mode==='part'){const[a,b]=rest.map(Number);await pipe(enc(['-r',''+FPS,'-i','-','-c:v','libx264','-preset','veryfast','-crf','19','-threads','2','-pix_fmt','yuv420p'],out),Array.from({length:b-a},(_,i)=>(a+i)/FPS),frame)}
  if(mode==='video'){const N=dur*FPS,n=6,d=mkdtempSync(join(tmpdir(),'px-'))
    try{const codes=await Promise.all(Array.from({length:n},async(_,i)=>(await once(spawn('node',[file,'part',join(d,i+'.mp4'),''+Math.round(i*N/n),''+Math.round((i+1)*N/n)],{stdio:'inherit'}),'close'))[0]))
    if(codes.some(Boolean))throw Error('render part failed');writeFileSync(join(d,'l.txt'),codes.map((_,i)=>`file '${i}.mp4'`).join('\n'));writeFileSync(join(d,'a.wav'),audio())
    const r=spawnSync('ffmpeg',['-v','error','-y','-f','concat','-i',join(d,'l.txt'),'-i',join(d,'a.wav'),'-c:v','copy','-c:a','aac','-b:a','192k','-t',''+dur,'-movflags','+faststart',out],{stdio:'inherit'});if(r.status)throw Error('mux failed')}finally{rmSync(d,{recursive:true,force:true,maxRetries:3})}}}
