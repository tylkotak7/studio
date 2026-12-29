import * as T from './three/three.module.min.js';
import * as S from './shadery.js';
import * as Z from './dzwiek.js';
const $=i=>document.getElementById(i),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,NAZWY=['Polana','Strumień','Złota jesień'],PAR=[3,4,4];
// dyski: predkosc, opor, predkosc potrzebna do niesienia, sterownosc, skret koncowy, wyglad
const DYSKI=[{n:'Driver',v0:6,v1:21.5,op:.0062,no:11.6,st:.62,fd:1.75,k:[1.30,.095,.008],s:[1.16,.86]},{n:'Midrange',v0:4.5,v1:17.6,op:.0088,no:9.6,st:1.0,fd:.8,k:[.02,.42,.62],s:[1.14,1.08]},{n:'Putter',v0:3.4,v1:9.6,op:.0125,no:8.4,st:1.3,fd:.25,k:[.85,.62,.02],s:[1.12,1.38]}];let dy=0;const DY=()=>DYSKI[dy];
let L=150,tor=[2.1,21,0,9],ter=[0,30,-999,0];
// ten sam teren co w Blenderze i w shaderach (y = odleglosc w przod)
const cx=y=>(tor[0]*Math.sin(y/tor[1])+tor[2]*Math.sin(y/tor[3]))*clamp(y/25,0,1),g0=(x,y)=>.22*Math.sin(x*.31+y*.17)+.12*Math.sin(y*.43-x*.5)+.05*clamp(Math.abs(x-cx(y))-3,0,22)+ter[0]*Math.sin(y/ter[1]),gz=(x,y)=>g0(x,y)-ter[3]*Math.exp(-(((y-ter[2]+.35*Math.sin(x*.7))/1.75)**4));
const sun=new T.Vector3(-.17,.36,-.80).normalize();
// --- zapis postepu
let zap={r:[0,0,0],g:[0,0,0],n:[0,0,0]};try{const a=JSON.parse(localStorage.getItem('lot-postep')||'null');if(a&&a.g)zap={r:a.r||[0,0,0],g:a.g,n:a.n||[0,0,0]}}catch{}
const zapisz=()=>{try{localStorage.setItem('lot-postep',JSON.stringify(zap))}catch{}};
// --- wczytywanie
const ile={};let suma=5.6e6;const post=()=>{$('tt').textContent=`Wczytuję las… ${Math.min(99,Object.values(ile).reduce((a,b)=>a+b,0)/suma*100|0)}%`};
async function get(url){const r=await fetch(url);if(!r.ok)throw Error(url);const rd=r.body.getReader(),c=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;c.push(value);n+=value.length;ile[url]=n;post()}return new Blob(c)}
const js=u=>get(u).then(b=>b.text()).then(t=>JSON.parse(t)[0]);
async function tex(u,o={}){const b=await get(u),im=await createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});const t=new T.Texture(im);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;if(o.rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=o.an||1;t.needsUpdate=true;return t}
const bin=(s,C)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer)};
function geo(d){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(bin(d.pos,Float32Array),3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(bin(d.nrm,Int8Array),4),3,0,true));g.setAttribute('uv',new T.BufferAttribute(bin(d.uv,Float32Array),2));g.setIndex(new T.BufferAttribute(bin(d.idx,Uint32Array),1));return g}
let R,scene,camera,U,W,G={},m={},rt,b1,b2,b3,bs,bv,quad,qcam,pp={},disc,discMat,hand,B,chains,links=[],kropki,lawn=[],motes,swiat,wahadla=[],trail,tp,bits,bitS=[],ptaki,ptS=[],motyle,moS=[],woda,ready=false,pr=1,gfx=1,nr=0,cache={},ped={value:0};
const st={mode:'load',wind:0};
const mat=(s,u={},o={})=>new T.ShaderMaterial({vertexShader:s.vert,fragmentShader:s.frag,uniforms:{...U,...u},...o});
const add=(g,mt,o)=>{const x=new T.Mesh(g,mt);x.frustumCulled=false;(o||scene).add(x);return x};
const q=new T.Quaternion(),up=new T.Vector3(0,1,0),M=new T.Matrix4();
const ODC=35;const many=(g,mt,wsz,f,o)=>{const k={};for(const a of wsz)(k[Math.floor(-a[2]/ODC)]||=[]).push(a);for(const i in k){const x=many1(g,mt,k[i],f,o);x.userData.od=+i*ODC}};
const many1=(g,mt,list,f,o)=>{const x=new T.InstancedMesh(g,mt,Math.max(1,list.length));list.forEach((a,i)=>{q.setFromAxisAngle(up,a[4]);M.compose(new T.Vector3(a[0],a[1]+(f||0),a[2]),q,new T.Vector3(a[3],a[3],a[3]));x.setMatrixAt(i,M)});x.count=list.length;x.frustumCulled=false;o.add(x);return x};
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const seeds=(g,n)=>{const s=new Float32Array(n*4);for(let i=0;i<n*4;i++)s[i]=rnd();g.setAttribute('seed',new T.InstancedBufferAttribute(s,4));g.instanceCount=n};
function patch(g,s,n,sz,u={},o={}){seeds(g,n);const x=add(g,mat(s,{patchS:{value:new T.Vector2(...sz)},ped,...u},{side:T.DoubleSide,...o}));x.userData.n=n;lawn.push(x);return x}
async function start(){
 R=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});R.autoClear=false;document.body.prepend(R.domElement);
 const an=Math.min(8,R.capabilities.getMaxAnisotropy());karty();
 const[mo,le,li1,ba,so,ms]=await Promise.all([js('modele.json'),tex('liscie.webp',{an:4}),tex('lisc.webp'),tex('kora.jpg',{rep:1,an}),tex('sciolka.jpg',{rep:1,an}),tex('mech.jpg',{rep:1,an})]);
 const v4=()=>({value:new T.Vector4()});U={tPano:{value:null},tLight:{value:null},cam:{value:new T.Vector3()},sun:{value:sun},kolSun:{value:new T.Vector3(1,.76,.42)},disc:{value:new T.Vector3()},time:{value:0},ln:{value:184},jes:{value:0},wiatr:{value:0},tor:v4(),ter:v4()};
 scene=new T.Scene();camera=new T.PerspectiveCamera(60,1,.04,260);
 const dv={side:T.DoubleSide,alphaToCoverage:true};m={bark:mat(S.bark,{tBark:{value:ba},tint:{value:new T.Vector3(1,1,1)}}),lina:mat(S.bark,{tBark:{value:ba},tint:{value:new T.Vector3(2.2,1.9,1.3)}}),kam:mat(S.bark,{tBark:{value:so},tint:{value:new T.Vector3(1.5,1.7,1.7)}}),card:mat(S.card,{tLeaf:{value:le},shade:{value:1},siz:{value:2048}},dv),low:mat(S.card,{tLeaf:{value:le},shade:{value:.8},siz:{value:2048}},dv),lis:mat(S.card,{tLeaf:{value:li1},shade:{value:1.25},siz:{value:256}},dv)};
 for(const k of['krzak','paproc','kloda','liny','kamien'])G[k]=geo(mo[k]);G.drz=mo.drzewa.map(d=>({b:geo(d.bliskie),lb:geo(d.lb),d:geo(d.dalekie),ld:geo(d.ld)}));
 li1.wrapS=T.RepeatWrapping;li1.needsUpdate=true;
 const gg=new T.PlaneGeometry(76,170,76,340);gg.rotateX(-Math.PI/2);gg.translate(0,0,-60);m.kosz={value:new T.Vector2()};add(gg,mat(S.ground,{tSoil:{value:so},tMoss:{value:ms},kosz:m.kosz}));
 // trawa: gesta blisko, grubsza dalej
 const blade=(n,seg,sz,bl)=>{const g=new T.InstancedBufferGeometry(),p=[],id=[];for(let i=0;i<seg;i++)p.push(-1,i/seg,0,1,i/seg,0);p.push(0,1,0);for(let i=0;i<seg-1;i++){const a=i*2;id.push(a,a+1,a+3,a,a+3,a+2)}const e=(seg-1)*2;id.push(e,e+1,e+2);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);return patch(g,S.grass,n,sz,{blade:{value:new T.Vector3(...bl,0)}})};
 blade(24000,5,[9,12],[.0078,.33]);blade(32000,3,[19,29],[.011,.34]);blade(30000,2,[46,68],[.020,.38]);
 {const g=new T.InstancedBufferGeometry(),p=[],id=[];const w=[.02,1,1,.45,0],R0=5;for(let i=0;i<R0;i++)for(const v of[-1,0,1])p.push(v*.5,i/(R0-1),Math.abs(v)*.12);for(let i=0;i<R0-1;i++)for(const k of[0,1]){const a=i*3+k;id.push(a,a+1,a+4,a,a+4,a+3)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);patch(g,S.litter,4600,[8,14],{tOne:{value:li1}})}
 {const g=new T.InstancedBufferGeometry(),p=[-.003,0,0,.003,0,0,.002,.49,0,-.002,.49,0],id=[0,1,2,0,2,3];for(let k=0;k<6;k++){const a=k*Math.PI/3,c=Math.cos(a),s=Math.sin(a),n=p.length/3;p.push(0,1,0,c*.018-s*.011,1.004,s*.018+c*.011,c*.034,1.012,s*.034,c*.018+s*.011,1.004,s*.018-c*.011);id.push(n,n+1,n+2,n,n+2,n+3)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);patch(g,S.flower,1500,[18,26])}
 // dysk i reka
 discMat=mat(S.discS,{blurS:{value:0},moc:{value:0},kol:{value:new T.Vector3(1.3,.095,.008)}},{side:T.DoubleSide});disc=new T.Group();disc.spin=add(geo(mo.dysk),discMat,disc);scene.add(disc);
 const sol=(c,mt=0,cl=0)=>mat(S.solid,{color:{value:new T.Color(...c)},metal:{value:mt},cloth:{value:cl}},{side:T.DoubleSide});
 hand=new T.Group();add(geo(mo.reka),sol([.58,.30,.19]),hand);add(geo(mo.rekaw),sol([.03,.08,.20],0,1),hand);hand.rotation.order='YZX';scene.add(hand);
 // kosz
 const met=sol([.6,.6,.6],1);B=new T.Group();add(geo(mo.koszMetal),met,B);add(geo(mo.koszZolty),sol([.80,.36,.006],0,-1),B);scene.add(B);
 for(const[n,r0,r1,l]of[[14,.29,.055,0],[8,.17,.045,1]])for(let i=0;i<n;i++)for(let j=0;j<24;j++)links.push([i*Math.PI*2/n+.2*l,r0,r1,j/23,j,rnd()*6]);
 chains=new T.InstancedMesh(geo(mo.ogniwo),met,links.length);chains.frustumCulled=false;B.add(chains);chain(-9);
 // zlote liscie, okruchy, motyle, ptaki, smuga za dyskiem
 const lg=new T.BufferGeometry();{const p=[],id=[];for(let i=0;i<7;i++){const u=i/6,w=.055*Math.sin(Math.PI*Math.min(u*.93+.03,1)**.82);p.push(-w,u*.2-.1,.02*Math.abs(Math.sin(u*3)),0,u*.2-.1,0,w,u*.2-.1,.02*Math.abs(Math.sin(u*3)));if(i<6)for(const k of[0,1]){const a=i*3+k;id.push(a,a+1,a+4,a,a+4,a+3)}}lg.setAttribute('position',new T.Float32BufferAttribute(p,3));lg.setIndex(id)}
 kropki=new T.InstancedMesh(new T.SphereGeometry(.032,8,6),new T.MeshBasicMaterial({color:new T.Color(1.5,1.5,1.4),transparent:true,opacity:.75,depthWrite:false}),16);kropki.frustumCulled=false;kropki.renderOrder=8;kropki.visible=false;scene.add(kropki);
 {const g=lg.clone().scale(.26,.26,.26);const kol=new Float32Array(180);g.setAttribute('kol',new T.InstancedBufferAttribute(kol,3));bits=new T.InstancedMesh(g,mat(S.bit,{},{side:T.DoubleSide}),60);bits.frustumCulled=false;scene.add(bits);for(let i=0;i<60;i++)bitS.push({t:9,p:new T.Vector3(),v:new T.Vector3(),r:rnd()*6,s:1})}
 const wing=(a,b)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,-b,a,0,-b*1.3,a*.75,0,b,0,0,b*.7,-a,0,-b*1.3,-a*.75,0,b],3));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(18),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2));g.setIndex([0,1,2,0,2,3,0,4,5,0,5,3]);return g};
 motyle=new T.InstancedMesh(wing(.035,.02),mat(S.wings,{fl:{value:22},color:{value:new T.Color(1.1,.85,.25)}},{side:T.DoubleSide}),14);ptaki=new T.InstancedMesh(wing(.24,.06),mat(S.wings,{fl:{value:17},color:{value:new T.Color(.05,.045,.05)}},{side:T.DoubleSide}),9);for(const x of[motyle,ptaki]){x.frustumCulled=false;scene.add(x)}for(let i=0;i<14;i++)moS.push([rnd(),rnd(),rnd()]);
 {const g=new T.BufferGeometry();tp=new Float32Array(9*6);g.setAttribute('position',new T.BufferAttribute(tp,3));const a=new Float32Array(18),id=[];for(let i=0;i<9;i++){a[i*2]=a[i*2+1]=1-i/8;if(i<8)id.push(i*2,i*2+1,i*2+3,i*2,i*2+3,i*2+2)}g.setAttribute('a',new T.BufferAttribute(a,1));g.setIndex(id);trail=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{moc:discMat.uniforms.moc,sila:{value:0}},vertexShader:`attribute float a;varying float k;void main(){k=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`varying float k;uniform float moc,sila;void main(){gl_FragColor=vec4(mix(vec3(.55,.42,.25),vec3(3.,1.1,.12),moc),k*k*sila);}`}));trail.frustumCulled=false;trail.renderOrder=7;scene.add(trail)}
 {const g=new T.BufferGeometry(),N=300,p=new Float32Array(N*3),s=new Float32Array(N*2);for(let i=0;i<N;i++){p.set([rnd()*14,rnd()*5,rnd()*20],i*3);s.set([rnd(),i<10?rnd()*.3:.35+rnd()*.65],i*2)}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('s',new T.BufferAttribute(s,2));
 motes=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,ph:{value:800},wx:{value:0}},vertexShader:S.COMMON+`attribute vec2 s;uniform float ph,wx;varying float a,ob;varying vec3 cc;void main(){vec3 P=vec3(14.,5.,20.),c=cam+vec3(0.,.6,-8.);bool lf=s.y<.34;vec3 p=position+vec3(sin(time*.4+s.x*9.)*.5+wx*(lf?1.:.6),lf?-time*(.35+.3*s.x):sin(time*.3+s.y*9.)*.3,cos(time*.35+s.x*7.)*.4);p=c+mod(p-c+P*.5,P)-P*.5;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(ph*(lf?.026:.010)*(.6+s.x)/-v.z,ph*.017);float l=pow(max(dot(normalize(p-cam),sun),0.),2.),sv=sunVis(p);a=(lf?.95:(.08+.8*l)*sv)*smoothstep(.5,1.6,-v.z);ob=lf?time*(2.+3.*s.x)+s.x*50.:-1.;cc=lf?mix(vec3(.85,.45,.06),jes>.5?vec3(.9,.25,.04):vec3(.4,.5,.06),s.x)*(.45+1.3*sv):vec3(1.9,1.45,.75);}`,
 fragmentShader:`varying float a,ob;varying vec3 cc;void main(){vec2 p=gl_PointCoord-.5;float k;if(ob<0.)k=smoothstep(.5,.15,length(p));else{float c=cos(ob*.6),s=sin(ob*.6);p=mat2(c,s,-s,c)*p;p.x/=.35+.65*abs(sin(ob));k=smoothstep(.44,.38,length(vec2(p.x*2.1/(1.+p.y*.8),p.y)));}if(k<.02)discard;gl_FragColor=vec4(cc,a*k);}`}));motes.frustumCulled=false;motes.renderOrder=6;scene.add(motes)}
 const sk=add(new T.SphereGeometry(100,24,16),mat(S.sky,{},{side:T.BackSide,depthWrite:false,depthFunc:T.LessEqualDepth}));sk.renderOrder=5;
 {const g=new T.PlaneGeometry(60,7,120,28);g.rotateX(-Math.PI/2);m.rip={value:new T.Vector3(0,0,9)};woda=add(g,mat(S.water,{rip:m.rip}));woda.visible=false}
 // obraz koncowy
 qcam=new T.OrthographicCamera(-1,1,1,-1,0,1);quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;const pm=(s,u)=>new T.ShaderMaterial({vertexShader:s.vert,fragmentShader:s.frag,uniforms:u,depthTest:false,depthWrite:false}),n=()=>({value:null}),v2=()=>({value:new T.Vector2()});
 pp={bright:pm(S.bright,{t:n(),px:v2()}),down:pm(S.down,{t:n(),px:v2()}),prom:pm(S.promienie,{...U,tD:n(),ipv:{value:new T.Matrix4()},kroki:{value:14},klatka:{value:0}}),rays:pm(S.rays,{t:n(),tD:n(),sp:v2(),len:{value:.8}}),blur:pm(S.blur,{t:n(),dir:v2()}),final:pm(S.final,{t:n(),tB:n(),tR:n(),tV:n(),tS:n(),tD:n(),ctr:{value:new T.Vector2(.5,.55)},nf:{value:new T.Vector2(.04,260)},mb:{value:0},time:{value:0},asp:{value:1},ray:{value:.8},foc:{value:1.2},dof:{value:1},jes:U.jes,moc:{value:0}})};
 const o={type:T.HalfFloatType,depthBuffer:false},t=()=>new T.WebGLRenderTarget(4,4,o);const dt=new T.DepthTexture(4,4);rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4,depthTexture:dt});b1=t();b2=t();b3=t();bs=t();bv=t();
 pr=Math.min(devicePixelRatio||1,1.35);size();addEventListener('resize',size);if(matchMedia('(pointer:fine)').matches)$('keys').textContent='Przeciągnij myszą w dół i puść. W locie steruj myszą albo strzałkami.';
 let k=0;while(k<2&&zap.g[k]>0)k++;await dolek(k);last=performance.now();requestAnimationFrame(loop)}
// --- dolki
const gwiazdy=(n,k=3)=>Array.from({length:k},(_,i)=>`<svg class="gw${i<n?' t':''}" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.6 2.9 6.2 6.7.8-5 4.6 1.4 6.7L12 17.5l-6 3.4 1.4-6.7-5-4.6 6.7-.8z"/></svg>`).join('');
function karty(){$('dolki').innerHTML=NAZWY.map((n,i)=>{const ot=!i||zap.g[i-1]>0;return`<button data-i="${i}" aria-pressed="${i===nr}" ${ot?'':'disabled'}>${n}<small>${ot?gwiazdy(zap.g[i]):'Zagraj poprzedni'}</small></button>`}).join('')}
$('dolki').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&st.mode==='ready'&&+b.dataset.i!==nr)dolek(+b.dataset.i)});
async function dolek(i){st.mode='load';ready=false;for(const k in ile)delete ile[k];nr=i;karty();const pn=i===2?1:0;if(swiat)suma=2.4e6;
 const[w,li,pa]=await Promise.all([cache['d'+i]||=js(`dolek${i}.json`),cache['l'+i]||=tex(`swiatlo${i}.jpg`),cache['p'+pn]||=tex(`tlo${pn}.jpg`)]);
 W=w;L=w.L;tor=w.tor;ter=w.ter;U.tLight.value=li;U.tPano.value=pa;U.ln.value=L+34;U.jes.value=w.jesien;U.tor.value.set(...tor);U.ter.value.set(...ter);U.kolSun.value.set(...(w.jesien?[1.05,.66,.32]:i===1?[1,.80,.50]:[1,.76,.42]));
 if(swiat){scene.remove(swiat);swiat.traverse(x=>{if(x.isInstancedMesh)x.dispose();if(x.userData.moja)x.geometry.dispose()})}swiat=new T.Group();scene.add(swiat);sd=77+i;
 G.drz.forEach((d,k)=>{const a=w.las.filter(t=>t[5]===k&&t[6]),b=w.las.filter(t=>t[5]===k&&!t[6]);many(d.b,m.bark,a,0,swiat);many(d.lb,m.card,a,0,swiat);many(d.d,m.bark,b,0,swiat);many(d.ld,m.card,b,0,swiat)});
 many(G.krzak,m.low,w.krzaki,-.05,swiat);const pa2=[];while(pa2.length<560){const y=rnd()*(L+28)-3,o=(rnd()+rnd()+rnd()-1.5)*13;if(Math.abs(o)<1.75||(Math.abs(y-L)<3.5&&Math.abs(o)<3)||Math.abs(y-ter[2])<2.2)continue;const x=cx(y)+o;pa2.push([x,gz(x,y)-.03,-y,.5+rnd()*.6,rnd()*6.28])}many(G.paproc,m.low,pa2,0,swiat);
 const kam=[];for(let k=0;k<46;k++){const r=ter[3]>0&&k<34,y=r?ter[2]+(rnd()<.5?-1:1)*(1.3+rnd()*.9):rnd()*L,o=r?(rnd()-.5)*16:(rnd()<.5?-1:1)*(1.7+rnd()*5),x=cx(y)+o;kam.push([x,gz(x,y)+.02,-y,.08+rnd()*rnd()*.34,rnd()*6])}many(G.kamien,m.kam,kam,0,swiat);
 const a1=add(geo(w.przeszkody),m.bark,swiat),a2=add(geo(w.listki),m.lis,swiat);a1.userData.moja=a2.userData.moja=1;
 wahadla=[];
 B.position.set(cx(L),gz(cx(L),L),-L);m.kosz.value.set(cx(L),-L);woda.visible=ter[3]>0;woda.position.set(0,0,0);if(ter[3]>0){const p=woda.geometry.attributes.position;if(!woda.userData.z0)woda.userData.z0=Array.from({length:p.count},(_,k)=>p.getZ(k));for(let k=0;k<p.count;k++)p.setZ(k,woda.userData.z0[k]-ter[2]);p.needsUpdate=true}
 reset();ready=true;st.mode='ready';karty();$('tt').textContent='Odciągnij palec w dół i puść'}
