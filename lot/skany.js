// Poly Haven, CC0 https://polyhaven.com/a/ + each id below.
// pine_tree_01 (trunk A), tree_stump_01, tree_stump_02, rock_moss_set_01,
// moss_01, leaves_forest_ground. Blender 4.3 decimation with source UVs.
// One 3x2 atlas, 512px per cell. Positions and UVs are unsigned 16-bit
// little-endian fractions of each mesh's bounding box, followed by indices.
import data from './siatki16.js';
import atlas from './atlas16.js';
import leaves from './opad16.js';
const unpack=s=>new Uint16Array(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer);
const scans=data.map(([lo,range,p,i])=>({
 p:Float32Array.from(unpack(p),(n,k)=>lo[k%5]+range[k%5]*n/65535),idx:unpack(i)
}));
function texture(T,s){
 const tex=new T.TextureLoader().load('data:image/webp;base64,'+s);
 tex.flipY=false;
 return tex;
}
export function opad(T){
 const t=texture(T,leaves);
 t.wrapS=t.wrapT=T.RepeatWrapping;
 return t;
}
export function skany(T,S,U,world,cx,gz,length,crown,shadow){
 const map=texture(T,atlas),groups=[];
 let seed=672;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mat=new T.ShaderMaterial({uniforms:{...U,atlas16:{value:map}},side:T.DoubleSide,
 vertexShader:S.COMMON+`varying vec3 w,n;varying vec2 st;varying float direct;
 void main(){
  w=position;n=normal;st=uv;
  direct=sunVis(w+normal*.05);
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
 }`,
 fragmentShader:S.COMMON+`varying vec3 w,n;varying vec2 st;varying float direct;
 uniform sampler2D atlas16;
 void main(){
  vec4 a=texture2D(atlas16,st);
  if(a.a<.39)discard;
  vec3 N=normalize(n);
  float ht=max(0.,w.y-g0(w.xz));
  vec3 albedo=pow(a.rgb,vec3(2.15));
  float lit=max(dot(N,sun),0.);
  vec3 ambient=vec3(.29,.34,.39)+light(w.xz)*.55;
  if(ht<2.)ambient*=mix(max(vec3(.54),forestGI(w.xz).rgb),vec3(1.),smoothstep(.15,2.,ht));
  vec3 c=albedo*(ambient+kolSun*direct*(.46+lit*4.85));
  c*=.53+.47*smoothstep(.0,.21,ht);
  gl_FragColor=vec4(fogged(c,w),1.);
 }`});
 // The existing Polana shadow pass stores world height in red.
 const depth=new T.ShaderMaterial({uniforms:{sun:U.sun,gajZ:U.gajZ},side:T.DoubleSide,
 vertexShader:`uniform vec3 sun;uniform float gajZ;
 void main(){
  vec2 q=position.xz-sun.xz*position.y/sun.y;
  gl_Position=vec4((q.x-2.)/11.,(q.y-gajZ)/19.,1.-(position.y+4.)/8.,1.);
 }`,fragmentShader:'void main(){gl_FragColor=vec4(1.-gl_FragCoord.z,0.,0.,1.);}'});
 // Retain the lightweight needle crowns. Reuse their buffers and wind shader.
 for(let start=0;start<length;start+=12){
  const pos=[],uv=[],ids=[];
  function place(id,x,y,scale,angle,offset){
   const {p,idx}=scans[id],base=pos.length/3,cell=Math.min(id,3)+(id>=6?1:0);
   const c=Math.cos(angle)*scale,s=Math.sin(angle)*scale,h=gz(x,y)+offset;
   for(let j=0;j<p.length;j+=5){
    const X=x+p[j]*c+p[j+2]*s,Z=-y-p[j]*s+p[j+2]*c;
    // Fit only the foot of the scan to the local slope.
    const blend=id<3?1-T.MathUtils.smoothstep(p[j+1],.01,.26):0;
    const foot=blend*(gz(X,-Z)+offset-h);
    pos.push(X,h+p[j+1]*scale+foot,Z);
    uv.push((cell%3+.002+.996*p[j+3])/3,(Math.floor(cell/3)+.002+.996*p[j+4])/2);
   }
   for(const i of idx)ids.push(i+base);
  }
  const sign=start%24?1:-1,d=start+6+r()*3,X=cx(d)+sign*(3.25+r()*1.7);
  const a=r()*6.28,size=.69+.22*r();
  place(0,X,d,size,a,-.11);
  const top=new T.InstancedMesh(crown.geo,crown.mat,1);
  const o=new T.Object3D();
  o.position.set(X,gz(X,d)+8.7*size,-d);o.scale.set(3.2*size,4.1*size,3.2*size);
  o.rotation.y=a;o.updateMatrix();top.setMatrixAt(0,o.matrix);world.add(top);
  for(let k=0;k<3;k++){
   const y=start+[3.7,6.6,10.5][k]+r()*.65,side=k===1?-sign:sign;
   const x=cx(y)+side*(1.72+r()*.68);
   const stump=k===0||k===1&&r()>.52;
   const scale=stump?.85+.45*r():.32+.19*r();
   place(stump?1+(r()>.5?1:0):3+Math.floor(r()*3),x,y,scale,r()*6.28,stump?-.044:-.088);
   for(let j=0;j<3;j++){
    const u=x-side*(.41+.34*r()),v=y+r()-.5;
    place(3+Math.floor(3*r()),u,v,.06+.11*r(),r()*6.28,-.022);
    for(let m=0;m<14;m++){
     place(6+m%3,u+(r()-.5)*.24,v+(r()-.5)*.23,1.1+1.6*r(),r()*6.28,-.003);
    }
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(ids);g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,mat);mesh.userData.moja=true;world.add(mesh);
  const caster=new T.Mesh(g,depth);
  caster.frustumCulled=false;shadow.add(caster);
  groups.push({mesh,top,caster,mid:start+6});
 }
 return {update(z,q){for(const x of groups){
   x.top.visible=x.mesh.visible=Math.abs(x.mid+z)<(q<.65?29:39);
   x.caster.visible=Math.abs(x.mid+z-9)<28;
  }},
 dispose(){map.dispose();mat.dispose();depth.dispose()}};
}
