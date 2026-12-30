// Nagrania z biblioteki ElevenLabs (paczka "Disc Golf") z folderu audio/.
let A,master,muted=false,szum=null,stanM=null;
try{muted=localStorage.getItem('lot-mute')==='1'}catch{}
export const isMuted=()=>muted;
export function mute(v){muted=v;try{localStorage.setItem('lot-mute',v?'1':'0')}catch{}if(master)master.gain.setTargetAtTime(v?0:.9,A.currentTime,.03)}
// nazwa: [pliki, glosnosc]
const S={snap:[['wyrzut_snap_1','wyrzut_snap_2','wyrzut_snap_3','wyrzut_snap_4','wyrzut_snap_5','wyrzut_snap_6'],.60],lot:[['lot_1','lot_3'],.5],lancuchy:[['kosz_trafienie_1','kosz_trafienie_2','kosz_trafienie_4'],1.05],lekko:[['kosz_trafienie_3'],.9],obrecz:[['obrecz_3','obrecz_4'],.62],tacka:[['tacka_1','tacka_2','tacka_3','tacka_4','tacka_5'],.55],dzwon:[['dzwon_1'],.28],pien:[['drzewo_pien_1','drzewo_pien_2','drzewo_pien_3','drzewo_pien_4'],.95],liscie:[['drzewo_liscie_1','drzewo_liscie_2','drzewo_liscie_3'],.62],trawa:[['ladowanie_trawa_1','ladowanie_trawa_2','ladowanie_trawa_3','ladowanie_trawa_4'],.55],woda:[['woda_plusk_1','woda_plusk_2','woda_plusk_3'],.7],brawa:[['brawa_3','brawa_4'],.40],dzingiel:[['dzingiel_wygrana_1'],.42],klik:[['klik_menu_1'],.35],ptaki:[['ptaki_1','ptaki_2'],.62],sarna:[['sarna_1'],.75],sowa:[['sowa_1'],.34],powt:[['powtorka_1'],.5]};
// limit jednoczesnych glosow na efekt; najstarszy glos ustepuje nowemu
const LIMIT={snap:2,lot:2,lancuchy:2,lekko:2,obrecz:2,tacka:2,dzwon:2,pien:3,liscie:2,trawa:2,woda:2,brawa:2,dzingiel:1,klik:2,ptaki:3,sarna:1,sowa:1,powt:1},glosy={};
const surowe={},B={},ost={};
const pobierz=f=>surowe[f]||=fetch(`audio/${f}.mp3`).then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()}).catch(()=>null);
// najpierw krotkie efekty, potem dlugie petle
export async function wczytaj(){const kr=Object.values(S).flatMap(a=>a[0]);await Promise.all(kr.map(pobierz));pobierz('las');pobierz('melodia_menu')}
async function dekoduj(f){const a=await pobierz(f);if(!a||B[f])return;try{B[f]=await A.decodeAudioData(a.slice(0))}catch{}}
// petla bez przerwy: koniec nagrania przenika sie z poczatkiem
function bezSzwu(b,sek){const sr=b.sampleRate,tr=Math.round(.05*sr),n=b.length-2*tr,x=Math.round(sek*sr),o=A.createBuffer(b.numberOfChannels,n-x,sr);for(let k=0;k<b.numberOfChannels;k++){const s=b.getChannelData(k),d=o.getChannelData(k);for(let i=0;i<n-x;i++)d[i]=s[tr+i];for(let i=0;i<x;i++){const u=i/x*Math.PI/2;d[i]=s[tr+i]*Math.sin(u)+s[tr+n-x+i]*Math.cos(u)}}return o}
const petle={};
async function petla(n,f,sek){await dekoduj(f);if(!B[f])return;const s=A.createBufferSource(),g=A.createGain();s.buffer=bezSzwu(B[f],sek);s.loop=true;g.gain.value=0;s.connect(g).connect(master);s.start();petle[n]=g;stanM=null}
let ruszyl=false;
export function init(){if(ruszyl){if(A?.state==='suspended'&&!document.hidden)A.resume();return}ruszyl=true;
 try{A=new (window.AudioContext||window.webkitAudioContext)()}catch{return}
 master=A.createGain();master.gain.value=muted?0:.9;const lim=A.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=5;lim.attack.value=.003;lim.release.value=.18;master.connect(lim).connect(A.destination);A.resume();
 Object.values(S).flatMap(a=>a[0]).forEach(dekoduj);petla('las','las',1);petla('muzyka','melodia_menu',1.5);
 document.addEventListener('visibilitychange',()=>{document.hidden?A.suspend():A.resume()})}
function graj(n,g=1,{r=1,p=0,po=0,plik=null}={}){if(!A||A.state!=='running')return null;const[l,v]=S[n];let k=l.filter(f=>B[f]&&(!plik||f===plik));if(!k.length)return null;if(k.length>1)k=k.filter(f=>f!==ost[n]);const f=k[Math.random()*k.length|0];ost[n]=f;
 const s=A.createBufferSource(),q=A.createGain();s.buffer=B[f];s.playbackRate.value=r*(.965+Math.random()*.07);q.gain.value=g*v;let w=s.connect(q);if(A.createStereoPanner){const t=A.createStereoPanner();t.pan.value=p;w=w.connect(t)}w.connect(master);s.start(A.currentTime+po);
 const G=glosy[n]||=[],o={s,q};G.push(o);s.onended=()=>{const i=G.indexOf(o);if(i>=0)G.splice(i,1)};
 while(G.length>(LIMIT[n]||3)){const x=G.shift(),t=A.currentTime;x.q.gain.setTargetAtTime(0,t,.012);x.s.stop(t+.06)}
 return o}