function linia(y){const k=clamp(y*2,0,W.linia.length-1.001),i=k|0,t=k-i,a=W.linia[i],b=W.linia[i+1];return[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]}
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(1);const pw=Math.max(2,w*pr|0),ph=Math.max(2,h*pr|0);R.setSize(pw,ph,false);rt.setSize(pw,ph);const a=pw>>2||1,b=ph>>2||1;for(const x of[b1,b2,b3,bs,bv])x.setSize(a,b);camera.aspect=w/h;motes.material.uniforms.ph.value=ph;for(const k of['bright','down'])pp[k].uniforms.px.value.set(1/pw,1/ph);pp.final.uniforms.asp.value=w/h}
function chain(t0){const mm=new T.Matrix4(),qt=new T.Quaternion(),one=new T.Vector3(1,1,1),p=new T.Vector3();links.forEach(([a,r0,r1,t,j,ph],i)=>{const r=r1+(r0-r1)*(1-t)**1.25;let x=Math.cos(a)*r,z=-Math.sin(a)*r,y=1.33-.56*t;if(t0>=0){const e=Math.exp(-t0/.68)*Math.min(t0*14+.4,1),am=Math.sin(Math.PI*Math.min(t*1.15,1)),f=Math.max(0,-Math.sin(a)),n=t0*24;x+=am*e*.035*Math.sin(n*1.1+ph);z-=am*e*(.16*f*Math.cos(n*.62)+.05*Math.sin(n*.9+ph));y+=am*e*.02*Math.sin(n*1.4+ph)}qt.setFromAxisAngle(up,a+(j%2?Math.PI/2:0));mm.compose(p.set(x,y,z),qt,one);chains.setMatrixAt(i,mm)});chains.instanceMatrix.needsUpdate=true}
function reset(){st.rzuty=0;st.naj=0;st.res=null;st.ptk=0;st.lezy=0;st.lox=0;ptS=[];ustaw()}
// stan przed rzutem: dysk w rece w miejscu, gdzie lezal
function ustaw(){Object.assign(st,{y:st.lezy,ox:st.lox,oz:1.2,v:0,vx:0,vz:0,tx:st.lox,tz:1.25,spin:0,roll:0,pitch:0,t:0,ts:1,catchT:0,shake:0,wob:0,fo:0,moc:0,kx:undefined,cel:0,stoi:0,cam:null,passed:new Set()});st.x=cx(st.y)+st.ox;st.z=gz(st.x,st.y)+st.oz;tp.fill(0);trail.material.uniforms.sila.value=0;chain(-9);opis();dobierz();$('dyski').classList.add('on')}
function dysk(i){dy=i;const d=DYSKI[i];discMat.uniforms.kol.value.set(...d.k);disc.scale.set(d.s[0],d.s[1],d.s[0]);for(const b of $('dyski').children)b.setAttribute('aria-pressed',+b.dataset.d===i);if(st.mode==='ready'&&st.moc>.02)celuj(st.moc,st.tx-st.lox)}
// podpowiedz: driver na daleko, putter do 30 m
function dobierz(){const d=doKosza();dysk(d>92?0:d>29?1:2)}
$('dyski').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&st.mode==='ready')dysk(+b.dataset.d)});
const doKosza=()=>Math.hypot(L-st.y,st.x-cx(L));
function opis(){$('sc').textContent=st.rzuty+(st.mode==='fly'||st.mode==='fall'||st.mode==='catch'?0:1);$('ob').textContent=`Par ${PAR[nr]}`;const d=doKosza();$('ds').textContent=(d<10?d.toFixed(1).replace('.',','):Math.round(d))+' m'}
function pop(t){const s=document.createElement('span');s.textContent=t;$('pop').replaceChildren(s)}
const predk=p=>lerp(DY().v0,DY().v1,p**.72);
// ile metrow poleci dysk rzucony z dana moca (ta sama fizyka co w locie)
const nosnosc=v=>clamp((v/DY().no)**2.4,0,1),pion=(z,vz,cel,n)=>clamp((cel-z)*26-vz*7.5,-9,7*n)*n-9.81*(1-n);
function tor0(p,D){let v=predk(p),z=1.2,vz=.35,y=.8;for(let i=0;i<1500&&z>.07;i++){const d=1/60,l=nosnosc(v);v-=(DY().op*v*v+.55*(1-l))*d;vz=Math.max(vz+pion(z,vz,1.25,l)*d,-4.5);z+=vz*d;y+=v*d;if(D&&y>=D)return z}return D?0:y+v*.22}
const zasieg=p=>tor0(p);
// moc, przy ktorej dysk dolatuje na wysokosc lancuchow
function mocKosza(D){for(let p=.02;p<=1;p+=.01)if(tor0(p,D)>.98)return p;return 0}
function rzut(p=.6){if(st.mode!=='ready')return;Z.init();st.mode='throw';st.t=0;st.moc=clamp(p,0,1);st.v0=predk(st.moc);st.y0=st.y;st.rzuty++;kropki.visible=false;$('moc').classList.remove('on');$('dyski').classList.remove('on');$('start').classList.add('off');$('hud').classList.add('on');$('wyj').classList.add('on')}
function sypnij(x,y,z,n,k,sila=1){let i=0;for(const b of bitS){if(b.t<1.2)continue;b.t=0;b.p.set(x,y,z);b.v.set((Math.random()-.5)*2*sila,Math.random()*1.2*sila,-st.v*.2*Math.random()+(Math.random()-.5)*1.2);b.s=.7+Math.random()*.7;const a=bits.geometry.attributes.kol,j=bitS.indexOf(b),c=k[Math.random()*k.length|0];a.setXYZ(j,...c);a.needsUpdate=true;if(++i>=n)break}}
const LISC=[[.25,.5,.05],[.45,.6,.08],[.8,.6,.08]],DREW=[[.42,.27,.13],[.6,.42,.22]],WODA=[[1.1,1.2,1.2],[.7,.85,.85]];
const wynik=n=>{const d=n-PAR[nr];return n===1?'Hole in one!':d<=-3?'Albatros!':d===-2?'Eagle!':d===-1?'Birdie!':d===0?'Par':d===1?'Bogey':d===2?'Podwójny bogey':'Ukończony'},ileR=n=>n===1?'1 rzut':n<5?`${n} rzuty`:`${n} rzutów`;
function wKoszu(){if(st.res)return;st.res='kosz';const id=nr;setTimeout(()=>{if(nr!==id||st.res!=='kosz')return;const n=st.rzuty,d=n-PAR[nr],g=d<0?3:d===0?2:1,otw=nr<2&&!zap.g[nr],rek=!zap.n[nr]||n<zap.n[nr];if(rek)zap.n[nr]=n;zap.g[nr]=Math.max(zap.g[nr],g);zapisz();
 st.mode='end';chowaj();$('eh').textContent=wynik(n);$('gwz').innerHTML=gwiazdy(g);$('pkt').textContent=d>0?`+${d}`:d<0?`−${-d}`:'E';$('wyn').textContent=`${ileR(n)}, par ${PAR[nr]}. Najdłuższy rzut: ${Math.round(st.naj)} m. ${rek?'To twój rekord.':'Rekord: '+ileR(zap.n[nr])+'.'}${otw?' Otwarty nowy dołek!':''}`;$('btns').classList.toggle('solo',nr>=2);$('end').classList.remove('off')},2100)}
