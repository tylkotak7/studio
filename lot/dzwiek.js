// Dzwieki liczone w kodzie, bez plikow.
let A,master,wind,windF,muted=false;
try{muted=localStorage.getItem('lot-mute')==='1'}catch{}
export const isMuted=()=>muted;
export function mute(v){muted=v;try{localStorage.setItem('lot-mute',v?'1':'0')}catch{}if(master)master.gain.value=v?0:.8}
function buf(sec,fn){const n=A.sampleRate*sec|0,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=fn(i/A.sampleRate,i);return b}
let N,CH,TH;
export function init(){if(A){A.resume();return}
 try{A=new (window.AudioContext||window.webkitAudioContext)()}catch{return}
 master=A.createGain();master.gain.value=muted?0:.8;master.connect(A.destination);
 N=buf(2,()=>Math.random()*2-1);
 const pr=[];for(let i=0;i<120;i++)pr.push([-.24*Math.log(Math.random()+1e-4),2300+Math.random()*5600,18+Math.random()*28,Math.random()]);
 CH=buf(1.9,t=>{let s=0;for(const[a,f,k,g]of pr)if(t>a&&t<a+.3){const u=t-a;s+=(Math.sin(6.283*f*u)+.55*Math.sin(6.283*f*1.53*u))*Math.exp(-u*k)*Math.exp(-a*1.6)*(.5+g)}return s*.1+Math.sin(6.283*150*t)*Math.exp(-t*24)*.5});
 TH=buf(.4,t=>Math.sin(6.283*(95*t+18*(1-Math.exp(-t*30))/3))*Math.exp(-t*15)*.9+(Math.random()*2-1)*Math.exp(-t*42)*.5);
 const s=A.createBufferSource();s.buffer=N;s.loop=true;windF=A.createBiquadFilter();windF.type='bandpass';windF.Q.value=.6;wind=A.createGain();wind.gain.value=.02;s.connect(windF).connect(wind).connect(master);s.start();
 (function bird(){if(!A)return;if(A.state==='running'&&!document.hidden){let t=A.currentTime+.05,f=2700+Math.random()*1700;for(let i=0;i<1+Math.random()*4;i++){tone(f*(.9+Math.random()*.3),t,.09,.018,'sine',1.2);t+=.13}}setTimeout(bird,900+Math.random()*2600)})()}
function play(b,g=1,r=1,p=0){if(!A)return;const s=A.createBufferSource(),v=A.createGain(),q=A.createStereoPanner();s.buffer=b;s.playbackRate.value=r;v.gain.value=g;q.pan.value=p;s.connect(v).connect(q).connect(master);s.start()}
function tone(f,t,d,g,type='sine',bend=1){const o=A.createOscillator(),v=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*bend,t+d);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.008);v.gain.exponentialRampToValueAtTime(1e-4,t+d);o.connect(v).connect(master);o.start(t);o.stop(t+d+.02)}
export function speed(v){if(!A)return;const t=A.currentTime;wind.gain.setTargetAtTime(.015+Math.min(v/14,1.2)**2*.17,t,.08);windF.frequency.setTargetAtTime(320+v*75,t,.1)}
export function whoosh(p=0,g=.7){if(!A)return;const t=A.currentTime,s=A.createBufferSource(),f=A.createBiquadFilter(),v=A.createGain(),q=A.createStereoPanner();s.buffer=N;f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(2100,t+.1);f.frequency.linearRampToValueAtTime(420,t+.3);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.09);v.gain.linearRampToValueAtTime(0,t+.32);q.pan.value=p;s.connect(f).connect(v).connect(q).connect(master);s.start(t,Math.random());s.stop(t+.35)}
export const chains=()=>A&&play(CH,1),thud=(g=1)=>A&&play(TH,g,.9+Math.random()*.2);
export function leaf(k){if(A)tone(660*2**([0,2,4,7,9,12,14,16][k%8]/12),A.currentTime,.28,.07,'triangle')}
export function rustle(){if(A)whoosh(0,1.1)}
export function win(){if(A)[523,659,784,1047].forEach((f,i)=>tone(f,A.currentTime+.35+i*.09,1.1,.1,'triangle'))}
export function boost(){if(!A)return;whoosh(0,1.4);tone(180,A.currentTime,.7,.16,'sawtooth',2.6)}
export function splash(){if(!A)return;tone(140,A.currentTime,.2,.2,"sine",.5);whoosh(0,1);tone(420,A.currentTime,.16,.12,'sine',2.4)}
export function crack(){if(A){play(TH,1,1.5);whoosh(0,.9)}}
export function birds(){if(!A)return;for(let i=0;i<9;i++)tone(900+Math.random()*500,A.currentTime+i*.09,.09,.035,'triangle',.7)}
