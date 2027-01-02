// CC0: https://polyhaven.com/a/pine_tree_01 (Rob Tuytel, Rico Cilliers)
// Three sets of 24 radial sections, 18 samples per ring, centered on the local trunk.
const radii=atob('////jIyM/1j/LQAMDAz/////WnZrandqm///sQQAANHH/1Udi5V9aV1abqmwjUs1RJGkhWF2jIZ2YnB5k5iMenBqgIB8hIaHgH9yZXN+jpWTemxvd39+g4+FyquPdnhqdnFoaGdefpu0xNnTfHhrYmaLi5WSioRiY3h4fKaGfYB5XFlqf4+Oh3FXW2+ChImBTwAAAADV//8AAAAAkZGRT09Pjod3bm9weo+hppZsWWR+ipaXh4B7a2hpepOdl4VsX2N5iYyPin16cnF5gZCXjoB2bm9/jZeYjHx7dXd5gpGYj4B2b29/jpiaj313dHd8gpGYj4JxbXGBkpyZkXh9c3h8gI6VlYZ+e4B1n6lqjnp6bZt5gI9/i4qFfYVro6toc317YZp9hI1/Yo+DU4xWnl5wdH6NeJp+ho91a5ONXZFepXRzb3mHlpZ8g5J8dZ6aaIlll3dyXW17xIODg2uLiZWhgXt2a5RpUnRvuXl/f2+Pi5evjXJ3a4hjVrZcsHJ+g4WZmaNukXN7aY5tZLJar3F/c4idnadwknJ6ZotpU61Xm2h/dZGmp6d5lWR5XouTl6JokgBMpDg4ODg4OJeXl5eXAA7Iv2+E/+YlAAAAAGTj/zEAlJ2ATVVsnr6aQAgBZt+pVRBHtJ1yWkhMmbOspXpZRWVwYX6xc1pUXX+OqaByWmNmdI6Iho2OpqSSZE1XcpOclYx8cnVrZHeZjZGNiXVyb3uAhImCjIV0bWt3gpSWiXBtaHF+gomEgol3bmlwkJGLdV5ldpWOiIOEf3hzcH+HkIuLeWxzeoKDf36DhoR4a2+Fk46KfnR6fYaGgX2Agn94bW6LjYmJenV+cYeHgHt8h3Zze2OFhXl5gnN5ZYqJhoKEjHlueGqBe2loa4ViW3qBkg+cnJd9kG2Af2KQX7RWaXaHkwO1xLZupoV9hlWjNOVHjXN8bQ/aP+MCyK5ahVyZJ5g8hm9uYRvrE+QJ1bVSjnWiIJdVi2V+cTP/LsUgv61agmyOIIolgVSMeU7/S4g0RZVUf2yDPrpJ13KphYL/gGlfW6lkbWdzU6J52nqlq68Alk+AbI98TqNN9peHQnCsv8kRqV2KaWrAL880/YJ8Q3O92+kyy3h9RWm8KMgr+X9/F37Q8vkAzpCDT0+9bm5ucD4ryUS2tra2tra2bm5uLDZHYG6qrK+8TgAGcJ950okveFtTZ5PFvIZeYnlzaH6Zr56CdWFcerfDsYBxen9vbYabsaOAclxgc5ivmW9ugXpqc4+gpY9+bmpuf52mjm5reIJ6fYeen42ATlR9qI6GdVtkc4KAfn+PjoJmY2R0g5ycgG10g354fIWXmJd8XlhndJCblIF+f4J0ZXJ9k6OWb2psh52gh3Rze4OFdnZ+j5l7aWdqf5SWiHR1eYGBdXaGjJeAa2VtgpWhhXFxgISBdHJ9jZyFbmluhJaWgnV6e4eBeHyCi5qHa1lhdYGKjo2Ed3Fucn2WnJWCcldebneEhoiBeXFzeYaZoZeGdVZkZWx3uYx9en1/iY+ns6CTaVJHPDpM62Zob26BkqO1waGCjljNMiw+4Ftld3iUpr92hLuXgH6nZd23sUdbanacgr1EdqJne2KJhMBW4DZ7cYyokU5OT5hYZYlwdpyReD6fo7LTjWh0YHRRRHlgZ457y0eIrajgm1h9Y29sO9ROxIBvR1S/1dZ4yKWXfHCZKsA2rmxmSJ/Q1/U627J0iFad');
// CC0: https://ambientcg.com/a/Bark004 — photogrammetric displacement, Lennart Demes.
export function relief(T){
 const t=new T.TextureLoader().load('data:image/webp;base64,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0WvlBCeSk8a3S+I1dBsIwz0xfSsfo7I513PBNQ+Tnj1jJWam5gdphT98AAFA4UdbtcDNuJzEkF1jHkMEGwjBhNeUKrD4aoFqJI+VTiVJE3sCAuGIWoSu1QdbrGlTdA5Uqmv86SLe+c27G7MisM6OysZmkkPy8Q4Zm9r2nE6ubUuvzgFzPxokSXdI5OwKUIbf7o+6YMBZpx5XymXHSHwVut6t/oP1mOz/9B56Q0uzAMxAj7JfpGfm+mRXtCDdXORwwrmSJkFSiKpPPWDffhDh3JaQRSUuCe1oreVKwd+bClNzN99cCwZI0xSYTsZ8ma5Id1uOOtANKwT7LbB+gBiuYhcnVFrqfAPy31ELDU+M5YQ+MWRZUVChCqePkRhXLPwhJDCE1O+Hs+PvhpjvtNfuikQwfjSrys5lr7mdg4a5Fdrm2gJxI5vaQU12BKlu7frvy4cy3G5s3P3LihwaTRnA5AVHDypRxFkMWWnKhzFHLUVW901xOOsSQHBI3SWfFsJ/iuSjP48ltzwM8z2h4Omgu5RrZ2DJfxZu15GmWOX4jfhxPHM+YsoGZzapctpVEGBzT6GwIM3RDp4AzEyjR6fc0XI6SWxmWtAKt15F7OYYXUt7VStPlzF2DJCmHLs3+4T2uJUzRbWtjyWmAbQd7S5GuI7ORpQ+9djDxTZtv8sAyhm0uuKjAgLCCcCDKIxftaZH0XCaS0zNrzhXhtCm7Mr8iWxfVelFVp/qSxxPGxFPXVz/Tbf+J8HGQcvQs9DXQpWT03mvRFnP4KLYK8fOxN0lPbqxkuaiAjSON9AGdTLgm/AZvdWX6p/beTDccngxu097nVZweGui89cVrWlASA6zun46MzUaGI6a3choFABn8g4P70EKy1oA03GwbObc1NgeTnfdIC1v9vSkZb+7zUDHWhbT9a5c37n45XmsDJg0ETBHlCRGnxCwLBNjpKezhNRHynM3qkeW9VAn4tLNz6mXRZFxll605iNfzqxQhuauXfSCYEUa65P3OwbRdhG4aYgMm3yvC1qkfKzJ/C11GuguAtLPQouG0VHe/jjSFG3xBg67aY9gAABYTVAgBQEAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+Cjx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IlhNUCBDb3JlIDUuNS4wIj4KIDxyZGY6UkRGIHhtbG5zOnJkZj0iaHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyI+CiAgPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIvPgogPC9yZGY6UkRGPgo8L3g6eG1wbWV0YT4KPD94cGFja2V0IGVuZD0iciI/PgA=');
 t.wrapS=t.wrapT=T.RepeatWrapping;
 return t;
}

