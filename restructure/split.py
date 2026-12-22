import re,sys,json,os,collections
# usage: split.py <jsfile> <order-prefix> <spec.json>
src,order,specf=sys.argv[1:4]
spec=json.load(open(specf)); prefixes=sorted(spec['map'].items(),key=lambda kv:-len(kv[0]))
L=open(src,encoding='utf-8').read().split('\n')
st=[];own=[]
for l in L:
    m=re.search(r'\[([^\]]+)\]\s+start',l); e=re.search(r'\[([^\]]+)\]\s+end',l)
    if m:
        if st and st[-1] in spec.get('unclosed',[]): st.pop()
        st.append(m.group(1).strip())
    own.append(st[-1] if st else None)
    if e and st: st.pop()
tgt=[None]*len(L)
for i,o in enumerate(own):
    if o:
        for p,t in prefixes:
            if o.startswith(p): tgt[i]=t;break
        else: sys.exit('no mapping for owner: '+o)
for a,b,t in spec.get('override',[]):
    for i in range(a-1,b): tgt[i]=t
prev=spec.get('first')
for i in range(len(L)):
    if tgt[i] is None: tgt[i]=prev
    prev=tgt[i]
# never cut inside a block comment: move the boundary back to where the comment opens
inc=[False]*(len(L)+1); c=False
STR=re.compile(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'|`(?:\\.|[^`\\])*`')
for i,l in enumerate(L):
    inc[i]=c
    x=l if c else re.sub(r'//.*','',STR.sub('""',l))
    if c: x=x
    for m in re.finditer(r'/\*|\*/',x):
        if m.group()=='/*' and not c: c=True
        elif m.group()=='*/' and c: c=False
for i in range(1,len(L)):
    if tgt[i]!=tgt[i-1] and inc[i]:
        j=i
        while j>0 and inc[j]: j-=1
        for k in range(j,i): tgt[k]=tgt[i]
name=os.path.basename(src)[:-3]
out=collections.defaultdict(list); chunks=[]
s=0
for i in range(1,len(L)+1):
    if i==len(L) or tgt[i]!=tgt[s]:
        out[tgt[s]].append('\n'.join(L[s:i])); chunks.append((s+1,i,tgt[s])); s=i
for t,parts in out.items():
    d='parts/%s'%t; os.makedirs(d,exist_ok=True)
    open('%s/%s-%s.js'%(d,order,name),'w',encoding='utf-8').write('\n'.join(parts))
json.dump(chunks,open('manifest-%s.json'%name,'w'))
for t,parts in sorted(out.items()): print(t,sum(p.count('\n')+1 for p in parts),'lines')
