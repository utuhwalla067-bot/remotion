"""Narration with Gemini TTS, two chapters per request (the free tier allows ten a day). Needs GKEY in the environment."""
import json,os,sys,base64,subprocess,urllib.request,urllib.error,time,re
VOICE='Iapetus'
STYLE='Pencerita pria Indonesia yang santai, hangat, dan ekspresif, seperti bercerita misteri ke teman dekat. Intonasi hidup, jeda alami, tidak seperti membaca berita.'
SAY={}   # spelling that the voice gets wrong -> how to say it, e.g. {'Qu':'Kyu'}
def sections():
    out=[]
    for b in open('script.txt').read().split('\n\n'):
        if b.startswith('##'): n,t=b[2:].split('|'); out.append({'num':int(n),'title':t,'blocks':[]})
        else:
            head,text=b.split('\n',1); out[-1]['blocks'].append((head[1:],text.strip()))
    return out
def spoken(t):
    t=t.replace('*','')
    for a,b in SAY.items(): t=re.sub(r'\b'+re.escape(a)+r'\b',b,t)
    return t
def tts(text,out):
    body={"model":os.environ.get("MODEL","gemini-3.8-flash-tts"),"input":[{"type":"user_input","content":[{"type":"text","text":text,"annotations":[{"type":"speech_metadata","style":STYLE}]}]}],
      "response_format":{"type":"audio"},"generation_config":{"speech_config":[{"voice":VOICE}]}}
    for i in range(6):
        req=urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/interactions',json.dumps(body).encode(),{'Content-Type':'application/json','x-goog-api-key':os.environ['GKEY']})
        try: d=json.load(urllib.request.urlopen(req,timeout=600)); break
        except urllib.error.HTTPError as e:
            msg=e.read().decode()[:700]; print(e.code,msg,flush=True)
            if e.code not in (429,500,503) or 'PerDay' in msg or 'per day' in msg or i==5: raise SystemExit('stopped')
            time.sleep(40*(i+1))
    a=[c for s in d['steps'] if s['type']=='model_output' for c in s['content'] if c['type']=='audio'][-1]
    raw=base64.b64decode(a['data']); pre=[] if raw[:4]==b'RIFF' else ['-f','s16le','-ar','24000','-ac','1']
    subprocess.run(['ffmpeg','-v','error','-y',*pre,'-i','pipe:0','-ar','24000','-ac','1',out],input=raw,check=True)
if __name__=='__main__':
    os.makedirs('seg',exist_ok=True); sec=sections()
    for k in range(0,len(sec),2):
        p=f'seg/p{k//2}.wav'
        if os.path.exists(p): continue
        tts('\n\n'.join(spoken(t) for s in sec[k:k+2] for _,t in s['blocks']),p)
        print(p,round((os.path.getsize(p)-44)/48000),'s',flush=True)
