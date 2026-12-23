import torch,json
from transformers import CLIPTokenizer,CLIPTextModel,CLIPTextModelWithProjection
B='stabilityai/stable-diffusion-xl-base-1.0';P=json.load(open('prompts.json'));o={}
T=[CLIPTokenizer.from_pretrained(B,subfolder=s) for s in('tokenizer','tokenizer_2')];M=[CLIPTextModel.from_pretrained(B,subfolder='text_encoder',variant='fp16',dtype=torch.float32),CLIPTextModelWithProjection.from_pretrained(B,subfolder='text_encoder_2',variant='fp16',dtype=torch.float32)]
for k,p in P.items():
    h=[]
    for t,m in zip(T,M):
        i=t(p,padding='max_length',max_length=77,truncation=True,return_tensors='pt').input_ids
        with torch.no_grad():r=m(i,output_hidden_states=True)
        h.append(r.hidden_states[-2]);pool=r[0]
    o[k]=(torch.cat(h,-1),pool);print(k,o[k][0].shape,pool.shape)
torch.save(o,'emb.pt')
