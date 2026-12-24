// node leg.test.mjs: any pose keeps its bone lengths and leaves no holes behind the knee
import assert from'node:assert'
import{Buf}from'./engine.mjs'
import{drawLeg,THIGH,SHIN}from'./leg.mjs'
const s=430,N=600
for(let i=0;i<40;i++){const a=i*.157,d=130+i%10*24,h=[300,300],k=[300+Math.cos(a)*d,300+Math.sin(a)*d],o=new Buf(N,N),L=drawLeg(o,h,k,s,{sock:null})
  assert(Math.abs(Math.hypot(L.k[0]-h[0],L.k[1]-h[1])-THIGH*s)<1&&Math.abs(Math.hypot(L.k[0]-k[0],L.k[1]-k[1])-SHIN*s)<1,'bone length '+i)
  const q=[0],seen=new Uint8Array(N*N);seen[0]=1;while(q.length){const p=q.pop(),x=p%N;for(const[n,ok]of[[p-1,x>0],[p+1,x<N-1],[p-N,p>=N],[p+N,p<N*N-N]])if(ok&&!seen[n]&&!o.d[n]){seen[n]=1;q.push(n)}}
  let hole=0;for(let p=0;p<N*N;p++)if(!o.d[p]&&!seen[p])hole++;assert(hole<12,`hole of ${hole} px in pose ${i}`)}
console.log('leg ok')
