// node lib/sprite.test.mjs
import assert from'node:assert'
import{spawnSync}from'node:child_process'
import{mkdtempSync,rmSync}from'node:fs'
import{tmpdir}from'node:os'
import{join}from'node:path'
import{Buf}from'./engine.mjs'
import{makeSprite,drawSprite}from'./sprite.mjs'
const d=mkdtempSync(join(tmpdir(),'px-')),f=join(d,'a.png')
try{
  // red frame on grey with a grey gap enclosed in it
  spawnSync('ffmpeg',['-v','error','-f','lavfi','-i','color=0xc8c8cc:s=200x100,format=rgb24,drawbox=50:20:100:60:0xd02020:fill,drawbox=80:40:40:20:0xc8c8cc:fill','-frames:v','1',f])
  const at=(m,x,y)=>m.px[y*m.w+x],a=makeSprite(f,{width:40,colors:4}),b=makeSprite(f,{width:40,colors:4,seeds:[[100,50]]}),c=makeSprite(f,{width:40,colors:4,keep:x=>x<100?false:undefined})
  assert.deepEqual([a.w,a.h],[40,20]);assert(at(a,0,0)<0&&at(a,12,6)>=0)
  assert(at(a,20,10)>=0&&at(b,20,10)<0,'seeds clear enclosed gaps');assert(at(c,12,6)<0&&at(c,27,6)>=0,'keep overrides the mask')
  const s=new Buf(60,40);drawSprite(s,a,5,5,0x123456);assert.equal(s.d[(5+10)*60+5+9],0x123456)
  assert.throws(()=>makeSprite(join(d,'none.png'),{width:10}))
  console.log('sprite ok')
}finally{rmSync(d,{recursive:true})}