function chowaj(){for(const i of['hud','wyj','moc','dyski'])$(i).classList.remove('on');$('pop').replaceChildren()}
function znowu(){if(st.mode==='load')return;$('end').classList.add('off');$('start').classList.remove('off');chowaj();karty();st.mode='ready';reset()}
// dysk stanal: przenosimy sie do niego
function lezy(woda){if(st.mode!=='fall'||st.przen)return;st.przen=1;const id=nr,rz=st.rzuty;st.naj=Math.max(st.naj,Math.hypot(st.y-st.y0,st.ox-st.lox));let y=st.y,o=clamp(st.ox,-3.4,3.4);if(woda){st.rzuty++;y=ter[2]-3.2;o=clamp(o,-1.5,1.5)}
 const d=Math.hypot(L-y,o);if(y>L-2.4)y=L-Math.max(2.4,Math.min(d,14));y=Math.max(0,y);
 // nie stajemy w pniu
 for(let k=0;k<12;k++){let zle=false;for(const c of W.kol){if(c[7]!=='pien'||-c[2]<y-1.3||-c[2]>y+3||c[1]>gz(0,y)+1.6)continue;const dx=cx(y)+o-c[0];if(Math.abs(dx)<.5&&-c[2]>y-1.5){o+=dx>=0?.22:-.22;zle=true}}if(!zle)break}
 pop(woda?'Woda: rzut karny':`${Math.round(Math.max(1,Math.hypot(L-y,o)))} m do kosza`);setTimeout(()=>{if(nr!==id||st.mode!=='fall')return;$('czern').classList.add('on');setTimeout(()=>{if(nr===id&&st.mode==='fall'){st.lezy=y;st.lox=o;st.mode='ready';ustaw();st.przen=0}$('czern').classList.remove('on')},260)},1250)}