export function wyrzut(moc){graj('snap',.45+.6*moc);graj('lot',.5+.7*moc,{po:.05})}
// szum lecacego dysku: nakladajace sie fragmenty nagrania lotu, glosniejsze i wyzsze przy wiekszej predkosci
let nast=0;
export function speed(v){if(!A||A.state!=='running')return;if(v<3){nast=0;return}const t=A.currentTime;if(!nast)nast=t+.45;if(t<nast)return;const b=B.lot_1||B.lot_3;if(!b){nast=t+.3;return}const s=A.createBufferSource(),g=A.createGain(),k=Math.min(1.2,v/17);s.buffer=Math.random()<.5&&B.lot_3?B.lot_3:b;s.playbackRate.value=.62+.38*k;const d=s.buffer.duration/s.playbackRate.value,G=.42*k*k+.05;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(G,t+d*.45);g.gain.linearRampToValueAtTime(0,t+d*.98);s.connect(g).connect(master);s.start(t);nast=t+d*.42}
export const thud=(g=1,p=0)=>graj('pien',Math.min(1,.25+.8*g),{p});
export const rustle=()=>graj('liscie',1);
export const szelest=()=>graj('liscie',.4);
export const trawa=(g=1)=>graj('trawa',Math.min(1,g));
export const splash=(g=1)=>graj('woda',g);
export const chains=()=>graj('lancuchy',1);
export const lekko=()=>graj('lekko',.8);
export const obrecz=()=>{graj('obrecz',1);graj('dzwon',1,{po:.04})};
// dysk spada na dno kosza, gra wola to ok. 0,45 s po chains()
export const tacka=(g=1)=>graj('tacka',Math.min(1.2,g));
// kazdy stopien kombo gra wyzej
export const kombo=n=>graj('dzwon',.22+.05*n,{r:.80+.14*n});
// noc: trzask ognia i swierszcze skladane z szumu i tonow, bez nagran
let nocG=null,nocO=0;
function petlaZ(sek,f){const sr=A.sampleRate,b=A.createBuffer(1,sek*sr|0,sr);f(b.getChannelData(0),sr);const s=A.createBufferSource();s.buffer=b;s.loop=true;return s}
export function noc(on){if(on===nocO&&(!on||nocG))return;if(on&&(!A||A.state!=='running'))return;nocO=on;if(on&&!nocG){nocG=A.createGain();nocG.gain.value=0;nocG.connect(master);
  const o=petlaZ(7.3,(d,sr)=>{let v=0;for(let i=0;i<d.length;i++){v=v*.985+(Math.random()*2-1)*.05;d[i]=v*.55*(1+.4*Math.sin(i/sr*2*Math.PI*3/7.3))}for(let k=0;k<95;k++){let p=Math.random()*d.length|0;const g=.12+.75*Math.random()**4,l=sr*(.002+.010*Math.random())|0;for(let j=0;j<l;j++)d[(p+j)%d.length]+=(Math.random()*2-1)*g*Math.exp(-j/l*5)}});const g1=A.createGain();g1.gain.value=.34;o.connect(g1).connect(nocG);o.start();
  const c=petlaZ(6.1,(d,sr)=>{for(const[f,p,r]of[[4300,0,.62],[4720,.27,.83]])for(let t0=p;t0<5.7;t0+=r)for(let k=0;k<3;k++){const a=(t0+k*.045)*sr|0,l=.026*sr|0;for(let j=0;j<l;j++)d[a+j]+=Math.sin(j/sr*f*6.2832)*Math.sin(j/l*Math.PI)**2*.16}});const g2=A.createGain();g2.gain.value=.16;c.connect(g2).connect(nocG);c.start()}
 if(nocG){nocG.gain.setTargetAtTime(on?1:0,A.currentTime,.6)}petle.las?.gain.setTargetAtTime(on?.10:stanM?.startsWith?.('1')?.35:.95,A.currentTime,.8)}
export const klik=()=>graj('klik',1);
// brawa za par, dzingiel za birdie i lepiej
export function win(d){if(d<=0)graj('brawa',d<0?1:.7,{po:.55});if(d<0)graj('dzingiel',1,{po:1.9})}
// as: gra wola ZAMIAST win(). Drugi brzek lancuchow, obie grupy braw naraz, dzingiel wczesniej i glosniej
export function as(){graj('lancuchy',.5,{po:.95});graj('brawa',1.25,{po:.6,plik:'brawa_3'});graj('brawa',1.15,{po:.85,plik:'brawa_4'});graj('dzingiel',1.3,{po:1.5})}
export function menu(m,muz=1){const k=m+'/'+muz;if(!A||k===stanM)return;stanM=k;const t=A.currentTime;petle.muzyka?.gain.setTargetAtTime(m&&muz?.24:0,t,m?1.4:.35);petle.las?.gain.setTargetAtTime(m?.35:.95,t,.8)}
export const info=()=>({stan:A?.state,efekty:Object.keys(B).length,petle:Object.keys(petle),glosy:Object.fromEntries(Object.entries(glosy).map(([k,v])=>[k,v.length]))});

// zwierzeta: g = glosnosc z odleglosci, p = strona (-1 lewa, 1 prawa)
export const ptaki=(g,p)=>graj('ptaki',g,{p});
export const sarna=(g,p)=>graj('sarna',g,{p});
export const sowa=(g,p)=>graj('sowa',g,{p});
export const przejscie=()=>graj('powt',1);
export const brzek=()=>graj('lancuchy',.7);
export const trzask=m=>graj('snap',.4+.4*m);
