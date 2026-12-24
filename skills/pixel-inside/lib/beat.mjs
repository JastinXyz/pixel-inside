// Music and effects on separate buses at 120 bpm (beat .5 s, bar 2 s): soft highs, music that stays audible, effects that can play as drums.
import{synth}from'./kit.mjs'
import{clamp,lerp,hash}from'./engine.mjs'
const SR=44100,TAU=Math.PI*2,hz=m=>440*2**((m-69)/12)
export const CH=[[40,43,47],[36,40,43],[43,47,50],[38,42,45]],MEL=[76,0,79,0,78,76,0,71,74,0,76,79,0,81,79,0]
export const chord=t=>CH[Math.floor(t/2+1e-6)%4]
// nearest sixteenth
export const grid=(t,g=.125)=>Math.round(t/g)*g
// fx: level of all effects, duck: how far an effect turns the music down (0 = not at all)
export function studio(dur,{fx=1,duck=.3}={}){const D=synth(dur),P=synth(dur),F=synth(dur),kicks=[],N=dur*SR
  const pluck=(t,m,len,v,pan=0,b=D)=>b.add(t,len,x=>{const w=TAU*hz(m)*x;return(Math.sin(w)+.5*Math.sin(2*w)*Math.exp(-x*9)+.33*Math.sin(3*w)*Math.exp(-x*14)+.2*Math.sin(5*w)*Math.exp(-x*22))*v*Math.min(1,x*250)*Math.exp(-x*3.2/len)*Math.min(1,(len-x)*60)},pan)
  const lead=(t,m,len,v,pan=0)=>D.add(t,len,x=>{const w=TAU*hz(m)*x*(1+.0015*Math.sin(x*34));return(Math.sin(w)+.33*Math.sin(3*w)+.14*Math.sin(5*w))*v*Math.min(1,x*120)*Math.exp(-x*2/len)*Math.min(1,(len-x)*50)},pan)
  // overtones keep the bass audible on a phone speaker
  const bass=(t,m,len,v)=>P.add(t,len,x=>{const w=TAU*hz(m)*x;return Math.tanh((Math.sin(w)+.6*Math.sin(2*w)+.45*Math.sin(3*w)+.3*Math.sin(4*w))*1.3)*v*Math.min(1,x*150)*Math.exp(-x*1.6/len)*Math.min(1,(len-x)*60)})
  const pad=(t,ms,len,v)=>ms.forEach((m,i)=>P.add(t,len,x=>{let s=0;for(let h=1;h<5;h++)s+=(Math.sin(TAU*hz(m)*1.003*h*x)+Math.sin(TAU*hz(m)*.997*h*x))/h/h;return s*v*Math.min(1,x*6)*Math.min(1,(len-x)*6)},(i-1)*.5))
  const kick=(t,v=.8)=>{kicks.push(t%dur);D.sweep(t,.2,165,44,v);D.nz(t,.012,.35*v,.5,.3)},clap=(t,v=.3)=>{for(const d of[0,.012,.026])D.nz(t+d,d>.02?.13:.012,v,.36,.24,x=>(1-x)**2);D.sweep(t,.08,230,150,v*.6)}
  const hat=(t,v=.06,l=.04)=>{let y=0,z=0;const s=Math.round(t*997);D.add(t,l,(x,i)=>{const n=hash(i,s)*2-1;y+=.55*(n-y);z+=.5*(n-y-z);return z*v*6.5*(1-x/l)**2},s%2?.25:-.25)}
  const riser=(a,b,v=.25)=>{D.nz(a,b-a,v,.02,.3,x=>x*x);for(let t=a;t<b-.01;t+=t<(a+b)/2?.25:.125)clap(t,v*.7*lerp(.3,1,(t-a)/(b-a)))}
  // parts: k four on the floor, h half time, c clap, t off hats, s sixteenth shaker, b eighth bass, B long bass, a arp, A sparse arp, p pad, l melody
  const groove=(list,mel=MEL)=>list.forEach(([a,b,p,g=1])=>{const has=c=>p.includes(c);for(let s=Math.ceil(a*8-1e-6);s<b*8-1e-6;s++){const t=s/8,c=chord(t),q=s%16
    if(has('k')&&s%4===0||has('h')&&(q===0||q===6||q===8&&p.includes('s')))kick(t,.78*g);if(has('c')&&s%8===4)clap(t,.32*g);if(has('t')&&s%4===2)hat(t,.075*g,.07);if(has('s'))hat(t,(s%4===2?.05:s%2?.022:.034)*g)
    if(has('b')&&s%2===0)bass(t,c[0]-(c[0]>41?12:0)+(q===14?7:q===6?12:0),.22,.3*g);if(has('B')&&q===0||has('B')&&s===Math.ceil(a*8-1e-6))bass(t,c[0]-(c[0]>41?12:0),Math.min(1.9,b-t),.26*g)
    if(has('a'))pluck(t,c[s%3]+24+12*(Math.floor(s/3)%2),.2,(s%4?.075:.11)*g,(s%4-1.5)*.3);if(has('A')&&s%4===0)pluck(t,c[(s/4)%3]+24,.6,.13*g,(s%8-2)*.12)
    if(has('p')&&(q===0||s===Math.ceil(a*8-1e-6)))pad(t,c.map(m=>m+12),Math.min(b,(Math.floor(t/2+1e-6)+1)*2)-t,.034*g);const m=mel[(s/2)%16];if(has('l')&&s%2===0&&m)lead(t,m,.26,.13*g,.1)}})
  const{add,sweep,nz}=F
  const thud=(t,v=1)=>{sweep(t,.22,130,40,1.1*v);nz(t,.05,.45*v,.2,.08)}
  // the one loudest hit: stays on the music bus, so nothing turns it down; keep the music out for a quarter second after it
  const boom=(t,v=1)=>{let p=0;D.add(t,.75,x=>{p+=(38+130*Math.exp(-x*16))/SR;return Math.tanh((Math.sin(TAU*p)+.4*Math.sin(2*TAU*p)+.25*Math.sin(3*TAU*p))*1.6)*1.1*v*Math.min(1,x*400)*Math.exp(-x*4.5)*Math.min(1,(.75-x)*20)});D.nz(t,.3,.75*v,.4,.05,x=>(1-x)**2);D.sweep(t,.09,600,120,.5*v)}
  const crack=(t,v=1)=>{nz(t,.035,1.15*v,.45,.25);nz(t+.05,.03,.65*v,.4,.22);sweep(t,.13,360,75,.8*v);sweep(t,.045,820,330,.22*v)}
  const crunch=(t,v=1)=>{nz(t,.02,.6*v,.4,.3);nz(t+.022,.1,1.05*v,.32,.1);sweep(t,.11,260,62,.85*v)}
  const squish=(t,l,v)=>{nz(t,l,v,.2,.06,x=>Math.sin(x*Math.PI)**.5*(.6+.4*Math.sin(x*l*70)));sweep(t,l,230,90,.25*v)}
  const splash=(t,v=1)=>{nz(t,.7,.9*v,.3,.04,x=>(1-x)**1.6);sweep(t,.28,230,65,.55*v);for(let i=0;i<8;i++)sweep(t+.12+hash(i,4)*.5,.06,380+hash(i,5)*420,900,.06*v)}
  const lub=(t,v=1)=>{sweep(t,.17,92,42,1.1*v);sweep(t+.25,.14,116,55,.75*v)},whoosh=(t,l=.6,v=.5)=>nz(t,l,v,.03,.22,x=>Math.sin(x*Math.PI)),tick=(t,f=620,v=.13)=>{sweep(t,.05,f,f*1.6,v);nz(t,.02,v*1.4,.35,.3)}
  const rewind=(a,b)=>{sweep(a,b-a,160,640,.2);nz(a,b-a,.3,.12,.3,x=>.6+.4*Math.sign(Math.sin(x*70)))}
  const env=(L,R,rel)=>{const e=new Float32Array(N);let y=0;for(let i=-SR/2;i<N;i++){const k=(i+N)%N,a=Math.max(Math.abs(L[k]),Math.abs(R[k]));y=a>y?y+(a-y)*.006:y*rel;if(i>=0)e[i]=y}return e}
  // second order filter that starts settled, so the loop has no click
  const lp=(X,f)=>{const w=TAU*f/SR,c=Math.cos(w),al=Math.sin(w)*.7071,a=1+al;let x1=0,x2=0,y1=0,y2=0;const o=new Float32Array(N);for(let i=-SR/2;i<N;i++){const x=X[(i+N)%N],y=((1-c)/2*(x+2*x1+x2)+2*c*y1-(1-al)*y2)/a;x2=x1;x1=x;y2=y1;y1=y;if(i>=0)o[i]=y}return o}
  const wav=()=>{const fl=lp(F.L,5000),fr=lp(F.R,5000),fe=env(fl,fr,.9997),G=new Float32Array(N).fill(1),A=[0,1].map(()=>new Float32Array(N)),Q=new Float32Array(N).fill(1),rows=[]
    for(const k of kicks)for(let i=0;i<.24*SR;i++){const j=(Math.round(k*SR)+i)%N;Q[j]=Math.min(Q[j],lerp(.35,1,i/(.24*SR)))}
    for(let i=0;i<N;i++){const s=.82/(1+Math.max(0,fe[i]-.32)*1.5),d=1-duck*Math.min(1,fe[i]/.7);const m=[(D.L[i]+P.L[i]*Q[i])*d,(D.R[i]+P.R[i]*Q[i])*d],f=[fl[i]*s*fx,fr[i]*s*fx];A[0][i]=m[0]+f[0];A[1][i]=m[1]+f[1];const r=Math.floor(i/SR);rows[r]??=[0,0];rows[r][0]+=m[0]**2;rows[r][1]+=f[0]**2}
    // you cannot hear it, so `audio` prints how loud music and effects are in every second
    if(process.argv[2]==='audio')console.log(rows.map((r,i)=>`${i}s music ${(10*Math.log10(r[0]/SR+1e-9)).toFixed(0)} fx ${(10*Math.log10(r[1]/SR+1e-9)).toFixed(0)}`).join('\n'))
    let e=0;for(let i=0;i<N;i++)e+=A[0][i]**2+A[1][i]**2;const gain=.17/Math.sqrt(e/N/2),B=64,nb=Math.ceil(N/B),pk=new Float32Array(nb).fill(1)
    for(let i=0;i<N;i++)pk[i/B|0]=Math.min(pk[i/B|0],.8/Math.max(.8,Math.abs(A[0][i]*gain),Math.abs(A[1][i]*gain)))
    const mn=pk.map((_,i)=>{let m=1;for(let k=-6;k<=6;k++)m=Math.min(m,pk[(i+k+nb)%nb]);return m}),sm=mn.map((_,i)=>{let s=0;for(let k=-5;k<=5;k++)s+=mn[(i+k+nb)%nb];return s/11})
    const o=D.wav();for(let i=0;i<N;i++){const g=gain*lerp(sm[i/B|0],sm[((i/B|0)+1)%nb],i%B/B);for(const c of[0,1])o.writeInt16LE(clamp(A[c][i]*g,-.84,.84)*32767|0,44+i*4+c*2)}return o}
  return{add,sweep,nz,pluck,lead,bass,pad,kick,clap,hat,riser,groove,thud,boom,crack,crunch,squish,splash,lub,whoosh,tick,rewind,wav}}