$('next').onclick=()=>{if(st.mode!=='end')return;$('end').classList.add('off');$('start').classList.remove('off');dolek(Math.min(2,nr+1))};
// --- fizyka lotu
const tmp=new T.Vector3();
function near(ax,ay,az,bx,by,bz,r,x,h,y){bx-=ax;by-=ay;bz-=az;const px=x-ax,py=h-ay,pz=-y-az,l=bx*bx+by*by+bz*bz,t=l?clamp((px*bx+py*by+pz*bz)/l,0,1):0;tmp.set(px-bx*t,py-by*t,pz-bz*t);return tmp.length()-r}
// zderzenia: odbicie wektora predkosci od powierzchni
function zderzenia(){const s=st;for(let i=0;i<W.kol.length;i++){const c=W.kol[i];if(Math.min(-c[2],-c[5])>s.y+1.5||Math.max(-c[2],-c[5])<s.y-1.5)continue;const kor=c[4]-c[1]>5?.20*Math.exp(-Math.max(0,s.oz)*2.3):0,d=near(c[0],c[1],c[2],c[3],c[4],c[5],c[6]+kor,s.x,s.z,s.y)-.10,key=c[8]?'g'+c[8]:i;if(d>=0)continue;
  const l=tmp.length()||1,nx=tmp.x/l,ny=tmp.y/l,nz=-tmp.z/l;
  if(c[7]==='galaz'){if(s.passed.has(key))continue;s.passed.add(key);s.v*=.80;s.vz+=ny>=0?.9:-1.1;s.vx+=nx*.8;s.wob=.7;s.shake=.25;Z.rustle();sypnij(s.x,s.z,-s.y,7,LISC,.8);continue}
  const vn=s.vx*nx+s.vz*ny+s.v*nz;s.ox+=nx*-d;s.oz+=ny*-d;s.y+=nz*-d;if(vn>=0)continue;const k=1.32*vn;s.vx=(s.vx-k*nx)*.80;s.vz=(s.vz-k*ny)*.80;s.v=(s.v-k*nz)*.80;s.vx+=Math.sign(nx||1)*.10*Math.abs(vn);
  if(!s.passed.has(key)){s.passed.add(key);Z.thud(clamp(-vn/9,.25,1));sypnij(s.x,s.z,-s.y,-vn>5?5:2,DREW,.6)}s.wob=clamp(-vn/8,.3,1.3);s.shake=clamp(-vn/16,.1,.7);s.tx=clamp(s.ox+s.vx*.25,-3.2,3.2);
  if(s.mode==='fly'&&(-vn>4.2||s.v<3.5)){s.mode='fall';s.stoi=0}}}
