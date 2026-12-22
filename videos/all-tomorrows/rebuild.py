"""Re-bake and re-cut every scene that shows a drawn (non-story) picture."""
import json,os,re,glob,subprocess,shutil
from multiprocessing import Pool
tl=json.load(open('src/timeline.json')); m=json.load(open('src/bookmap.json'))
story=set(re.findall(r'^\s{2}(\w+): \(',open('src/stories.tsx').read(),re.M))
used={m.get(f"{s['name']}|{s['label']}",m.get(s['name'],s['name'])) for s in tl['scenes']}-story
shutil.copy('src/bookmap.json','bm.bak')
import book_layers as b
shutil.copy('bm.bak','src/bookmap.json')
drawn=sorted(a for a in used if a not in b.ART)
if __name__=='__main__':
    for a in drawn:
        for f in glob.glob(f'public/baked/{a}-[0-9]*.webp'): os.remove(f)
    subprocess.run(['node','bake.mjs'],check=True,env={**os.environ,'ONLY':','.join(drawn),'BROWSER':'/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'})
    with Pool(4) as p:
        for a in p.imap_unordered(b.build,drawn): print(a,end=' ',flush=True)
    print('\ndrawn',drawn,'\nbook plates',sorted(used-set(drawn)))
