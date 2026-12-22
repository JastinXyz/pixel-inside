// node lib/publish.mjs video.mp4 cover.png [handle]
// Writes video-tiktok.mp4 (cover in the first 2 frames) and video-instagram.mp4 next to the video.
// With a handle, both get a watermark: TikTok + Instagram logos on the TikTok file, only Instagram on the other.
import{spawn,spawnSync}from'node:child_process'
import{mkdtempSync,rmSync}from'node:fs'
import{once}from'node:events'
import{tmpdir}from'node:os'
import{join}from'node:path'
import{Buf,text,textW}from'./engine.mjs'
import{SAFE}from'./kit.mjs'
const[,,video,cover,handle='']=process.argv,name=handle.replace(/^@/,'').toUpperCase()
if(!video||!cover)throw Error('usage: publish.mjs video.mp4 cover.png [handle]')
if(/[^A-Z0-9._]/.test(name))throw Error('handle may only hold letters, digits, dot and underscore')
const ICON={tiktok:['....##...','....###..','....#####','....##.##','.#####...','##..##...','##..##...','##..##...','.####....'],instagram:['.#######.','#.....#.#','#..###..#','#.#...#.#','#.#...#.#','#.#...#.#','#..###..#','#.......#','.#######.']}
const K=4,GAP=12,NONE=0xffffffff,ALPHA=.8
function mark(icons,file){const w=icons.length*(9*K+GAP)+textW(name,K)+2*K,h=11*K,b=new Buf(w,h);b.d.fill(NONE)
  icons.forEach((n,i)=>{const go=(dx,dy,c)=>ICON[n].forEach((r,y)=>[...r].forEach((v,x)=>{if(v==='#')b.rect(K+i*(9*K+GAP)+x*K+dx,K+y*K+dy,K,K,c)}));for(const dx of[-K,0,K])for(const dy of[-K,0,K])go(dx,dy,0x0b0a10);go(0,0,0xffffff)})
  text(b,name,K+icons.length*(9*K+GAP),2*K,K)
  const o=Buffer.alloc(w*h*4);b.d.forEach((c,i)=>{if(c!==NONE)o.set([c>>16&255,c>>8&255,c&255,Math.round(255*ALPHA)],i*4)})
  if(spawnSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',`${w}x${h}`,'-i','-','-frames:v','1',file],{input:o,stdio:['pipe','inherit','inherit']}).status)throw Error('watermark failed')}
const d=mkdtempSync(join(tmpdir(),'px-'))
async function out(app,icons,withCover){const inp=['-i',video],f=[];let v='0:v',n=1
  if(name){const p=join(d,app+'.png');mark(icons,p);inp.push('-i',p);f.push(`[${v}][${n++}:v]overlay=${SAFE.x-K}:${SAFE.y+62}[w]`);v='w'} // under the time tag, clear of labels and app buttons
  if(withCover){inp.push('-i',cover);f.push(`[${v}][${n}:v]overlay=enable='lt(n,2)'[c]`);v='c'}
  const to=video.replace(/\.mp4$/,'')+`-${app}.mp4`,args=f.length?['-filter_complex',f.join(';'),'-map',`[${v}]`,'-map','0:a?','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','copy']:['-c','copy']
  const[c]=await once(spawn('ffmpeg',['-v','error','-y',...inp,...args,'-movflags','+faststart',to],{stdio:'inherit'}),'close');if(c)throw Error(app+' failed');console.log(to)}
try{await Promise.all([out('tiktok',['tiktok','instagram'],true),out('instagram',['instagram'],false)])}finally{rmSync(d,{recursive:true})}
