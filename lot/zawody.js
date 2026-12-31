// Zawody: piec turniejow, rywale prowadzeni przez gre, karta wynikow i klasyfikacja sezonu
export const RYW=['Wiktor Sosna','Ola Jarzębina','Kuba Wiatr','Maja Leszczyna','Igor Kamień','Hania Brzoza','Leon Wrzos','Nina Potok','Bartek Dąbek','Zosia Mgiełka','Filip Grab'];
const OFF=[.16,.05,.20,-.02,-.12,.10,-.18,.13,-.06,.02,-.10];
export const TUR=[{n:'Puchar Polany',o:'Otwarcie sezonu, spokojna stawka',r:1,s:.12},{n:'Leśna Liga',o:'Rywale rzucają już pewniej',r:1,s:.34},{n:'Memoriał nad Jeziorem',o:'Dwie rundy, liczy się równa gra',r:2,s:.48},{n:'Złote Liście Open',o:'Dwie rundy z mocną czołówką',r:2,s:.66},{n:'Finał sezonu',o:'Trzy rundy z najlepszymi',r:3,s:.84}];
const PKT=[100,85,75,67,60,54,48,43,38,34,30,27];
export const wzgl=d=>d>0?`+${d}`:d<0?`−${-d}`:'E';
export function stworz({par,asy,nazwy,uklad}){ // par i asy w kolejnosci grania
 const ILE=par.length,PAR=par.reduce((a,b)=>a+b),pusty=()=>({b:{},w:{}});let z=pusty();
 const num=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
 try{const a=JSON.parse(localStorage.getItem('lot-zawody')||'null');if(a&&typeof a==='object'){if(a.ile!==ILE||a.uklad!==uklad)a.b={};for(let t=0;t<5;t++){const b=a.b?.[t];if(b&&num(b.sd,1,2147483646)&&Array.isArray(b.n)&&b.n.length<TUR[t].r*ILE&&b.n.every(q=>num(q,1,99)))z.b[t]={t,sd:b.sd,n:b.n};const w=a.w?.[t];if(w&&num(w.m,1,12)&&num(w.d,-99,999)&&Array.isArray(w.p)&&w.p.length===12&&w.p.every(q=>num(q,1,12)))z.w[t]={m:w.m,d:w.d,p:w.p}}}}catch{}
 const zapisz=()=>{try{localStorage.setItem('lot-zawody',JSON.stringify({...z,ile:ILE,uklad}))}catch{}};
 const los=sd=>()=>(sd=(sd*16807)%2147483647)/2147483647;
 // wyniki rywala: birdie, par, bogey losowane z jego formy; zawsze te same dla danego startu
 function rywal(b,i){const T=TUR[b.t],r=los((b.sd+i*7919)%2147483646+1);for(let k=0;k<4;k++)r();const f=Math.min(1,Math.max(0,T.s+OFF[i]+(r()-.5)*.24)),n=[];for(let k=0;k<T.r*ILE;k++){const u=r(),p=par[k%ILE],as=asy[k%ILE]?.012+.03*f:0,bd=.09+.36*f,pb=.06*(1-f),bg=.30-.22*f;n.push(u<as?1:u<as+bd?p-1:u>1-pb?p+2:u>1-pb-bg?p+1:p)}return n}
 const suma=(n,ile)=>{let d=0;for(let k=0;k<ile;k++)d+=n[k]-par[k%ILE];return d};
 function tabela(b,ile=b.n.length){const L=[{i:-1,n:'Ty',w:b.n}];RYW.forEach((n,i)=>L.push({i,n,w:rywal(b,i)}));for(const x of L){x.d=suma(x.w,ile);x.o=ile?x.w[ile-1]-par[(ile-1)%ILE]:0}for(const x of L)x.m=1+L.filter(y=>y.d<x.d).length;return L.sort((a,c)=>a.d-c.d||(a.i<0?-1:c.i<0?1:a.i-c.i))}
 // karta jak na zawodach: kolko = ponizej par, kwadrat = powyzej
 const znak=(n,p)=>{if(!n)return'<i class="w0"></i>';const d=n-p;return`<i class="${d<=-2?'w2 w':d<0?'w1 w':d===0?'':d===1?'g1 w':'g2 w'}">${n}</i>`};
 function karta(n,rund){let h=`<table class="kwd"><tr><th>Dołek</th>${par.map((_,i)=>`<th>${i+1}</th>`).join('')}<th>Suma</th></tr><tr class="pr"><td>Par</td>${par.map(p=>`<td>${p}</td>`).join('')}<td>${PAR}</td></tr>`;
  for(let r=0;r<rund;r++){const w=n.slice(r*ILE,(r+1)*ILE),s=w.reduce((a,b)=>a+b,0);h+=`<tr><td>${rund>1?`Runda ${r+1}`:'Ty'}</td>${par.map((p,i)=>`<td>${znak(w[i],p)}</td>`).join('')}<td class="sm">${w.length?s:''}</td></tr>`}return h+'</table>'}
 const lista=()=>TUR.map((T,t)=>{const w=z.w[t],ot=t===0||!!z.w[t-1],b=z.b[t];return`<button data-t="${t}" ${ot?'':'disabled'} class="${w?.m<=3?'pod':''}"><span class="mc">${w?`${w.m}.`:ot?t+1:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-label="Zablokowane"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>'}</span><span><b>${T.n}</b><small>${b?`W trakcie: rozegrano ${b.n.length} z ${T.r*ILE} dołków`:w?`Wynik ${wzgl(w.d)}, ${PKT[w.m-1]} pkt`:ot?T.o:`Najpierw rozegraj ${TUR[t-1].n}`}</small></span><em>${T.r===1?'1 runda':T.r+' rundy'}</em></button>`}).join('');
 function sezon(){const S=['Ty',...RYW].map((n,i)=>({n,i,p:0}));for(const t in z.w)z.w[t].p.forEach((m,i)=>S[i].p+=PKT[m-1]);for(const x of S)x.m=1+S.filter(y=>y.p>x.p).length;return S.sort((a,b)=>b.p-a.p||a.i-b.i)}
 return{ILE,par,PAR,lista,karta,tabela,trwa:t=>!!z.b[t],sezon,wzgl,get rozegrane(){return Object.keys(z.w).length},
  start(t){if(!z.b[t]){z.b[t]={t,sd:1+Math.floor(Math.random()*2147483000),n:[]};zapisz()}return z.b[t]},
  dopisz(b,n){b.n.push(n);const T=TUR[b.t],kon=b.n.length>=T.r*ILE;if(kon){const L=tabela(b),ja=L.find(x=>x.i<0),p=Array(12);for(const x of L)p[x.i+1]=x.m;const st=z.w[b.t];if(!st||ja.m<=st.m)z.w[b.t]={m:ja.m,d:ja.d,p};delete z.b[b.t]}zapisz();return{b,kon}},
  nowy(){z=pusty();zapisz()},pkt:m=>PKT[m-1],
  wiersze(b){const L=tabela(b),pop=b.n.length>1?Object.fromEntries(tabela(b,b.n.length-1).map(x=>[x.i,x.m])):{};return L.map(x=>{const r=(pop[x.i]||x.m)-x.m;return`<tr class="${x.i<0?'ja':''}"><td>${x.m}</td><td>${x.n}</td><td class="ru ${r>0?'up':r<0?'dn':''}">${r?(r>0?'▲':'▼')+Math.abs(r):''}</td><td>${wzgl(x.o)}</td><td><b>${wzgl(x.d)}</b></td></tr>`}).join('')}}}
