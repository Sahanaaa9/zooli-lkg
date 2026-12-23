import torch,sys,time,numpy as np
from diffusers import UNet2DConditionModel,EulerDiscreteScheduler,AutoencoderKL
from huggingface_hub import hf_hub_download as g
from safetensors.torch import load_file
from PIL import Image
torch.set_num_threads(2);B='stabilityai/stable-diffusion-xl-base-1.0';D=torch.bfloat16
with torch.device('meta'):U=UNet2DConditionModel.from_config(UNet2DConditionModel.load_config(B,subfolder='unet'))
sd=load_file(g('ByteDance/SDXL-Lightning','sdxl_lightning_8step_unet.safetensors'));sd={k:v.to(D) for k,v in sd.items()};U.load_state_dict(sd,assign=True);del sd;U.eval();U=U.to(memory_format=torch.channels_last)
E=torch.load('emb.pt');S=EulerDiscreteScheduler.from_pretrained(B,subfolder='scheduler',timestep_spacing='trailing');print('| ready',flush=True)

# paint.py tile.pt out.pt promptkey start seed : only the masked part is painted, the rest is held to the original at every step
z,m=torch.load(sys.argv[1]);out,key,st,seed=sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]);H,W=z.shape[2]*8,z.shape[3]*8;c,p=E[key];ids=torch.tensor([[H,W,0,0,H,W]],dtype=D)
G=torch.Generator().manual_seed(seed);N=torch.randn(z.shape,generator=G);S.set_timesteps(8);x=z+N*S.sigmas[st];S.set_begin_index(st)
for i in range(st,8):
    t=S.timesteps[i]
    with torch.inference_mode():e=U(S.scale_model_input(x,t).to(D).to(memory_format=torch.channels_last),t,encoder_hidden_states=c.to(D),added_cond_kwargs=dict(text_embeds=p.to(D),time_ids=ids)).sample.float()
    x=S.step(e,t,x).prev_sample;x=m*x+(1-m)*(z+N*S.sigmas[i+1]);print('|',i,flush=True)
torch.save(x,out);print('| saved',out,flush=True)
