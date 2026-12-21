import re,json,wave,sys
import asyncio,os,hashlib,subprocess,edge_tts
SR=24000
os.makedirs('seg',exist_ok=True)
RATE=sys.argv[1]
VOICE=sys.argv[2]
pcm=bytearray(); t=lambda:len(pcm)/2/SR
def sil(s): pcm.extend(bytes(int(s*SR)*2))
FIX={'All Tomorrows':'Ol Tumorous','C.M. Kosemen':'Si Em Kosemen','Satyriac':'Satiriak','Qu':'Kyu'}
scenes=[];caps=[];chapters=[]
def norm(x):
    x=x.replace('*','')
    for a,b in FIX.items(): x=re.sub(r'\b'+re.escape(a)+r'\b',b,x)
    return x
def path(x): return 'seg/'+hashlib.md5((VOICE+RATE+x).encode()).hexdigest()+'.mp3'
def split(text):
    out=[]
    for x in re.split(r'(?<=[.?!:])(?<!C\.M\.)\s+',text.strip()):
        if out and len(out[-1])+len(x)<90: out[-1]+=' '+x
        else: out.append(x)
    return out
async def fetch():
    sem=asyncio.Semaphore(5)
    async def one(x):
        p=path(x)
        if os.path.exists(p) and os.path.getsize(p): return
        async with sem:
            for i in range(5):
                try:
                    await edge_tts.Communicate(x,VOICE,rate=RATE,pitch='-2Hz').save(p); return
                except Exception as e:
                    err=e; await asyncio.sleep(3*(i+1))
            raise err
    await asyncio.gather(*[one(norm(x)) for b in open('script.txt').read().split('\n\n') if b.startswith('@') for x in split(b.split('\n',1)[1])])
asyncio.run(fetch())
def say(x):
    f='silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
    pcm.extend(subprocess.run(['ffmpeg','-v','error','-i',path(norm(x)),'-af',f,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout)
for block in open('script.txt').read().split('\n\n'):
    if block.startswith('##'):
        num,title=block[2:].split('|'); sil(0.8)
        chapters.append({'start':t(),'num':int(num),'title':title}); sil(3.2); continue
    head,text=block.split('\n',1)
    name,_,label=head[1:].partition(':')
    if not scenes or scenes[-1]['name']!=name or label: scenes.append({'start':t(),'name':name,'label':label})
    for x in split(text):
        a=t(); say(x); caps.append({'start':a,'end':t(),'text':x.replace('*','')}); sil(0.38)
    sil(0.75)
sil(8)
w=wave.open('public/narration.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(bytes(pcm));w.close()
json.dump({'duration':t(),'scenes':scenes,'captions':caps,'chapters':chapters},open('src/timeline.json','w'))
print(t()/60,len(scenes),len(caps))
