import json,os,re
tl=json.load(open('src/timeline.json')); m=json.load(open('src/bookmap.json'))
story=set(re.findall(r'^\s{2}(\w+): \(',open('src/stories.tsx').read(),re.M))
space=json.load(open('src/space.json'))
miss=set()
for s in tl['scenes']:
    a=m.get(f"{s['name']}|{s['label']}",m.get(s['name'],s['name']))
    if a in story: continue
    n=sum(os.path.exists(f'public/book/{a}-{i}.webp') for i in range(12))
    if n<12: miss.add((a,n))
print('stories',len(story),'missing',miss)
print('baked empire', sum(os.path.exists(f'public/baked/empire-{i}.webp') for i in range(12)))
