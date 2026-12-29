// Wspolny kod: teren, slonce policzone promieniami w Blenderze, tlo lasu i mgla
export const COMMON=`
uniform sampler2D tPano,tLight; uniform vec3 cam,sun,disc,kolSun; uniform float time,ln,jes,wiatr; uniform vec4 tor,ter;
float cxf(float y){return (tor.x*sin(y/tor.y)+tor.z*sin(y/tor.w))*clamp(y/25.,0.,1.);}
float g0(vec2 p){float x=p.x,y=-p.y;return .22*sin(x*.31+y*.17)+.12*sin(y*.43-x*.5)+.05*clamp(abs(x-cxf(y))-3.,0.,22.)+ter.x*sin(y/ter.y);}
float gz(vec2 p){float q=(-p.y-ter.z+.35*sin(p.x*.7))/1.75;q*=q;return g0(p)-ter.w*exp(-min(q*q,40.));}
vec3 light(vec2 p){vec2 u=vec2((p.x+20.)/40.,(-p.y+12.)/ln);vec3 l=textureLod(tLight,clamp(u,vec2(.004),vec2(.996)),0.).rgb;float e=smoothstep(.0,.06,u.x)*smoothstep(1.,.94,u.x)*smoothstep(1.,.96,u.y)*smoothstep(0.,.03,u.y);return mix(vec3(.24,.25,.19),l,e);}
// czy slonce dochodzi do punktu: idziemy wzdluz promienia az do ziemi i czytamy policzony tam cien
float sunVis(vec3 w){float h=max(w.y-g0(w.xz),0.);vec2 q=w.xz-sun.xz*(h/sun.y);h+=g0(w.xz)-g0(q);q=w.xz-sun.xz*(max(h,0.)/sun.y);float v=smoothstep(.082,.185,dot(light(q),vec3(.4,.45,.15)));
 float t=(disc.y-w.y)/sun.y;if(t>0.)v*=1.-.9*smoothstep(.135+t*.012,.09-min(t*.01,.05),length(w.xz+sun.xz*t-disc.xz));return v;}
vec3 pano(vec3 d,float lod){float lon=atan(d.x,-d.z),lat=asin(clamp(d.y,-1.,1.));vec2 u=clamp(vec2(lon/3.490659+.5,(lat+.314159)/1.22173),vec2(.002),vec2(.998));vec3 c=textureLod(tPano,u,lod).rgb;float s=max(dot(d,sun),0.);return c*1.08+kolSun*(pow(s,7.)*.24+pow(s,40.)*.42);}
vec3 fogged(vec3 c,vec3 wp){vec3 v=wp-cam;float d=length(v);float f=1.-exp(-pow(d/54.,1.6));return mix(c,pano(v/d,1.+2.*(1.-f)),f);}
float podmuch(vec2 p){return smoothstep(.35,1.,.5+.5*sin(p.x*.33+p.y*.21-time*1.5+1.6*sin(p.x*.17-p.y*.13+time*.4)));}
vec3 lisc(vec3 t,float r){float zi=smoothstep(.0,.06,t.g-t.r*.92);float l=dot(t,vec3(.3,.6,.1));vec3 a=r<.45?vec3(1.45,.88,.14):r<.75?vec3(1.40,.52,.10):r<.9?vec3(1.05,.26,.08):vec3(.85,.95,.16);return mix(t*mix(vec3(.66,.74,.62),vec3(1.05,.86,.52),r),l*a*1.15,zi*jes);}
`;
const BUMP=`vec3 bump(vec3 n,vec3 p,float h){vec3 a=dFdx(p),b=dFdy(p);vec3 r1=cross(b,n),r2=cross(n,a);float det=dot(a,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g);}`;
const V=`varying vec3 wp,wn;varying vec2 vuv;varying float rnd;`,INS=`mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=M*instanceMatrix;
#endif
`;
const vs=`void main(){${INS} vec4 w=M*vec4(position,1.);wp=w.xyz;wn=normalize(mat3(M)*normal);vuv=uv;rnd=fract(M[3][0]*7.31+M[3][2]*3.17);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const bark={vert:COMMON+V+vs,frag:COMMON+BUMP+V+`uniform sampler2D tBark;uniform vec3 tint;void main(){vec3 t=texture2D(tBark,vuv).rgb;float hh=dot(texture2D(tBark,vuv,.8).rgb,vec3(.4,.4,.2));vec3 v=normalize(wp-cam);float d=length(wp-cam);vec3 n=bump(normalize(wn),wp,hh*.034*smoothstep(22.,4.,d));t*=tint*(.85+.4*rnd);
 float h=wp.y-gz(wp.xz);float up=n.y*.5+.5;vec3 amb=pano(normalize(vec3(n.x,max(n.y,-.1)+.15,n.z<0.?n.z:-abs(n.z)*.4-.2)),6.)*.62+vec3(.10,.13,.05)*(1.-up)+vec3(.16,.19,.20)*up;amb*=.42+.58*smoothstep(-.05,1.2,h);
 float nl=max(dot(n,sun),0.),sv=sunVis(wp+normalize(wn)*vec3(.34,.0,.34));float gr=pow(1.-abs(dot(n,v)),3.)*smoothstep(-.45,.4,dot(n,sun));
 vec3 c=t*amb*1.45+t*kolSun*(nl*5.4+pow(max(dot(n,sun)*.5+.5,0.),3.)*.8)*sv+kolSun*gr*.42*sv+t*light(wp.xz)*kolSun*.7*exp(-max(h,0.)*1.6);
 gl_FragColor=vec4(fogged(c,wp),1.);}`};
export const card={vert:COMMON+V+`void main(){${INS} vec4 w=M*vec4(position,1.);float h=max(position.y,0.);float g=podmuch(w.xz);float k=length(position.xz)*.017+h*.0016;vec3 s=vec3(sin(time*1.5+w.x*1.3+w.y*.9),.7*sin(time*2.1+w.z*1.7+w.x),cos(time*1.3+w.z*1.1))*k*(.45+.7*g);w.xyz+=s;w.xyz+=normal*sin(time*5.+w.x*9.+w.z*7.)*.004*g;
 wp=w.xyz;wn=normalize(mat3(M)*normal);vuv=uv;rnd=fract(M[3][0]*5.31+M[3][2]*2.17+floor(uv.x*2.)*.37+floor(uv.y*2.)*.21);gl_Position=projectionMatrix*viewMatrix*w;}`,
frag:COMMON+BUMP+V+`uniform sampler2D tLeaf;uniform float shade,siz;void main(){vec4 t=texture2D(tLeaf,vuv);vec2 dx=dFdx(vuv*siz),dy=dFdy(vuv*siz);float lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));float a=t.a*(1.+lod*.2);vec3 v=normalize(wp-cam);vec3 gn=normalize(cross(dFdx(wp),dFdy(wp)));a*=smoothstep(.04,.24,abs(dot(gn,v)));a*=smoothstep(.6,1.7,length(wp-cam));{vec3 dd=disc-cam;float tt=dot(wp-cam,dd)/dot(dd,dd);if(tt>0.&&tt<1.02)a*=smoothstep(.10,.34,length(wp-cam-dd*tt)+step(1.,wp.y-gz(wp.xz)-1.8));}
 a=(a-.42)/max(fwidth(a),.001)+.5;if(a<.05)discard;float s=max(dot(v,sun),0.),h=wp.y-gz(wp.xz);vec3 b=lisc(t.rgb,rnd);vec3 n=normalize(wn);float sv=sunVis(wp);float nl=dot(n,sun);
 vec3 c=b*shade*(.26+.30*clamp(h*.1,0.,1.)+.16*n.y);c+=b*kolSun*sv*(1.05*max(nl,0.)+.55+3.3*pow(s,3.));c*=.55+.45*smoothstep(0.,.5,h);
 gl_FragColor=vec4(fogged(c,wp),clamp(a,0.,1.));}`};
export const ground={vert:COMMON+V+`void main(){vec3 p=position;p.z=p.z+floor(cam.z/2.)*2.;p.x+=floor(cam.x/2.)*2.;p.y=gz(p.xz);wp=p;vec2 e=vec2(.15,0.);wn=normalize(vec3(gz(p.xz-e.xy)-gz(p.xz+e.xy),.3,gz(p.xz-e.yx)-gz(p.xz+e.yx)));vuv=p.xz;rnd=0.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
frag:COMMON+BUMP+V+`uniform sampler2D tSoil,tMoss;uniform vec2 kosz;void main(){vec2 p=wp.xz;float o=abs(p.x-cxf(-p.y));float nn=sin(p.x*1.7+sin(p.y*.9))*sin(p.y*1.3)*.5;float k=smoothstep(.75,2.1,o+nn*.55)*(1.-.55*jes);float d=length(wp-cam);
 vec3 a=texture2D(tSoil,p/3.1).rgb,b=texture2D(tMoss,p/3.3+.3).rgb;vec3 t=mix(a,b,k);t=mix(t,t*vec3(1.3,.88,.52),jes*.5);t*=.72+.7*texture2D(tMoss,p/23.).g*2.;
 float mokro=smoothstep(-.02,-.22,gz(p)-g0(p));t*=1.-.55*mokro;
 float hh=dot(mix(texture2D(tSoil,p/3.1,1.2).rgb,texture2D(tMoss,p/3.3+.3,1.2).rgb,k),vec3(.5,.4,.1));vec3 n=bump(normalize(wn),wp,hh*.085*smoothstep(14.,2.5,d));float sv=sunVis(wp);vec3 l=light(p);float nl=max(dot(n,sun),0.);
 vec3 c=t*(vec3(.46,.49,.42)+l*.9)+t*kolSun*sv*(nl*7.2+.35);vec2 bk=p-kosz;float bd=dot(bk,bk);c*=1.-.55*exp(-bd/.012)-.30*exp(-bd/.16);vec2 q=p-disc.xz;float h=disc.y-wp.y;c*=1.-.38*exp(-dot(q,q)/(.02+.03*h*h))/(1.+h);
 gl_FragColor=vec4(fogged(c,wp),1.);}`};
