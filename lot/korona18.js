import packed from './konary18.js';
const unpack=s=>new Uint16Array(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer);
const positions=s=>Float32Array.from(unpack(s),n=>n/3000-8);

// The first Polana tree. Coordinates are local to variant 3, not world space.
export async function listki18(T){
 const {color,surface}=await import('./nerwy18.js');
 const load=s=>new T.TextureLoader().loadAsync('data:image/webp;base64,'+s);
 const [base,detail]=await Promise.all([load(color),load(surface)]);
 base.colorSpace=T.SRGBColorSpace;
 base.anisotropy=detail.anisotropy=2;
 return {atlas:{value:base},veins:{value:detail}};
}
export function korona18(T,S,U,{atlas,veins},old){
 const V=T.Vector3;
 const wood=new T.BufferGeometry();
 wood.setAttribute('position',new T.BufferAttribute(positions(packed[0]),3));
 wood.setIndex(new T.BufferAttribute(unpack(packed[1]),1));
 wood.computeVertexNormals();
 const shoots=positions(packed[2]),xyz=[],uv=[],faces=[],flex=[];
 let seed=1805;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let j=0;j<shoots.length;j+=6){
  const a=new V().fromArray(shoots,j),b=new V().fromArray(shoots,j+3);
  const theta=Math.atan2(b.z-a.z,b.x-a.x);
  const count=9+Math.floor(rnd()*5);
  for(let k=0;k<count;k++){
   const t=(k+.5)/count,base=a.clone().lerp(b,t);
   const angle=theta+(k%2?1:-1)*(.57+rnd()*.95)*(k===count-1?.16:1);
   const along=new V(Math.cos(angle),rnd()*.94-.46,Math.sin(angle)).normalize();
   const side=new V(-Math.sin(angle),0,Math.cos(angle)).applyAxisAngle(along,rnd()*1.7-.85);
   const up=side.clone().cross(along).normalize();
   const len=.116+rnd()*.103,width=len*(.36+rnd()*.12),index=xyz.length/3,phase=rnd();
   const chance=rnd(),tile=chance<.44?0:chance<.85?1:chance<.978?2:3;
   const cellX=(tile%2)*.5,cellY=tile<2?.5:0;
   const petiole=[.081,-.048,.053,-.035][tile];
   // Fold along the midrib, then curl the tip away from the stem.
   for(const v of [0,.49,1])for(const u of [-1,0,1]){
    const p=base.clone().addScaledVector(along,len*v).addScaledVector(side,(u-2*petiole*(1-v))*width)
     .addScaledVector(up,len*(Math.abs(u)*.10*v-.19*v*v));
    xyz.push(p.x,p.y,p.z);uv.push(cellX+.25+.248*u,cellY+.009+.486*v);
    flex.push(v,phase);
   }
   for(const n of [0,1,3,4]){
    const i=index+n;faces.push(i,i+1,i+3,i+3,i+1,i+4);
   }
  }
 }
 const leaves=new T.BufferGeometry();
 leaves.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 leaves.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 leaves.setAttribute('flex',new T.Float32BufferAttribute(flex,2));
 leaves.setIndex(faces);leaves.computeVertexNormals();
 // Retain the high crown, replacing lower billboard clusters with folded leaves.
 const upper=old.clone(),keep=[],p=old.attributes.position;
 for(let i=0;i<old.index.count;i+=12){
  const group=old.index.array.subarray(i,i+12);
  let y=0;for(const v of group)y+=p.getY(v);
  if(y/group.length>8.35)keep.push(...group);
 }
 upper.setIndex(keep);
 function material(leaf){
  return new T.ShaderMaterial({side:T.DoubleSide,alphaToCoverage:leaf,
   uniforms:{...U,atlas,veins},defines:leaf?{SPRING_LEAF:1}:{},
   vertexShader:S.COMMON+`
    varying vec3 pointW,N;varying vec2 st;varying float shade,tone;
    #ifdef SPRING_LEAF
    attribute vec2 flex;
    #endif
    void main(){
     vec3 w=(instanceMatrix*vec4(position,1.)).xyz;
     N=normalize(mat3(instanceMatrix)*normal);
     float gust=podmuch(w.xz);
     float r=length(position.xz);
     float bend=smoothstep(.22,3.8,r)*(.036+.085*gust);
     w.xz+=bend*vec2(sin(1.47*time+.44*w.z),.62*cos(1.16*time+.54*w.x));
     w.y+=bend*.43*sin(2.15*time+w.x+.37*w.z);
     tone=.5;st=uv;
     #ifdef SPRING_LEAF
      tone=flex.y;
      float flutter=sin(time*(4.4+tone*2.7)+tone*31.+w.z);
      w+=N*flutter*flex.x*(.009+.033*gust);
      N=normalize(N+vec3(.21,-.06,.08)*flutter*flex.x);
     #endif
     pointW=w;shade=sunVis(w+sun*.11);
     gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
    }`,
   fragmentShader:S.COMMON+`
    uniform sampler2D atlas,veins;varying vec3 pointW,N;varying vec2 st;varying float shade,tone;
    void main(){
     vec3 n=normalize(N);
     #ifdef SPRING_LEAF
      vec4 tex=texture2D(atlas,st);
      vec3 detail=texture2D(veins,st).rgb;
      vec3 dx=dFdx(pointW),dy=dFdy(pointW);
      vec2 ux=dFdx(st),uy=dFdy(st);
      float alpha=clamp((tex.a-.35)/max(fwidth(tex.a),.045)+.5,0.,1.);
      if(alpha<.04)discard;
      // Surface normal and roughness from the same leaf as the color mask.
      vec3 T=dy*ux.y-dx*uy.y,B=dx*uy.x-dy*ux.x;
      float parity=sign(ux.y*uy.x-ux.x*uy.y);
      vec2 slope=detail.rg*2.-1.;
      vec3 relief=(T*slope.x+B*slope.y)*parity;
      n=normalize(n+relief*(.86*inversesqrt(max(1.e-18,max(dot(T,T),dot(B,B))))));
      vec3 V=normalize(cam-pointW);
      if(dot(n,V)<0.)n=-n;
      float facing=dot(n,sun),back=pow(max(0.,dot(-V,sun)),3.);
      float thin=clamp(.85+.5*(tex.g-tex.r)-.42*length(slope),.36,1.);
      vec3 base=tex.rgb*mix(vec3(.54,.65,.59),vec3(1.02,1.08,.82),tone);
      vec3 c=base*(vec3(.29,.40,.34)+kolSun*shade*(.31+max(facing,0.)*1.65));
      // Diffuse transmission on the underside and a narrow waxy highlight.
      float tr=(.23+max(-facing,0.)+1.65*back)*(1.-smoothstep(-.05,.48,facing));
      c+=pow(base,vec3(.76))*vec3(1.03,1.08,.42)*thin*tr*(.13+.92*shade);
      float glint=pow(max(0.,dot(reflect(-sun,n),V)),mix(55.,14.,detail.b));
      c+=kolSun*shade*glint*(.16-.11*detail.b)*max(0.,facing);
     #else
      float alpha=1.;
      vec3 c=vec3(.106,.052,.022)*(.36+kolSun*shade*(.42+2.55*max(0.,dot(n,sun))));
     #endif
     gl_FragColor=vec4(fogged(c,pointW),alpha);
    }`});
 }
 return {wood,leaves,upper,woodMat:material(false),leafMat:material(true)};
}