function step(dt){const s=st;s.t+=dt;
 if(s.mode==='ready'){s.y=s.lezy-.42*s.moc;s.x=cx(s.y)+s.ox;s.z=gz(s.x,s.lezy)+s.oz}
 else if(s.mode==='throw'){const u=clamp(s.t/.24,0,1),a=s.y0;s.y=lerp(a,s.lezy+.8,u**2.2);s.x=cx(s.y)+s.ox;s.z=lerp(gz(s.x,s.lezy),g0(s.x,s.y),u)+s.oz;if(u>=1){s.mode='fly';s.v=s.v0;s.t=0;s.rel=[s.x,s.y,s.z];s.vz=.35;Z.whoosh(0,.5+.5*s.moc);opis()}}
 else if(s.mode==='fly'){
  // opor, sila nosna rosnaca z predkoscia, a przy malej predkosci opadanie i skret w lewo
  const nos=nosnosc(s.v);s.v-=(DY().op*s.v*s.v+.55*(1-nos))*dt;
  if(keys.l)s.tx-=3.2*dt;if(keys.r)s.tx+=3.2*dt;if(keys.u)s.tz+=2.4*dt;if(keys.d)s.tz-=2.4*dt;s.tx=clamp(s.tx,-3.4,3.4);s.tz=clamp(s.tz,.25,3.0);
  const D=DY();s.fo+=(.25*sm(D.v1*.80,D.v1,s.v)-D.fd*sm(D.no+.4,D.no-3,s.v)*clamp((s.v0-D.no+1)/4,0,1))*dt;let gx=s.tx+s.fo,gh=s.tz;
  const left=L-s.y;if(left<9&&left>0&&Math.abs(s.ox)<.7){gx=lerp(gx,0,sm(9,2,left)*.40);if(Math.abs(s.oz-1.05)<.5)gh=lerp(gh,1.05,sm(9,2,left)*.4)}
  const ax=clamp((gx-s.ox)*30*D.st-s.vx*9.2*Math.sqrt(D.st),-12.5*D.st,12.5*D.st)*(.35+.65*nos);s.vx+=ax*dt;
  s.vz+=pion(s.oz,s.vz,gh,nos)*dt;s.vz=Math.max(s.vz,-4.5);
  s.ox+=s.vx*dt;s.oz+=s.vz*dt;s.y+=s.v*dt;s.spin-=dt*(12+s.v*.9);
  s.roll=lerp(s.roll,clamp(-ax*.055,-.62,.62)+.22*sm(D.no,D.no-3,s.v)*(.4+.6*D.fd),1-Math.exp(-dt*7));s.pitch=lerp(s.pitch,clamp(s.vz*.06,-.3,.3)+.16*(1-nos),1-Math.exp(-dt*6));s.wob*=Math.exp(-dt*3.5);s.x=cx(s.y)+s.ox;s.z=g0(s.x,s.y)+s.oz;
  zderzenia();if(s.mode!=='fly')return;
  if(!s.ptk&&s.y>L*.36){s.ptk=1;Z.birds();const y=s.y+20;for(let i=0;i<7;i++){const x=cx(y)+(Math.random()<.5?-1:1)*(2+Math.random()*3);ptS.push({p:new T.Vector3(x,gz(x,y)+.1,-y-Math.random()*4),v:new T.Vector3((x>cx(y)?1:-1)*(1.5+Math.random()*2.5),2.6+Math.random()*1.8,-2-Math.random()*4)})}}
  if(s.y>=L-.27&&s.y<L+.3){const d=Math.abs(s.ox),h=s.oz;if(d<.31&&h>.72&&h<1.31&&s.v<15.6){s.mode='catch';s.catchT=0;s.c0=[s.ox,s.oz,s.y];s.naj=Math.max(s.naj,L-s.y0);Z.chains();Z.win();wKoszu()}
   else if(d<.42&&h>.5&&h<1.5){s.mode='fall';const moc=s.v>=15.6&&h>.72&&h<1.31;s.v*=moc?.25:-.22;s.vz=.4;s.vx=(s.ox>=0?1:-1)*1.2;s.wob=.9;s.shake=.4;s.y=moc?L+.32:L-.30;Z.chains();if(!moc)Z.thud(.6);pop(moc?'Za mocno, przeleciał przez łańcuchy':h>1.31?'Obręcz':'O krawędź kosza')}}
  if(s.oz<.07){s.oz=.07;s.mode='fall';s.vz=Math.abs(s.vz)*.22;s.v*=.72;s.stoi=0;Z.thud(.35)}}
 else if(s.mode==='fall'){
  s.vz-=9.2*dt;s.oz+=s.vz*dt;s.y+=s.v*dt;s.ox+=s.vx*dt;s.spin-=dt*Math.min(14,2.2*Math.hypot(s.v,s.vx));
  const nadW=ter[3]>0&&Math.abs(s.y-ter[2]+.35*Math.sin(s.x*.7))<1.5;
  if(nadW&&s.oz<-.16){if(!s.przen){m.rip.value.set(s.x,-s.y,0);sypnij(s.x,s.z,-s.y,14,WODA,1);Z.splash();lezy(true)}s.v=s.vx=0;s.oz=Math.max(-.5,s.oz);s.vz=-.25}
  else if(!nadW&&s.oz<.045){s.oz=.045;s.vz=Math.abs(s.vz)>.9?-s.vz*.25:0;s.v*=Math.exp(-dt*3.4);s.vx*=Math.exp(-dt*4);s.wob*=Math.exp(-dt*6);s.roll=lerp(s.roll,.08,1-Math.exp(-dt*7));s.pitch=lerp(s.pitch,.04,1-Math.exp(-dt*7));if(Math.hypot(s.v,s.vx)<.35){s.v=s.vx=0;s.stoi+=dt;if(s.stoi>.25)lezy()}}
  s.x=cx(s.y)+s.ox;s.z=g0(s.x,s.y)+s.oz;if(s.t>9&&!s.przen)lezy();zderzenia()}
 else if(s.mode==='catch'||(s.mode==='end'&&s.res==='kosz')){s.catchT+=dt;const q=s.catchT,[a,h,y]=s.c0,t=clamp((q-.16)/.38,0,1);let H=lerp(h,.625,t*t);if(q>.54)H+=.04*Math.abs(Math.sin((q-.54)*13))*Math.exp(-(q-.54)*5);s.ox=lerp(a,-.10,t);s.y=lerp(y+.12*Math.sin(Math.min(q/.16,1)*1.57),L-.2,t);s.oz=H;const w=sm(.12,.58,q);s.roll=-.5*Math.sin(w*3.14);s.pitch=-.75*Math.sin(w*2.2)+.42*w+.05*Math.exp(-Math.max(q-.54,0)*4)*Math.sin(q*22);s.spin-=dt*13*Math.exp(-q*4);s.x=cx(L)+s.ox;s.z=gz(cx(L),L)+s.oz;if(q<3)chain(q)}}
