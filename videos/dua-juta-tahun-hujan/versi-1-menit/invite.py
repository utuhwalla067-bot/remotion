import os,json,base64,sys,urllib.request,urllib.error
STYLE='Pencerita pria Indonesia yang santai, hangat, dan ekspresif, seperti bercerita misteri ke teman dekat. Intonasi hidup, jeda alami, tidak seperti membaca berita.'
text='Mau tahu cerita lengkapnya? Tonton di channel YouTube OmniSpotClips.'
body={"model":"gemini-3.8-flash-tts","input":[{"type":"user_input","content":[{"type":"text","text":text,"annotations":[{"type":"speech_metadata","style":STYLE}]}]}],"response_format":{"type":"audio"},"generation_config":{"speech_config":[{"voice":"Iapetus"}]}}
r=urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/interactions',json.dumps(body).encode(),{'Content-Type':'application/json','x-goog-api-key':os.environ['GKEY']})
try: d=json.load(urllib.request.urlopen(r,timeout=90))
except urllib.error.HTTPError as e: print(e.code,e.read().decode()[:600]); sys.exit(1)
a=[c for s in d['steps'] if s['type']=='model_output' for c in s['content'] if c['type']=='audio'][-1]
raw=base64.b64decode(a['data']); print({k:v for k,v in a.items() if k!='data'},len(raw),raw[:4]); open(sys.argv[1]+'.raw','wb').write(raw)
