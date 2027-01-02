// Jednostki świata: metry. Stan wizualny należy do bieżącego dołka.
export function pajeczyny(T,disc,web,webs){
 const pos=web.geometry.attributes.position,rest=pos.array.slice();
 const strands=5,steps=14;
 const geo=new T.BufferGeometry(),buf=new T.BufferAttribute(new Float32Array(strands*steps*6),3);
 geo.setAttribute('position',buf);
 const mat=new T.LineBasicMaterial({color:0xfff1cc,transparent:true,opacity:.8,depthWrite:false});
 const threads=new T.LineSegments(geo,mat);
 threads.visible=false;threads.frustumCulled=false;disc.add(threads);
 let age=9,side=1,lastSpeed=0;
 function clear(){age=9;threads.visible=false}
 function reset(){
  clear();pos.array.set(rest);pos.needsUpdate=true;
  for(const w of webs)w.hit=null;
 }
 function cross(ax,ay,az,s){
  if(s.y<=ay)return;
  for(const w of webs){
   if(w.hit||ay>w.d+.04||s.y<w.d-.04)continue;
   // Intersect the swept centre with the slightly tilted, swaying web.
   const sway=.013*Math.sin(w.time*2.15+w.x*4);
   const t=(w.d-sway+.101*(az-w.y)-ay)/(s.y-ay-.101*(s.z-az));
   if(!(t>=0&&t<=1))continue;
   const x=ax+(s.x-ax)*t,y=az+(s.z-az)*t;
   const dy=(y-w.y)/.198;
   if(Math.abs(dy)>1||Math.abs(x-w.x)>w.size*Math.sqrt(1-dy*dy)+.105)continue;
   w.hit={x,y,elapsed:0};
   age=0;lastSpeed=s.v;side=x>w.x?-1:1;
  }
 }
 function update(dt,s,time,hide){
  for(const w of webs){
   w.time=time;
   const h=w.hit;
   if(!h||h.elapsed>.44)continue;
   h.elapsed+=dt;
   const t=Math.min(1,h.elapsed/.44);
   const spring=1-Math.exp(-6*t)*Math.cos(11*t);
   for(let j=w.start;j<w.end;j+=6){
    const dx=(rest[j]+rest[j+3])*.5-h.x,dy=(rest[j+1]+rest[j+4])*.5-h.y;
    const r=Math.hypot(dx,dy*1.65);
    if(r>.21)continue;
    const pull=spring*Math.max(0,1-r/.21);
    for(const k of [j,j+3]){
     const loose=r<.113;
     const a=loose?j:k;
     pos.array[k]=rest[a]+pull*(dx<0?-.108:.108);
     pos.array[k+1]=rest[a+1]+pull*(dy*.35-.018);
     pos.array[k+2]=rest[a+2]-.15*Math.sin(t*Math.PI)*pull;
    }
   }
   pos.needsUpdate=true;
  }
  if(age>2.65||hide||s.mode!=='fly'){threads.visible=false;return}
  age+=dt*(.76+s.v*.016)+Math.max(0,s.v-lastSpeed)*.12;lastSpeed=s.v;
  threads.visible=true;
  let n=0;
  for(let i=0;i<strands;i++){
   const off=Math.max(0,age-.72-.42*i);
   if(off>.21)continue;
   const a=side*(.06+i*.095+.035*Math.sin(time*8+i));
   const phase=time*(14+i)+i*4.3;
   for(let j=0;j<=steps;j++){
    const u=j/steps;
    const x=Math.sin(a)*.0996+u*(.012*Math.sin(phase-u*7)+side*.009)+side*off*.26;
    const y=.004+u*(.025+i*.005+.009*Math.sin(phase-u*6))+.01*Math.sin(u*3.14)+off*.46;
    const z=-.0996*Math.cos(a)+u*(.037+i*.004)+off*.42;
    if(j)buf.setXYZ(n++,x,y,z);
    if(j<steps)buf.setXYZ(n++,x,y,z);
   }
  }
  geo.setDrawRange(0,n);buf.needsUpdate=true;
 }
 reset();
 return {cross,update,clear,reset,dispose(){disc.remove(threads);mat.dispose();geo.dispose()}};
}