// --- sterowanie
const keys={};let ptr=null,spac=0;const el=document.body;
function celuj(p,dx){st.moc=p;st.tx=clamp(st.lox+dx,-3.4,3.4);if(p>.02){$('moc').classList.add('on');$('hud').classList.add('on');$('start').classList.add('off');$('mp').style.height=p*100+'%';const D=L-st.lezy-.2,mk=D<zasieg(1)?mocKosza(D):0;$('mk').style.bottom=mk*100+'%';$('mk').style.opacity=mk?1:0;$('mt').textContent=`${Math.round(zasieg(p))} m`}else $('moc').classList.remove('on')}
el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;ptr={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};if(ready)Z.init()});
addEventListener('pointermove',e=>{const mys=e.pointerType==='mouse'&&st.mode==='fly';if(!mys&&(!ptr||e.pointerId!==ptr.id))return;if(!ptr)ptr={id:e.pointerId,x:e.clientX,y:e.clientY,sx:0,sy:0};const w=Math.min(innerWidth,innerHeight*.8),dx=(e.clientX-ptr.x)/w,dy=(e.clientY-ptr.y)/w;ptr.x=e.clientX;ptr.y=e.clientY;
 if(st.mode==='fly'){st.tx=clamp(st.tx+dx*3.6,-3.4,3.4);st.tz=clamp(st.tz-dy*3.2,.25,3)}else if(st.mode==='ready'&&ptr.sy)celuj(clamp(((e.clientY-ptr.sy)/innerHeight-.02)/.26,0,1),(e.clientX-ptr.sx)/w*4)});
