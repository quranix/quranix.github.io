import collections,json,os,re,sys
src,order,specf=sys.argv[1:4]
spec=json.load(open(specf,encoding="utf-8"))
lines=open(src,encoding="utf-8",newline="").read().split("\n")
marker=re.compile(r"^\s*(?://|/\*|\*)\s*\[([^\]]+)\]\s+(start|end)\b")
stack=[]; owners=[]
ignore={(x["line"],x["marker"],x["type"]) for x in spec.get("ignore_events",[])}
before=collections.defaultdict(list)
for x in spec.get("close_before",[]): before[x["line"]].append(x["marker"])
def close(m,n):
 if not stack or stack[-1]!=m: raise SystemExit(f"{src}:{n}: expected {m}, got {stack[-1] if stack else '<empty>'}")
 stack.pop()
for n,line in enumerate(lines,1):
 for m in before[n]: close(m,n)
 x=marker.match(line)
 if x:
  m,k=x.group(1).strip(),x.group(2)
  if (n,m,k) not in ignore and k=="start": stack.append(m)
 owners.append(stack[-1] if stack else None)
 if x and (n,m,k) not in ignore and k=="end":
  m=spec.get("end_aliases",{}).get(m,m)
  if not stack:
   if m not in spec.get("external_ends",[]): raise SystemExit(f"{src}:{n}: unmatched end {m}")
  elif stack[-1]!=m: raise SystemExit(f"{src}:{n}: end {m} mismatches {stack[-1]}")
  else: stack.pop()
for m in spec.get("close_at_eof",[]): close(m,len(lines)+1)
if stack: raise SystemExit(f"{src}: unclosed: {' > '.join(stack)}")
prefixes=sorted(spec["map"].items(),key=lambda x:-len(x[0])); targets=[]
for n,o in enumerate(owners,1):
 t=next((v for p,v in prefixes if o and o.startswith(p)),None)
 if o and t is None: raise SystemExit(f"{src}:{n}: unmapped owner {o}")
 targets.append(t)
allowed=set(spec["map"].values())|set(spec.get("extra_targets",[]))
for a,b,t in spec.get("override",[]):
 if a<1 or b<a or b>len(lines) or t not in allowed: raise SystemExit(f"{src}: invalid override {a}-{b} -> {t}")
 targets[a-1:b]=[t]*(b-a+1)
prev=spec.get("first")
for i,t in enumerate(targets):
 if t is None: targets[i]=prev
 else: prev=t
 if not targets[i]: raise SystemExit(f"{src}:{i+1}: no destination")
# Reject any split boundary inside a block comment.
state=False; comment_start=None; ranges=[]
for i,line in enumerate(lines):
 masked=re.sub(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'','""',line).split("//",1)[0]; pos=0
 while pos<len(masked):
  if not state:
   j=masked.find("/*",pos)
   if j<0: break
   state=True; comment_start=i; pos=j+2
  else:
   j=masked.find("*/",pos)
   if j<0: break
   ranges.append((comment_start,i+1)); state=False; comment_start=None; pos=j+2
if state: raise SystemExit(f"{src}: unterminated block comment")
for a,b in ranges:
 for boundary in range(a+1,b):
  if targets[boundary]!=targets[boundary-1]:
   dest=targets[b] if b<len(lines) else targets[boundary]
   targets[a:boundary]=[dest]*(boundary-a)
name=os.path.basename(src)[:-3]; outputs=collections.defaultdict(list); segments=[]
for n,(line,t) in enumerate(zip(lines,targets),1):
 outputs[t].append(line)
 if segments and segments[-1]["target"]==t: segments[-1]["source_line_end"]=n
 else: segments.append({"source_line_start":n,"source_line_end":n,"target":t})
os.makedirs("parts",exist_ok=True)
for t,chunk in outputs.items():
 os.makedirs("parts/"+t,exist_ok=True); path=f"parts/{t}/{order}-{name}.js"; data="\n".join(chunk)
 open(path,"w",encoding="utf-8",newline="").write(data)
 if open(path,encoding="utf-8",newline="").read()!=data: raise SystemExit("write verification failed: "+path)
if collections.Counter(lines)!=collections.Counter(x for chunk in outputs.values() for x in chunk): raise SystemExit("source/output line inventory mismatch")
manifest={"source":src,"source_line_count":len(lines),"segments":segments,"outputs":{t:{"path":f"parts/{t}/{order}-{name}.js","line_count":len(c)} for t,c in sorted(outputs.items())}}
json.dump(manifest,open(f"manifest-{name}.json","w",encoding="utf-8"),ensure_ascii=False,indent=2)
print("\n".join(f"{t}: {len(c)} lines" for t,c in sorted(outputs.items())))
