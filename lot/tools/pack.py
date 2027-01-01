import os
import numpy as np,subprocess,base64
from scipy.ndimage import gaussian_filter
def get(k):return np.load(os.environ['BAKE']+'/'+k+'.npy')[:,:,:3]
b=gaussian_filter(get('bounce'),(1.7,1.7,0))
sky=gaussian_filter(get('sky')[:,:,:1],(.95,.95,0))/.51
ao=gaussian_filter(get('ao')[:,:,:1],(.53,.53,0))
gi=(.22+sky*np.array([2.52,2.77,3.32])+b*np.array([24,9,15]))*(.28+.72*ao)
print(np.percentile(gi,[1,10,50,90,99],axis=(0,1)))
rgba=np.concatenate([gi*.5,.16+.84*ao],axis=-1)
raw=np.uint8(np.clip(rgba*255+.5,0,255))
subprocess.run(['convert','-size','192x1344','-depth','8','rgba:-','-quality','94',os.environ['BAKE']+'/data.webp'],input=raw.tobytes(),check=True)
d=base64.b64encode(open(os.environ['BAKE']+'/data.webp','rb').read()).decode()
open('lot/wypiek.js','w').write("""// Polana, Blender 4.3 Cycles, 48 samples per pass. Ground UV (-12..12, -8..160 m).
// RGB = half the ambient multiplier from sky, diffuse bounce and AO.
// Alpha = .16 + .84 * short range AO. Data is linear, row zero by the tee.
export function wypiek(T){
 const t=new T.TextureLoader().load('data:image/webp;base64,"""+d+"""');
 t.flipY=false;
 return t;
}
""")