addEventListener('pointerup',e=>{if(!ptr||e.pointerId!==ptr.id)return;ptr=null;if(st.mode==='ready'){if(st.moc>.06)rzut(st.moc);else odloz()}});addEventListener('pointercancel',()=>{ptr=null;if(st.mode==='ready')odloz()});
function odloz(){st.moc=0;st.tx=st.lox;$('moc').classList.remove('on');if(!st.rzuty){$('start').classList.remove('off');$('hud').classList.remove('on')}}
const K={arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'u',w:'u',arrowdown:'d',s:'d'};
addEventListener('keydown',e=>{const k=K[e.key.toLowerCase()];if(k){keys[k]=1;e.preventDefault()}if('123'.includes(e.key)&&st.mode==='ready')dysk(+e.key-1);if(e.key===' '||e.key==='Enter'){if(e.target.closest?.('button'))return;e.preventDefault();if(e.repeat)return;if(st.mode==='end')znowu();else if(st.mode==='ready')spac=performance.now()}});
addEventListener('keyup',e=>{const k=K[e.key.toLowerCase()];if(k)keys[k]=0;if((e.key===' '||e.key==='Enter')&&spac){spac=0;if(st.mode==='ready')rzut(Math.max(.05,st.moc))}});
$('wyj').onclick=znowu;$('again').onclick=znowu;const mu=()=>{$('fale').style.display=Z.isMuted()?'none':'';$('mute').setAttribute('aria-label',Z.isMuted()?'Włącz dźwięk':'Wycisz dźwięk')};$('mute').onclick=()=>{Z.init();Z.mute(!Z.isMuted());mu()};mu();document.addEventListener('contextmenu',e=>e.preventDefault());
// --- kamera i rysowanie
const cp=new T.Vector3(),lk=new T.Vector3(),sp=new T.Vector3(),gm=new T.Matrix4(),gq=new T.Quaternion(),ge=new T.Euler(),gv=new T.Vector3(),g1=new T.Vector3();
function view(dt){const s=st,port=camera.aspect<1,time=U.time.value,fly=s.mode==='fly';
 const hold=s.mode==='ready'||s.mode==='throw'||s.mode==='load',bob=s.mode==='ready'?Math.sin(time*1.6)*.008:0,yy=s.y-(s.lezy||0);
 if(spac&&s.mode==='ready')celuj((1-Math.cos(Math.min((performance.now()-spac)/1700,2)*Math.PI))/2,(s.tx-s.lox)+((keys.r?1:0)-(keys.l?1:0))*dt*1.6);
 disc.position.set(s.x,s.z+bob,-s.y);disc.rotation.order='YXZ';const wb=s.wob||0;disc.rotation.set(s.pitch+wb*.35*Math.sin(time*19),0,s.roll+wb*.4*Math.cos(time*16));disc.spin.rotation.y=s.spin;discMat.uniforms.blurS.value=fly?.7:0;const mc=discMat.uniforms.moc;mc.value=0;
 ped.value=lerp(ped.value,fly?clamp(s.v/16,0,1.1):0,1-Math.exp(-dt*6));m.rip.value.z+=dt;
 const after=fly&&s.t<.5;hand.visible=hold||after;if(hand.visible){let a=lerp(2.30,2.66,s.moc||0),hx=s.x,hz=s.z+bob,hy=s.y,op=0;if(s.mode==='throw')a=lerp(a,2.0,sm(.02,.24,s.t));if(after){const u=s.t*24;a=2.0-.10*u;hx=s.rel[0]+.09*u;hy=s.rel[1]+.48*(1-Math.exp(-u/3));hz=s.rel[2]+.03*u;op=u}hand.position.set(hx-Math.cos(a)*.1,hz-.004,-(hy-Math.sin(a)*.1));hand.rotation.set(0,a,.10+.05*op)}
 // podglad kierunku rzutu
 kropki.visible=s.mode==='ready'&&s.moc>.03;if(kropki.visible){const zs=Math.min(zasieg(s.moc),19);for(let i=0;i<16;i++){const u=(i+1)/16,y=s.lezy+.8+u*zs*.92,o=lerp(s.lox,s.tx,sm(0,.75,u)),x=cx(y)+o,k=zs<18.9?1.25*(1-u**3)+.05:1.25;gm.makeScale(1-.5*u,1-.5*u,1-.5*u);gm.setPosition(x,g0(x,y)+k,-y);kropki.setMatrixAt(i,gm)}kropki.instanceMatrix.needsUpdate=true}
 const back=(port?1.24:1.0),upv=port?.38:.27;
 cp.set(hold?s.x+.04:lerp(s.x,cx(s.y-back),.03),s.z*.86+(g0(cx(s.y),s.y)+1.25)*.14+upv,-(hold?s.lezy-back+.02+Math.max(0,yy)*.35:s.y-back));lk.set(lerp(s.x,cx(s.y+5)+s.ox*.6,.42),(s.z-g0(s.x,s.y))*.72+.45+g0(cx(s.y+2),s.y+2),-(s.y+(hold?1.8:1.6)));if(hold){const y=s.lezy,bl=L-y<16;lk.set(lerp(cx(y)+s.lox,bl?cx(L):cx(y+8)+s.lox*.5,bl?.30:.25),g0(cx(y),y)+1.30,-(y+1.9))}
 if(s.res==='kosz'){const a=-2.02-.10*s.catchT,w=sm(0,1.1,s.catchT),d=port?2.15:1.65;gv.set(cx(L)+d*Math.cos(a),gz(cx(L),L)+1.38,-(L+d*Math.sin(a)));cp.lerp(gv,w);gv.set(cx(L),gz(cx(L),L)+(port?1.12:.98),-L);lk.lerp(gv,sm(0,.5,s.catchT))}
 cp.y=Math.max(cp.y,g0(cp.x,-cp.z)+.92);if(s.mode==='fall'){const bk=port?2.5:2.2;const y=s.y-bk,x0=s.x+(cx(y)-cx(s.y))*.5,wolne=k=>{for(const c of W.kol){const cy=-c[2];if(c[7]!=='pien'||cy<y-.5||cy>s.y+.05)continue;const u=clamp((cy-y)/bk,0,1);if(Math.abs(lerp(x0+k,s.x,u)-c[0])<c[6]+.36+.15*(1-u))return false}return true};if(s.kx===undefined||!wolne(s.kx))s.kx=[0,.7,-.7,1.4,-1.4,2.1,-2.1,2.8,-2.8].find(wolne)??0;const x=x0+s.kx;cp.set(x,Math.max(gz(x,y),gz(s.x,s.y))+1.62,-y);lk.set(s.x,s.z+.10,-(s.y+.35))}
 if(!s.cam)s.cam={p:cp.clone(),l:lk.clone(),f:0,r:0};const c=s.cam,upd=s.mode==='fall',kf=1-Math.exp(-dt*(upd?3.6:hold?7:13)),kz=1-Math.exp(-dt*22);c.p.x=lerp(c.p.x,cp.x,kf);c.p.y=lerp(c.p.y,cp.y,kf);c.p.z=lerp(c.p.z,cp.z,upd?1-Math.exp(-dt*4.2):fly&&s.t<.4?lerp(.05,kz,s.t/.4):kz);c.l.lerp(lk,1-Math.exp(-dt*(upd?7:14)));
 s.shake*=Math.exp(-dt*6);const sh=calm?0:s.shake*.035;camera.position.copy(c.p);if(sh)camera.position.add(gv.set(Math.sin(time*71)*sh,Math.cos(time*63)*sh,0));camera.up.set(0,1,0);camera.lookAt(c.l);c.r=lerp(c.r,calm?0:s.roll*.22,1-Math.exp(-dt*7));camera.rotateZ(c.r);
 const base=port?74:54,f=base+(fly?clamp(s.v-9,0,9)*.45:0);c.f=c.f?lerp(c.f,f,1-Math.exp(-dt*4)):base;camera.fov=c.f;camera.updateProjectionMatrix();camera.updateMatrixWorld();U.cam.value.copy(camera.position);U.disc.value.copy(disc.position);
 bitS.forEach((b,i)=>{b.t+=dt*s.ts;if(b.t<1.2){b.v.y-=6*dt*s.ts;b.v.multiplyScalar(Math.exp(-dt*1.6));b.p.addScaledVector(b.v,dt*s.ts);ge.set(b.t*7+b.r,b.t*5+b.r*2,b.r);gm.compose(b.p,gq.setFromEuler(ge),g1.setScalar(b.s*(1-sm(.8,1.2,b.t))))}else gm.makeScale(0,0,0);bits.setMatrixAt(i,gm)});bits.instanceMatrix.needsUpdate=true;
 moS.forEach((a,i)=>{const px=14,pz=22,bx=a[0]*px+Math.sin(time*.9+i)*1.2,bz=a[1]*pz+Math.cos(time*.7+i*2)*1.2,X=camera.position.x+((bx-camera.position.x)%px+px*1.5)%px-px/2,Zz=camera.position.z-9+((bz-camera.position.z+9)%pz+pz*1.5)%pz-pz/2;ge.set(.3,time*.9+i+Math.sin(time+i),0);gm.compose(gv.set(X,gz(X,-Zz)+.5+.35*Math.sin(time*2.3+i*3)+a[2]*.6,Zz),gq.setFromEuler(ge),g1.setScalar(.8+a[2]*.5+i*.001));motyle.setMatrixAt(i,gm)});motyle.instanceMatrix.needsUpdate=true;
 for(let i=0;i<9;i++){const p=ptS[i];if(p){p.p.addScaledVector(p.v,dt*s.ts);p.v.y+=dt*.6;gv.copy(p.p).add(p.v);gm.lookAt(gv,p.p,up);gm.scale(g1.set(1+i*.01,1,1));gm.setPosition(p.p)}else gm.makeScale(0,0,0);ptaki.setMatrixAt(i,gm)}ptaki.instanceMatrix.needsUpdate=true;ptaki.visible=ptS.length>0;
 const tu=trail.material.uniforms.sila;tu.value=lerp(tu.value,fly&&s.t>.12?0:0,1-Math.exp(-dt*6));if(dt>0){if(!fly||s.t<.06)for(let i=0;i<9;i++)tp.set([s.x-.1,s.z,-s.y,s.x+.1,s.z,-s.y],i*6);else{tp.copyWithin(6,0,8*6);const a=.09*Math.cos(s.roll),b=.09*Math.sin(s.roll);tp.set([s.x-a,s.z-b,-s.y,s.x+a,s.z+b,-s.y],0)}trail.geometry.attributes.position.needsUpdate=true}
 if(fly||s.mode==='fall')opis()}