const PATCH=`vec2 c=vec2(cam.x,cam.z-patchS.y*.42);vec2 p=c+mod(seed.xy*patchS-c+patchS*.5,patchS)-patchS*.5;float o=abs(p.x-cxf(-p.y));float n=sin(p.x*1.7+sin(p.y*.9))*sin(p.y*1.3)*.5;float path=smoothstep(.7,2.2,o+n*.6);float d=distance(p,cam.xz);float edge=smoothstep(patchS.y*.9,patchS.y*.6,d)*smoothstep(patchS.x*.5,patchS.x*.40,abs(p.x-c.x));float gy=gz(p),dol=g0(p)-gy;
 vec2 q=p-disc.xz;float za=q.y;float slad=exp(-max(za,0.)*.42)*smoothstep(-.25,.15,za)*exp(-q.x*q.x*1.5)*smoothstep(1.7,.25,disc.y-gy)*ped;`;
export const grass={vert:COMMON+`attribute vec4 seed;uniform vec2 patchS;uniform vec3 blade;uniform float ped;varying vec3 col,wp;void main(){${PATCH}
 float clump=.62+.62*sin(p.x*.9+sin(p.y*.7)*1.5)*sin(p.y*.8+p.x*.3);float H=blade.y*mix(.22,1.,path)*(.5+.8*seed.z)*edge*clump*(path<.25&&seed.w<.6?0.:1.)*(1.-smoothstep(.05,.2,dol))*(1.-.45*jes);if(seed.z>.965)H*=1.5;H*=smoothstep(.35,1.25,d);H*=1.-.72*exp(-dot(q,q)*2.2)*smoothstep(.45,.08,disc.y-gy);
 float t=position.y,a=fract(seed.w*7.7)*6.283;vec2 dir=vec2(cos(a),sin(a)),side=vec2(-dir.y,dir.x);float bend=(.22+.62*seed.z)*H;float g=podmuch(p);float dr=sin(time*(4.+3.*seed.z)+seed.w*40.);
 vec2 wd=vec2(.8+.0*g,.35);vec2 off=dir*bend*t*t+side*position.x*blade.x*(1.-pow(t,2.2))*(1.+d*.05);off+=wd*(g*.30+.05*dr*(.4+g))*H*t*t;
 float r=exp(-dot(q,q)*3.)*smoothstep(1.1,.12,disc.y-gy);vec2 od=normalize(q+vec2(.001,.002));off+=od*r*.24*t+vec2(sign(q.x)*slad*.13+slad*.05*sin(time*19.+seed.z*9.),slad*.12)*t*t;
 float len2=dot(off,off);vec3 w=vec3(p.x,gy,p.y);w.xz+=off;w.y+=sqrt(max(H*H*t*t-len2*.75,.0004*t));wp=w;
 float sv=sunVis(vec3(p.x,gy+H*t,p.y));vec3 v=normalize(w-cam);float s=max(dot(v,sun),0.);float su=fract(seed.w*13.1);
 vec3 tip=mix(vec3(.10,.24,.025),vec3(.24,.34,.045),seed.z);tip=mix(tip,vec3(.50,.42,.16),step(.87-.45*jes,su)*.75);vec3 k=mix(vec3(.016,.040,.008),tip,pow(t,.8));float ao=.30+.70*t;
 vec3 sn=normalize(vec3(dir.x*.8,.9,dir.y*.8));col=k*(.62+.5*g*t)*ao+k*kolSun*sv*ao*(1.7*max(dot(sn,sun),0.)+.5)+mix(tip,vec3(.75,.80,.10),.55)*kolSun*sv*t*t*(.16+1.7*pow(s,2.5));col+=vec3(.05,.055,.025)*g*t*t*(.25+sv);
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,frag:COMMON+`varying vec3 col,wp;void main(){gl_FragColor=vec4(fogged(col,wp),1.);}`};
// pojedyncze liscie na sciezce: podrywa je ped dysku
export const litter={vert:COMMON+`attribute vec4 seed;uniform vec2 patchS;uniform float ped;varying vec3 wp,kol;varying vec2 vuv;void main(){${PATCH}
 float on=step(seed.w*1.05,1.12-path*.85+jes*.4)*edge*(1.-smoothstep(.02,.12,dol));float S=(.055+.045*seed.z)*on;float a=seed.w*40.;vec3 l=vec3(position.x*.72,position.z,position.y-.5);l.y+=(abs(l.x)*.55+l.z*l.z*(.5*seed.z))*.9;float lot=slad*.22*step(.72,seed.z);float b=(seed.z-.5)*.9+lot*(5.+9.*seed.w)+sin(time*3.+a)*.10*podmuch(p);
 l.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*l.yz;l.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*l.xz;vec3 w=vec3(p.x,gy+.014+.018*seed.z,p.y)+l*S;w.y+=lot*(.55*seed.w+.16)*on;w.x+=lot*sign(q.x)*.45*seed.z+wiatr*.15*lot;w.z+=lot*.4*seed.w;
 wp=w;vuv=vec2(position.x+.5,position.y);float r=fract(seed.w*17.);kol=r<.4?vec3(.82,.46,.20):r<.7?vec3(1.05,.70,.30):r<.9?vec3(.55,.30,.14):vec3(.55,.62,.18);kol=mix(kol,kol*vec3(1.35,1.,.7),jes);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
frag:COMMON+`varying vec3 wp,kol;varying vec2 vuv;uniform sampler2D tOne;void main(){vec4 t=texture2D(tOne,vuv);if(t.a<.45)discard;vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));vec3 v=normalize(wp-cam);if(dot(n,v)>0.)n=-n;float l=dot(t.rgb,vec3(.33));vec3 b=kol*l*1.25;float sv=sunVis(wp);float nl=dot(n,sun);vec3 c=b*(.55+.25*n.y)+b*kolSun*sv*(max(nl,0.)*2.9+max(-nl,0.)*1.3+.12);gl_FragColor=vec4(fogged(c,wp),1.);}`};
export const flower={vert:COMMON+`attribute vec4 seed;uniform vec2 patchS;uniform float ped;varying vec3 wp,kol;void main(){${PATCH}
 float on=edge*step(.35,path)*step(.25,sin(p.x*.5+1.)*sin(p.y*.37)+seed.z*.35)*(1.-smoothstep(.05,.2,dol))*(1.-step(.5,jes)*.8);float H=.16+.14*seed.z;float a=seed.w*20.;vec3 l=position;l.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*l.xz;l.y=l.y>.5?H+(l.y-1.)*1.:l.y*H;vec3 w=vec3(p.x,gy,p.y)+l*on;float g=podmuch(p);float k=clamp(l.y/H,0.,1.3);w.xz+=(vec2(.8,.35)*g*.07+vec2(wiatr*.10,0.)+vec2(sign(q.x)*slad*.12,slad*.1))*k*k*on;wp=w;
 float r=length(position.xz);vec3 b=position.y<.5?vec3(.08,.2,.03):r<.012?vec3(1.,.72,.08):seed.w<.55?vec3(.95,.95,.98):seed.w<.8?vec3(.55,.45,.95):vec3(1.,.82,.18);float sv=sunVis(w);float s=max(dot(normalize(w-cam),sun),0.);kol=b*(.62+kolSun*sv*(.9+1.2*s*s));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,frag:COMMON+`varying vec3 wp,kol;void main(){gl_FragColor=vec4(fogged(kol,wp),1.);}`};
export const water={vert:COMMON+V+`void main(){vec3 p=position;p.y=g0(p.xz)-.20;wp=p;wn=vec3(0,1,0);vuv=p.xz;rnd=0.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
frag:COMMON+BUMP+V+`uniform vec3 rip;void main(){vec2 p=wp.xz;float gl=wp.y-gz(p);if(gl<-.01)discard;vec3 v=normalize(wp-cam);vec2 q=p*7.5;q.x-=time*2.2;vec2 g=vec2(cos(q.x*1.7+sin(q.y*2.1+time))+.6*cos(q.x*3.9-q.y*2.+time*2.),cos(q.y*2.3+q.x+time*1.4)+.6*sin(q.y*4.7-q.x*1.3-time*1.7))*.030;
 vec2 e=p-rip.xy;float r=length(e),w=r-rip.z*1.7;g+=e/(r+.01)*sin(w*22.)*exp(-w*w*9.)*exp(-rip.z*1.3)*.5;vec3 n=normalize(vec3(-g.x,1.,-g.y));vec3 R=reflect(v,n);R.y=abs(R.y);float f=.03+.97*pow(1.-max(dot(-v,n),0.),5.);float sv=sunVis(wp);
 vec3 dn=mix(vec3(.085,.070,.028),vec3(.012,.026,.016),smoothstep(0.,.32,gl))*(.7+2.*sv);vec3 c=mix(dn,pano(R,.5)*.85,clamp(f*1.15+.03,0.,1.));c+=kolSun*sv*pow(max(dot(R,sun),0.),260.)*14.;c+=vec3(.55,.55,.45)*smoothstep(.07,.0,gl+.03*sin(q.x*2.+q.y*3.))*(.4+sv)*.6;gl_FragColor=vec4(fogged(c,wp),1.);}`};
export const discS={vert:COMMON+`varying vec3 lp,wp,wn;void main(){lp=position;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
frag:COMMON+`varying vec3 lp,wp,wn;uniform float blurS,moc;uniform vec3 kol;void main(){float r=length(lp.xz),a=atan(-lp.z,lp.x);float s=sin(a*3.+r*55.);float in1=smoothstep(.0175,.0185,r)*smoothstep(.0665,.0655,r);float st=smoothstep(.20-blurS,.30+blurS,s)*in1;st=max(st,smoothstep(.0708,.0718,r)*smoothstep(.0762,.0752,r));if(lp.y<.0162&&r<.09&&wn.y<0.)st*=.35;
 vec3 b=mix(kol,vec3(1.05,.92,.74),st);vec3 n=normalize(wn),v=normalize(wp-cam);if(dot(n,v)>0.)n=-n;float sv=.25+.75*sunVis(wp+vec3(0.,.05,0.));float nl=max(dot(n,sun),0.),tr=max(dot(-n,sun),0.);vec3 R=reflect(v,n);float fr=.045+.7*pow(1.-max(dot(-v,n),0.),4.);
 vec3 c=b*(.36+.16*n.y)+b*kolSun*sv*(.75*nl+.75*tr)+pano(R,3.)*fr*.34+kolSun*pow(max(dot(R,sun),0.),110.)*1.6*sv;c+=vec3(1.6,.75,.10)*moc*(.25+pow(1.-max(dot(-v,n),0.),2.)*1.6);gl_FragColor=vec4(c,1.);}`};
export const solid={vert:bark.vert,frag:COMMON+BUMP+V+`uniform vec3 color;uniform float metal,cloth;void main(){vec3 n=normalize(wn),v=normalize(wp-cam);vec3 R=reflect(v,n);float nl=dot(n,sun),sv=.2+.8*sunVis(wp+vec3(0.,.02,0.));vec3 c;
 if(metal>.5){c=pano(normalize(vec3(R.x,R.y*.8+.12,-abs(R.z))),3.)*vec3(.74,.76,.80)*(.5+.5*n.y)+kolSun*pow(max(dot(R,sun),0.),30.)*3.*sv+.04;}
 else{float w=max(nl*.6+.4,0.);float ns=1.;if(cloth>.5){ns=.80+.2*sin(wp.x*760.)*sin(wp.y*700.+wp.z*640.);n=bump(n,wp,ns*.0012);}c=color*ns*(vec3(.50,.52,.46)*(.72+.35*n.y)+kolSun*sv*1.7*w*w)+color*kolSun*sv*pow(1.-abs(dot(n,v)),3.)*step(0.,nl)*1.3;if(cloth<-.5)c+=pano(R,3.)*.10+kolSun*pow(max(dot(R,sun),0.),40.)*sv;}
 gl_FragColor=vec4(fogged(c,wp),1.);}`};
export const wings={vert:COMMON+V+`uniform float fl;void main(){${INS} rnd=fract(M[3][3]*0.+instanceMatrix[0][0]*13.7+float(gl_InstanceID)*.37);vec3 p=position;p.y+=abs(p.x)*sin(time*fl+rnd*9.)*.9;vec4 w=M*vec4(p,1.);wp=w.xyz;wn=vec3(0,1,0);vuv=position.xz;gl_Position=projectionMatrix*viewMatrix*w;}`,frag:COMMON+BUMP+V+`uniform vec3 color;void main(){vec3 c=color*(rnd<.5?vec3(1.):vec3(.8,.7,1.4));c=c*(.5+kolSun*sunVis(wp)*1.2);gl_FragColor=vec4(fogged(c,wp),1.);}`};
export const bit={vert:COMMON+V+`attribute vec3 kol;varying vec3 kk;void main(){${INS} vec4 w=M*vec4(position,1.);wp=w.xyz;kk=kol;gl_Position=projectionMatrix*viewMatrix*w;}`,frag:COMMON+BUMP+V+`varying vec3 kk;void main(){gl_FragColor=vec4(fogged(kk*(.6+kolSun*sunVis(wp)*1.3),wp),1.);}`};
export const sky={vert:COMMON+`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,frag:COMMON+`varying vec3 d;void main(){vec3 n=normalize(d);float s=max(dot(n,sun),0.);gl_FragColor=vec4(pano(n,0.)+kolSun*(pow(s,400.)*3.+smoothstep(.9993,.9998,s)*16.),0.);}`};
const Q=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const bright={vert:Q,frag:`varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0);for(int i=0;i<2;i++)for(int j=0;j<2;j++)c+=min(texture2D(t,u+(vec2(i,j)-.5)*px*2.).rgb,vec3(5.));c*=.25;gl_FragColor=vec4(c*smoothstep(.75,1.5,dot(c,vec3(.3,.5,.2))),1.);}`};
export const down={vert:Q,frag:`varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0);for(int i=0;i<2;i++)for(int j=0;j<2;j++)c+=min(texture2D(t,u+(vec2(i,j)-.5)*px*2.).rgb,vec3(4.));gl_FragColor=vec4(c*.25,1.);}`};
// promienie w powietrzu: marsz od oka w glab sceny, w kazdym punkcie pytanie, czy dochodzi slonce
export const promienie={vert:Q,frag:COMMON+`varying vec2 u;uniform sampler2D tD;uniform mat4 ipv;uniform float kroki,klatka;void main(){float z=texture2D(tD,u).r;vec4 h=ipv*vec4(u*2.-1.,z*2.-1.,1.);vec3 p=h.xyz/h.w;vec3 v=p-cam;float d=length(v);v/=d;float m=min(d,42.);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+klatka*5.588,vec2(.06711056,.00583715))));float s=max(dot(v,sun),0.);float ph=.10+.55*pow(s,3.)+1.5*pow(s,14.);float a=0.;
 for(int i=0;i<20;i++){if(float(i)>=kroki)break;float t=(float(i)+j)/kroki;t*=t;float dt=2.*sqrt(max(t,.0001))/kroki*m;vec3 q=cam+v*t*m;float y=q.y-g0(q.xz);a+=sunVis(q)*dt*(.35+.65*exp(-max(y,0.)*.22))*exp(-t*m*.018);}
 gl_FragColor=vec4(kolSun*a*ph*.050,1.);}`};
export const rays={vert:Q,frag:`varying vec2 u;uniform sampler2D t,tD;uniform vec2 sp;uniform float len;void main(){vec2 d=(sp-u)*len/12.;vec3 c=vec3(0);float w=1.,sw=0.;vec2 p=u;for(int i=0;i<12;i++){float sk=step(.99999,texture2D(tD,p).r);vec3 k=min(texture2D(t,p).rgb,vec3(3.));c+=k*sk*smoothstep(.45,1.2,dot(k,vec3(.4,.4,.2)))*w;sw+=w;w*=.92;p+=d;}gl_FragColor=vec4(c/sw,1.);}`};
export const blur={vert:Q,frag:`varying vec2 u;uniform sampler2D t;uniform vec2 dir;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+dir*1.38).rgb+texture2D(t,u-dir*1.38).rgb)*.316;c+=(texture2D(t,u+dir*3.23).rgb+texture2D(t,u-dir*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`};
export const final={vert:Q,frag:`varying vec2 u;uniform sampler2D t,tB,tR,tV,tS,tD;uniform vec2 ctr,nf;uniform float mb,time,asp,ray,foc,dof,jes,moc;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 d=u-ctr;float r=length(d*vec2(asp,1.));float k=mb*smoothstep(.17,.85,r);vec3 c=vec3(0);float j=h(u*917.+fract(time));if(k<.0015)c=texture2D(t,u).rgb;else{for(int i=0;i<7;i++)c+=min(texture2D(t,u-d*k*(float(i)+j-.5)/7.).rgb,vec3(6.));c/=7.;}
 float z=texture2D(tD,u).r;float D=nf.x*nf.y/(nf.y-z*(nf.y-nf.x));float co=max(smoothstep(foc*5.,foc*32.,D)*.50,smoothstep(foc*.62,foc*.14,D)*.95)*dof;c=mix(c,texture2D(tS,u).rgb,co);
 c+=texture2D(tV,u).rgb+texture2D(tB,u).rgb*.30+texture2D(tR,u).rgb*vec3(1.,.78,.46)*ray;c+=vec3(1.,.55,.12)*moc*pow(r,3.)*.35;
 c*=.98;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14)*1.02;c=pow(clamp(c,0.,1.),vec3(1./2.2));float y=dot(c,vec3(.3,.55,.15));c=mix(vec3(y),c,1.12);c=c+(c-.5)*.05;c+=(1.-y)*vec3(.004,.008,.016);
 vec2 q=(u-.5)*vec2(min(asp,1.4),1.);c*=1.-.46*pow(dot(q,q)*1.7,1.25);c+=(j-.5)*.018;gl_FragColor=vec4(c,1.);}`};
