# encode tiles of an image: tz.py img mask x,y,w,h out
import torch,sys,cv2,numpy as np
from diffusers import AutoencoderKL
V=AutoencoderKL.from_pretrained('madebyollin/sdxl-vae-fp16-fix',torch_dtype=torch.bfloat16);V.enable_tiling()
im=cv2.imread(sys.argv[1]);m=cv2.imread(sys.argv[2],0);x,y,w,h=map(int,sys.argv[3].split(','));t=im[y:y+h,x:x+w]
z=torch.from_numpy(t[:,:,::-1].copy()).permute(2,0,1)[None].float()/127.5-1
with torch.inference_mode():z=V.encode(z.bfloat16()).latent_dist.mean.float()*V.config.scaling_factor
q=cv2.resize(m[y:y+h,x:x+w],(w//8,h//8),interpolation=cv2.INTER_AREA);torch.save((z,torch.from_numpy(q)[None,None].float()/255),sys.argv[4])