export function rozwin(T,d,k){
 const V=T.Vector3,wood=d.b.attributes.position,leaf=d.lb.attributes.position;
 const get=(a,i)=>new V().fromBufferAttribute(a,i);
 // Preserve centreline, taper, branch joins and the collision envelope.
 for(let i=0;i<13;i++){
  const c=new V();
  for(let j=0;j<18;j++)c.add(get(wood,19*i+j));
  c.multiplyScalar(1/18);
  const h=Math.min(23,Math.max(0,Math.round(c.y*5)));
  for(let j=0;j<=18;j++){
   const ix=19*i+j,p=get(wood,ix);
   const r=radii.charCodeAt(432*(k%3)+18*h+(j+k*5)%18);
   p.lerp(c,(128-r)/720*Math.min(1,(13-i)/3));
   wood.setXYZ(ix,p.x,p.y,p.z);
  }
 }
 // Grow forked shoots from actual branch vertices to alternating leaf clusters.
 const pos=[],norm=[],uv=[],idx=[],lp=[],ln=[],lu=[],li=[];
 function stem(a,b,r){
  const dir=b.clone().sub(a).normalize(),u=new V(-dir.z,0,dir.x).normalize(),v=dir.clone().cross(u);
  const start=pos.length/3;
  for(let j=0;j<=4;j++){
   const t=j*Math.PI/2,n=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t));
   for(const [p,s] of [[a,1],[b,.42]]){
    pos.push(...p.clone().addScaledVector(n,r*s).toArray());norm.push(...n.toArray());uv.push(j*.035,s);
   }
   const i=start+2*j;
   if(j<4)idx.push(i,i+2,i+1,i+1,i+2,i+3);
  }
 }
 for(let i=0;i+5<leaf.count;i+=12){
  const tip=get(leaf,i+2).lerp(get(leaf,i+3),.5);
  if(tip.y<3.6)continue;
  let a,best=Infinity;
  for(let j=0;j<wood.count;j++){
   const p=get(wood,j),dist=p.distanceToSquared(tip);
   if(dist<best){a=p;best=dist}
  }
  if(best<.01||best>6)continue;
  const bend=a.clone().lerp(tip,.57);bend.y-=.11;
  stem(a,bend,.026);stem(bend,tip,.014);
  const theta=i*2.399+k,side=new V(Math.cos(theta),.28,Math.sin(theta));
  const end=bend.clone().addScaledVector(side,.54);
  stem(bend,end,.012);
  // Two inclined sprays with a common attachment, lifted midrib and drooping tips.
  for(const sign of [-1,1]){
   const base=lp.length/3,across=new V(-side.z,sign*.55,side.x);
   for(let j=0;j<6;j++){
    const f=Math.floor(j/2)-1,t=j%2;
    const p=end.clone().addScaledVector(side,(t-.32)*.76).addScaledVector(across,f*.36);
    p.y+=.21*t*sign-.16*f*f;
    lp.push(...p.toArray());ln.push(...new V(side.x+f*.42,.62+sign*.25,side.z).normalize().toArray());
    const tc=d.lb.attributes.uv;lu.push(tc.getX(i+j),tc.getY(i+j));
   }
   for(let j=0;j<4;j+=2){const n=base+j;li.push(n,n+1,n+2,n+2,n+1,n+3)}
  }
 }
 function append(g,p,n,u,id){
  const offset=g.attributes.position.count;
  for(const [name,data,size] of [['position',p,3],['normal',n,3],['uv',u,2]]){
   const old=g.attributes[name],arr=new Float32Array(old.count*size+data.length);
   for(let j=0;j<old.count;j++){
    arr[j*size]=old.getX(j);arr[j*size+1]=old.getY(j);
    if(size===3)arr[j*size+2]=old.getZ(j);
   }
   arr.set(data,old.count*size);g.setAttribute(name,new T.BufferAttribute(arr,size));
  }
  g.setIndex([...g.index.array,...id.map(x=>offset+x)]);
 }
 append(d.b,pos,norm,uv,idx);append(d.lb,lp,ln,lu,li);
}

