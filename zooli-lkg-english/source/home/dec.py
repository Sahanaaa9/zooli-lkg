import torch,sys,cv2
from diffusers import AutoencoderKL
V=AutoencoderKL.from_pretrained('madebyollin/sdxl-vae-fp16-fix',torch_dtype=torch.bfloat16);V.enable_tiling()
for f in sys.argv[1:]:
    x=torch.load(f)
    with torch.inference_mode():i=V.decode((x/V.config.scaling_factor).to(torch.bfloat16)).sample.float()
    cv2.imwrite(f.replace('l_','o_').replace('.pt','.png'),((i[0].permute(1,2,0).numpy()[:,:,::-1]+1)*127.5).clip(0,255).astype('uint8'))
