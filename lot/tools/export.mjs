import * as T from '../three/three.module.min.js';import {pnie,rozwin} from '../korony.js';import fs from 'node:fs'; const read=n=>JSON.parse(fs.readFileSync('lot/'+n+'.json'))[0]; const w=read('dolek0');const bin=(s,C)=>new C(Uint8Array.from(Buffer.from(s,'base64')).buffer);
function geo(d){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(bin(d.pos,Float32Array),3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(bin(d.nrm,Int8Array),4),3,0,true));g.setAttribute('uv',new T.BufferAttribute(bin(d.uv,Float32Array),2));g.setIndex(new T.BufferAttribute(bin(d.idx,Uint32Array),1));return g}
let models=read('modele').drzewa.map(d=>({b:geo(d.bliskie),lb:geo(d.lb)}));models.forEach((d,k)=>rozwin(T,d,k));let out=pnie(T,models,w)
globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){}}),createElement:()=>({getContext:()=>({beginPath(){},moveTo(){},lineTo(){},stroke(){}})})};
import {polana} from '../polana.js';
import * as S from '../shadery.js';
const cx=y=>2.1*Math.sin(y/21)*Math.min(1,Math.max(0,y/25)),gz=(x,y)=>.22*Math.sin(x*.31+y*.17)+.12*Math.sin(y*.43-x*.5)+.05*Math.max(0,Math.abs(x-cx(y))-3);
const world=new T.Group(),U={gajZ:{value:0},time:{value:0},tGaj:{value:null},gaj:{value:0}};
polana(T,S,U,world,w.las,cx,gz,out,null,150);
const write=(name,g)=>{fs.writeFileSync(process.env.BAKE+'/'+name+'.p',Buffer.from(g.attributes.position.array.buffer));fs.writeFileSync(process.env.BAKE+'/'+name+'.i',Buffer.from(new Uint32Array(g.index.array).buffer))};
const instances=[];
for(const [k,d] of out.entries()){
 const raw=read('modele').drzewa[k];
 for(const [suffix,tree,leaf] of [['near',d.b,d.lb],['far',geo(raw.dalekie),geo(raw.ld)]]){
  write('wood'+k+suffix,tree);write('leaf'+k+suffix,leaf);
 }
}
for(const [x,y,z,s,a,k,b] of w.las)instances.push([k+(b?'near':'far'),x,-z,y,s,a]);
let j=0;
for(const m of world.children)if(m.material.uniforms.atlas16||!m.isInstancedMesh)write('floor'+j++,m.geometry);
fs.writeFileSync(process.env.BAKE+'/inst.json',JSON.stringify(instances));
