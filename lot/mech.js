// Niskie płaty na ściółce, bez barwienia kory.
export function mech(T,S,mat){
 const material=mat({
  vert:`attribute float ton;varying float barwa;varying vec3 wp;
   void main(){
    wp=position;barwa=ton;
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
  frag:S.COMMON+`varying float barwa;varying vec3 wp;
   void main(){
    vec2 p=wp.xz;
    float plama=zn(p*12.)*.55+zn(p*37.)*.3+zn(p*95.)*.15;
    float drobne=zn(p*330.);
    float maska=barwa*.56+plama*.72+drobne*.17;
    if(maska<.50)discard;
    float q=clamp(.36*barwa+.43*plama+.48*drobne,0.,1.);
    vec3 t=mix(vec3(.026,.039,.006),vec3(.32,.445,.062),q*q);
    float sv=sunVis(wp);
    vec3 c=t*(vec3(.74,.87,.55)+kolSun*sv*(.63+q*1.25));
    gl_FragColor=vec4(fogged(c,wp),1.);
   }`
 },{side:T.DoubleSide});
 return (world,trees,ground)=>{
  const groups=new Map();
  for(const [x,,z,,,,r] of trees){
   const key=Math.floor(-z/4)*4+2;
   if(!groups.has(key))groups.set(key,{p:[],k:[],idx:[]});
   const {p,k,idx}=groups.get(key);
   let seed=(x*39231+z*19337)|0;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const a=rand()*6.28;
   for(let j=0;j<4;j++){
    const b=a+j*1.51+rand()*.65,d=r+.13+rand()*.24;
    const X=x+d*Math.cos(b),Z=z+d*Math.sin(b);
    const start=k.length,w=.24+.29*rand(),h=.12+.14*rand();
    for(let i=0;i<=8;i++)for(let l=0;l<=6;l++){
     const u=i/4-1,v=l/3-1,t=Math.max(0,1-u*u-v*v);
     const px=X+w*u*Math.sin(b)+h*v*Math.cos(b),pz=Z-w*u*Math.cos(b)+h*v*Math.sin(b);
     const py=ground(px,-pz)-.006+t*(.068+.028*rand());
     const n=k.length;p.push(px,py,pz);k.push(t);
     if(l&&i)idx.push(n-8,n-1,n,n-8,n,n-7);
    }
    // Drobne pędy między nierównymi brzegami płatu.
    for(let i=0;i<42;i++){
     const n=start+8+Math.floor(rand()*7)*7+Math.floor(rand()*5);
     if(k[n]<.48)continue;
     const px=p[3*n]+(rand()-.5)*.064,pz=p[3*n+2]+(rand()-.5)*.062;
     const y=ground(px,-pz),m=k.length;
     p.push(px-.005,y,pz,px+.005,y,pz+.004,px+.006,y+.069+rand()*.035,pz-.004);
     k.push(.31,.38,1.16);idx.push(m,m+1,m+2);
    }
   }
  }
  for(const [key,{p,k,idx}] of groups){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('ton',new T.Float32BufferAttribute(k,1));geo.setIndex(idx);
   const mesh=new T.Mesh(geo,material);
   mesh.userData.mech=key;mesh.userData.moja=true;world.add(mesh);
  }
 };
}
