import bpy as b, numpy as np,glob,json,math,mathutils,time
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.max_bounces=4;s.cycles.diffuse_bounces=3;s.cycles.use_denoising=False
s.world=b.data.worlds.new('Sky');s.world.use_nodes=True;s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.51,.7,1,1)
s.world.light_settings.distance=1.35
sun=b.data.lights.new('Sun','SUN');sun.energy=6;sun.color=(1,.73,.45);sun.angle=.042
obj=b.data.objects.new('Sun',sun);s.collection.objects.link(obj)
obj.rotation_euler=mathutils.Vector((.17,-.8,-.36)).to_track_quat('-Z','Y').to_euler()
def mat(name,c):
 m=b.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=(*c,1);n.inputs['Roughness'].default_value=1
 return m
materials={'leaf':mat('leaves',(.11,.24,.046)),'wood':mat('bark',(.18,.087,.038)),'floor':mat('litter',(.21,.126,.05))}
def mesh(name,v,t,m):
 g=b.data.meshes.new(name);g.from_pydata(v.tolist(),[],t.tolist());g.update();g.materials.append(m);return g
def add(g):
 o=b.data.objects.new(g.name,g);s.collection.objects.link(o);return o
models={}
for f in glob.glob('*.p'):
 name=f[:-2];v=np.fromfile(f,'<f4').reshape(-1,3)[:,[0,2,1]];v[:,1]*=-1
 t=np.fromfile(name+'.i','<u4').reshape(-1,3)
 assert np.isfinite(v).all() and t.max()<len(v)
 k=next(i for i in materials if name.startswith(i))
 g=mesh(name,v,t,materials[k]);models[name]=g
 if k=='floor':add(g)
for tag,x,y,z,scale,a in json.load(open('inst.json')):
 for key in ['wood','leaf']:
  o=add(models[key+tag]);o.location=(x,y,z);o.rotation_euler.z=a;o.scale=(scale,)*3
X,Y=192,1344
x,y=np.meshgrid(np.linspace(-12,12,97),np.linspace(-8,160,673))
cx=2.1*np.sin(y/21)*np.clip(y/25,0,1)
z=.22*np.sin(x*.31+y*.17)+.12*np.sin(y*.43-x*.5)+.05*np.maximum(0,np.abs(x-cx)-3)
v=np.stack([x,y,z],-1).reshape(-1,3)
i=np.arange(x.size).reshape(x.shape)[:-1,:-1].ravel()
t=i[:,None]+np.array([0,1,98,97])
m=mat('soil',(.24,.16,.073));g=mesh('Polana',v,t,m);o=add(g)
uv=g.uv_layers.new();uv.data.foreach_set('uv',np.stack([(x+12)/24,(y+8)/168],-1).reshape(-1,2)[t].astype('f').ravel())
b.context.view_layer.objects.active=o;o.select_set(True)
node=m.node_tree.nodes.new('ShaderNodeTexImage');m.node_tree.nodes.active=node
for key,typ,passes in [('bounce','DIFFUSE',{'INDIRECT'}),('ao','AO',set()),('sky','DIFFUSE',{'DIRECT'})]:
 if key=='sky':sun.energy=0
 im=b.data.images.new(key,X,Y,float_buffer=True);im.colorspace_settings.name='Non-Color';node.image=im
 print('START',key,flush=True)
 b.ops.object.bake(type=typ,pass_filter=passes,margin=0,use_clear=True)
 a=np.empty(X*Y*4,dtype='f');im.pixels.foreach_get(a);a=a.reshape(Y,X,4)
 print(key,np.percentile(a[:,:,0],[0,10,50,90,100]),flush=True)
 np.save(key,a)
