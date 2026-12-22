import sys,json,subprocess,time
from playwright.sync_api import sync_playwright
root=sys.argv[1]; out=sys.argv[2]
srv=subprocess.Popen(['python3','-m','http.server','8765','-d',root],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
res={}
try:
  with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':420,'height':900})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.on('console',lambda m: errs.append('C:'+m.text[:200]) if m.type=='error' else None)
    pg.goto('http://localhost:8765/index.html',wait_until='load'); pg.wait_for_timeout(3500)
    res['errors']=sorted(set(errs))
    res['globals']=pg.evaluate("Object.keys(window).filter(k=>!['webkitStorageInfo'].includes(k)).sort().map(k=>k+':'+typeof window[k])")
    res['probe']=pg.evaluate("['toBn','showToast','setMode','showOther','calcDay','qxCheckReminders','openSurah','qxSheet','lsGet'].map(n=>n+':'+(typeof eval('typeof '+n+'==\"undefined\"?undefined:'+n)))")
    res['bodyLen']=pg.evaluate("document.body.innerText.length")
    pg.screenshot(path=out+'.png'); b.close()
finally: srv.terminate()
json.dump(res,open(out+'.json','w'),ensure_ascii=False)
print(len(res['globals']),'globals; errors:',res['errors'][:6],'; probe',res['probe'],'; text',res['bodyLen'])