function pass(k,to){quad.material=k;R.setRenderTarget(to);R.render(quad,qcam)}
function rozmyj(a,b,k){const u=pp.blur.uniforms;u.t.value=a.texture;u.dir.value.set(k/a.width,0);pass(pp.blur,b);u.t.value=b.texture;u.dir.value.set(0,k/a.height);pass(pp.blur,a)}
let kl=0;const ipv=new T.Matrix4();
function draw(){R.setRenderTarget(rt);chains.visible=camera.position.z<-L+38;{const y=-camera.position.z;for(const x of swiat.children)if(x.userData.od!==undefined)x.visible=x.userData.od+ODC>y-5&&x.userData.od<y+82}B.visible=camera.position.z<-L+75;R.setClearColor(0,1);R.clear();R.render(scene,camera);R.__tri=R.info.render.triangles;const D=rt.depthTexture;
 pp.bright.uniforms.t.value=rt.texture;pass(pp.bright,b1);sp.copy(sun).multiplyScalar(80).add(camera.position).project(camera);const sx=sp.x*.5+.5,sy=sp.y*.5+.5,r=pp.rays.uniforms;r.t.value=rt.texture;r.tD.value=D;r.sp.value.set(sx,sy);r.len.value=.8;pass(pp.rays,b3);rozmyj(b3,b2,1.2);rozmyj(b1,b2,1.6);
 const v=pp.prom.uniforms;v.tD.value=D;ipv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).invert();v.ipv.value.copy(ipv);v.klatka.value=(kl=(kl+1)%8);v.kroki.value=gfx>.75?16:gfx>.55?11:7;pass(pp.prom,bv);rozmyj(bv,b2,1.);
 const dof=gfx>.5;if(dof){pp.down.uniforms.t.value=rt.texture;pass(pp.down,bs);rozmyj(bs,b2,1.);}
 const f=pp.final.uniforms;f.t.value=rt.texture;f.tB.value=b1.texture;f.tR.value=b3.texture;f.tV.value=bv.texture;f.tS.value=bs.texture;f.tD.value=D;f.dof.value=dof?1:0;f.foc.value=camera.position.distanceTo(disc.position);f.moc.value=discMat.uniforms.moc.value;f.ray.value=1.1*sm(-.6,.1,1-Math.hypot(sx-.5,sy-.5)*.9);gv.copy(disc.position).project(camera);f.ctr.value.set(clamp(gv.x*.5+.5,.2,.8),clamp(gv.y*.5+.56,.3,.75));f.mb.value=calm?0:st.mode==='fly'?clamp(st.v/16,0,1.1)*(camera.aspect<1?.060:.040):0;f.time.value=U.time.value%10;pass(pp.final,null)}
let last=0,fr=[],frozen=false;
function loop(now){requestAnimationFrame(loop);if(frozen)return;let dt=Math.min(.05,(now-last)/1000);const real=now-last;last=now;tick(dt);
 if(st.mode==='fly'||st.mode==='ready'){fr.push(real);if(fr.length>=40){fr.sort((a,b)=>a-b);const k=fr[20];fr=[];if(k>20.5&&gfx>.36){gfx=Math.max(.36,gfx*(k>34?.70:.85));kw()}}}}
function kw(){pr=Math.max(.55,Math.min(devicePixelRatio||1,1.35)*Math.sqrt(gfx));for(const x of lawn)x.geometry.instanceCount=x.userData.n*lerp(.35,1,gfx)|0;size()}
function sim(dt){U.time.value+=dt*st.ts;let g=dt*st.ts;while(g>1e-6){const d=Math.min(g,1/120);step(d);g-=d}view(dt)}
function tick(dt){sim(dt);Z.speed(st.mode==='fly'?st.v*.9:0);draw()}
document.addEventListener('visibilitychange',()=>{last=performance.now();fr=[]});
window.GRA={dysk,DYSKI,get dy(){return dy},st,tick,sim,rzut,znowu,dolek,linia,zasieg,mocKosza,celuj,ustaw,get W(){return W},freeze:v=>frozen=v,info:()=>({pr,gfx,tri:R.__tri})};
start().catch(e=>{console.error(e);$('tt').textContent=R?'Nie udało się wczytać gry. Odśwież stronę.':'Ta przeglądarka nie obsługuje grafiki 3D (WebGL 2).'});
