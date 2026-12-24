// node lib/hand.test.mjs: every pose is one solid shape inside its buffer, and swelling makes it bigger
import assert from'node:assert'
import{bakeHand}from'./hand.mjs'
const area=q=>{const{w,h,mask:{d}}=bakeHand(1.5,q),seen=new Uint8Array(w*h),st=[d.indexOf(1)];let n=0;seen[st[0]]=1
  while(st.length){const i=st.pop();n++;for(const j of[i-1,i+1,i-w,i+w])if(d[j]&&!seen[j]){seen[j]=1;st.push(j)}}
  assert.equal(n,d.reduce((a,v)=>a+(v?1:0),0),'loose parts '+JSON.stringify(q))
  for(let x=0;x<w;x++)assert(!d[x]&&!d[(h-1)*w+x],'cut off '+JSON.stringify(q));for(let y=0;y<h;y++)assert(!d[y*w]&&!d[y*w+w-1],'cut off '+JSON.stringify(q));return n}
for(const curl of[0,.5,1]){const a=[0,.5,1].map(swell=>area({swell,curl}));assert(a[0]<a[1]&&a[1]<a[2],'swelling must grow')}
area({glove:true});console.log('hand ok')