// One light-space height map per hole. No additional pass during flight.
export function cienie(T,R,world,m,U){
 const prev=U.tKor.value;
 const target=prev?.userData.target||new T.WebGLRenderTarget(1024,2048,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 if(!prev){
  U.tKor.value=target.texture;
  Object.defineProperty(target.texture.userData,'target',{value:target});
 }
 const scene=new T.Scene(),camera=new T.Camera();
 const mk=leaves=>new T.ShaderMaterial({
  uniforms:{sun:U.sun,lsz:U.lsz,ln:U.ln,atlas:m.card.uniforms.tLeaf},
  side:T.DoubleSide,
  vertexShader:`uniform vec3 sun;uniform float lsz,ln; varying vec2 tc;
   void main(){
    vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
    vec2 q=p.xz-sun.xz*p.y/sun.y;
    tc=uv;
    gl_Position=vec4(q.x/lsz,2.*(12.-q.y)/ln-1.,1.-(p.y+12.)/32.,1.);
   }`,
  fragmentShader:`varying vec2 tc;uniform sampler2D atlas;
   void main(){
    ${leaves?'if(texture2D(atlas,tc).a<.45)discard;':''}
    gl_FragColor=vec4(1.-gl_FragCoord.z,${leaves?'.62':'1.'},0.,1.);
   }`
 });
 const bark=mk(false),cards=mk(true),single=mk(true);

 for(const x of world.children){
  if(x.userData.crown18==="leaf")single.uniforms.atlas=x.material.uniforms.atlas;
  if(!x.userData.crown18&&x.material!==m.card&&x.material!==m.bark)continue;
  const mesh=new T.InstancedMesh(x.geometry,x.userData.crown18==="leaf"?single:x.material===m.card?cards:bark,x.count);
  mesh.instanceMatrix=x.instanceMatrix;mesh.frustumCulled=false;scene.add(mesh);
 }
 const old=R.getRenderTarget(),color=R.getClearColor(new T.Color()),alpha=R.getClearAlpha();
 try{
  R.setRenderTarget(target);R.setClearColor(0,0);R.clear();R.render(scene,camera);
 }finally{
  R.setRenderTarget(old);R.setClearColor(color,alpha);
  scene.children.forEach(x=>x.dispose());bark.dispose();cards.dispose();single.dispose();
 }
}
// Keep the scanned cross sections. On Polana, align the playable part of
// each close trunk to the vertical cylinders already stored in dolek0.
export function pnie(T,models,course){
 const V=T.Vector3;
 return models.map((model,k)=>{
  const tree=course.las.find(t=>t[5]===k&&t[6]&&course.kol.some(c=>c[7]==='pien'&&c[0]===t[0]&&c[2]===t[2]));
  if(!tree)return model;
  const hit=course.kol.find(c=>c[7]==='pien'&&c[0]===tree[0]&&c[2]===tree[2]);
  const radius=hit[6]/tree[3],g=model.b.clone(),leaves=model.lb.clone(),p=g.attributes.position;
  const rings=Array.from({length:19},(_,i)=>{
   const center=new V();
   for(let j=0;j<18;j++)center.add(new V().fromBufferAttribute(p,i*19+j));
   center.multiplyScalar(1/18);
   const shift=center.clone().setY(0).multiplyScalar(1-T.MathUtils.smoothstep(center.y,2.65,5.25));
   return {center,shift};
  });
  // Shift branch attachments and leaf clusters along with the stem.
  for(const a of [p,leaves.attributes.position]){
   for(let i=0;i<a.count;i++){
    const v=new V().fromBufferAttribute(a,i);
    if(v.y>5.5)continue;
    const j=rings.findIndex(r=>r.center.y>=v.y);
    if(j<0)continue;
    const hi=rings[j],lo=rings[Math.max(0,j-1)];
    const s=j?(v.y-lo.center.y)/(hi.center.y-lo.center.y):0;
    v.sub(lo.shift.clone().lerp(hi.shift,s));
    if(a===p&&i<19*14){
     const layer=Math.floor(i/19),r=rings[layer];
     const radial=new V().fromBufferAttribute(model.b.attributes.position,i).sub(r.center).setY(0);
     const delta=T.MathUtils.clamp(radial.length()-radius,-.029,.029);
     const target=radius+delta*.54+.18*Math.exp(-2.3*Math.max(0,v.y));
     const w=1-T.MathUtils.smoothstep(v.y,2.65,4.2);
     v.lerp(radial.setLength(target).setY(v.y),w);
    }
    a.setXYZ(i,v.x,v.y,v.z);
   }
  }
  const pos=[],ns=[],uv=[],ids=[];
  function limb(path,radii,phase){
   const start=pos.length/3,steps=8;
   for(let i=0;i<path.length;i++){
    const axis=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize();
    const u=new V(-axis.z,0,axis.x).normalize(),v=axis.clone().cross(u);
    for(let j=0;j<=steps;j++){
     const a=j*Math.PI/4,n=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
     const x=path[i].clone().addScaledVector(n,radii[i]*(1+.105*Math.cos(3*a+phase)));
     if(i===path.length-1)x.addScaledVector(axis,radii[i]*.62*Math.sin(3*a+phase));
     pos.push(...x.toArray());ns.push(...n.toArray());uv.push(j/steps*.39,i*.29);
     const id=start+i*9+j;
     if(i&&j)ids.push(id-10,id-9,id,id-10,id,id-1);
    }
   }
   const end=pos.length/3-9;
   for(let j=1;j<7;j++)ids.push(end,end+j,end+j+1);
  }
  // Old broken leaders and dead lateral shoots above the throwing line.
  for(let i=0;i<3;i++){
   const a=k*1.78+i*2.39,c=rings[12+i*2];
   const root=c.center.clone().sub(c.shift),dir=new V(Math.cos(a),0,Math.sin(a));
   const side=new V(-dir.z,0,dir.x),pt=(x,y,z)=>root.clone().addScaledVector(dir,x).addScaledVector(side,z).add(new V(0,y,0));
   const fork=pt(.42,.54,.055),long=i===1||k%2===0&&i===0;
   if(long){
    limb([root,pt(.24,.18,0),fork,pt(.60,1.10,-.04),pt(.89,1.65,.08),pt(.94,2.07,.06)],[.135,.111,.084,.066,.044,.023],a);
    limb([fork,pt(.69,.72,.24),pt(1.05,.81,.38),pt(1.27,1.12,.33)],[.054,.033,.019,.005],a+.9);
   }else limb([root,pt(.22,.09,.02),pt(.36+.06*i,.16,-.02)],[.105,.075,.039],a);
  }
  const offset=p.count;
  for(const [name,extra] of [['position',pos],['normal',ns],['uv',uv]]){
   const attr=g.attributes[name],arr=new Float32Array(attr.array.length+extra.length);
   arr.set(attr.array);arr.set(extra,attr.array.length);g.setAttribute(name,new T.BufferAttribute(arr,attr.itemSize));
  }
  g.setIndex([...g.index.array,...ids.map(i=>i+offset)]);
  for(const mesh of [g,leaves]){mesh.computeBoundingSphere();mesh.computeBoundingBox()}
  return {...model,b:g,lb:leaves};
 });
}
