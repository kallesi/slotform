from pathlib import Path
import json,re,zipfile,os
def read(name):return Path(name).read_text()
out=Path('dist')
out.mkdir(exist_ok=True)
url=os.getenv('CHECKOUT_URL','')
assert not url or re.fullmatch('https://[a-zA-Z0-9.-]+/[a-zA-Z0-9_./-]+',url)
for paid in [False,True]:
 parts=dict(STYLE=read('src/style.css'),LIBRARY=read('vendor/jszip.min.js'),ENGINE=read('src/engine.js'),DRAWING=read('src/render.js'),PROCODE=read('src/workshop.js') if paid else '',INTERFACE=read('src/app.js'),EDITION=json.dumps(paid),CHECKOUT=json.dumps('' if paid else url),LICENSES=json.dumps(read('vendor/LICENSE.txt')))
 html=re.sub(r'\b('+'|'.join(parts)+r')\b',lambda m:parts[m[0]],read('src/index.html'))
 (out/('Slotform-Workshop.html' if paid else 'index.html')).write_text(html)
import base64,subprocess
if not url:
 (out/'Launch.html').write_text(read('sales/setup.html').replace('LISTING',read('sales/listing.txt')).replace('TEMPLATE',base64.b64encode((out/'index.html').read_bytes()).decode()))
subprocess.run(['node','sales/examples.js'],check=True)
with zipfile.ZipFile(out/'Slotform-Workshop.zip','w',zipfile.ZIP_DEFLATED) as z:
 for k in ['dist/Slotform-Workshop.html','sales/START.txt','dist/Sample-fit.svg']:z.write(k,Path(k).name)
 for f in sorted((out/'Examples').glob('*.json')):z.write(f,'Examples/'+f.name)
