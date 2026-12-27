from playwright.sync_api import sync_playwright
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
out=Path('out')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1420,'height':1000})
 p.set_default_timeout(3000)
 errs=[]
 p.on('pageerror',lambda e:errs.append(str(e)))
 def get(sel,name):
  with p.expect_download() as dl:p.click(sel)
  dl.value.save_as(out/name)
 for paid,f in enumerate(['index.html','Slotform-Workshop.html']):
  p.goto('about:blank')
  p.set_content(Path('dist',f).read_text())
  print(errs,p.inner_text('#stats'))
  p.screenshot(path=out/('work.png' if paid else 'web.png'))
  p.click('#explode')
  p.locator('#drawing').screenshot(path=out/'exploded.png')
  p.click('#explode')
  get('[data-act=test]','sample.svg')
  assert len(ET.parse(out/'sample.svg').getroot())==2
  p.click('.close')
  if not paid:
   assert p.evaluate('typeof dxf')=='undefined'
   p.click('#download')
   p.click('dialog [data-act=sample]')
   get('#download','free.zip')
   with ZipFile(out/'free.zip') as z:assert not any(k.endswith('dxf') for k in z.namelist())
   p.set_viewport_size({'width':390,'height':844})
   p.screenshot(path=out/'mobile.png')
   assert p.evaluate('document.body.scrollWidth <= innerWidth')
   p.set_viewport_size({'width':1420,'height':1000})
  else:
   p.click('#custom summary')
   p.fill('#xs','100, 70, 90')
   p.fill('#ys','70,125')
   p.click('[data-view=parts]')
   p.locator('.preview').screenshot(path=out/'sheets.png')
   p.click('[data-view=price]')
   p.locator('.preview').screenshot(path=out/'costs.png')
   get('#save','job.json')
   get('#download','paid.zip')
   p.click('[data-act=reset]')
   p.set_input_files('#input',out/'job.json')
   p.wait_for_function("document.querySelector('#xs').value.includes('100')")
   with ZipFile(out/'paid.zip') as z:
    print(z.namelist())
    assert z.read('Sheet-1.dxf').count(b'LWPOLYLINE')==5
    assert len(ET.fromstring(z.read('Sheet-1.svg')))==5
    assert b'Cost per sheet' not in z.read('Customer-quote.html')
   p.fill('#sw','90')
   p.fill('#sh','90')
   assert p.is_disabled('#download')
 assert not errs,errs
 for f in Path('dist/Examples').glob('*.json'):
  p.set_input_files('#input',f)
  p.wait_for_function("([w,q])=>+document.querySelector('#width').value===w && +document.querySelector('#qty').value===q",arg=[__import__('json').loads(f.read_text())[k] for k in ['width','qty']])
  assert not p.is_disabled('#download')
 p.fill('#qty','4')
 get('#download','batch.zip')
 p.click('[data-act=reset]')
 p.click('[data-view=model]')
 visuals=[('Drawer divider generator','Custom SVG & DXF files for laser cutting','OFFLINE APP    /    DIGITAL DOWNLOAD    /    SLOTFORM',p.inner_html('#drawing'))]
 p.click('#explode')
 visuals.append(('Designed to slot together','Adjust thickness, kerf and fit. Test the joint on scrap.','TWO-PIECE TEST FILE INCLUDED',p.inner_html('#drawing')))
 p.click('#explode')
 p.set_input_files('#input',Path('dist/Examples/04-Studio-supplies.json'))
 p.wait_for_function("document.querySelector('#cols').value==='5'")
 visuals.append(('Make room for odd sizes','Set clear widths and depths for the items that need them.','2–16 ROWS    /    2–16 COLUMNS',p.inner_html('#drawing')))
 p.click('[data-view=parts]')
 visuals.append(('Ready for the sheet','Export cut paths and a separate numbered layout.','LAYOUT PREVIEW    /    LABELS EXCLUDED FROM CUT FILES',p.locator('#sheets svg').first.evaluate('s=>s.outerHTML')))
 gallery=Path('dist/Gallery')
 gallery.mkdir(exist_ok=True)
 p.set_viewport_size({'width':1600,'height':1200})
 for i,(title,desc,foot,visual) in enumerate(visuals):
  p.goto('about:blank')
  p.set_content(Path('sales/studio.html').read_text().replace('TITLE',title).replace('DESCRIPTION',desc).replace('FOOT',foot).replace('VISUAL',visual))
  p.screenshot(path=gallery/f'{i+1}.png')
 p.goto('about:blank')
 p.set_content(Path('dist/Launch.html').read_text())
 url='https://example.gumroad.com/l/slotform'
 p.fill('input',url)
 get('button','connected.html')
 p.goto('about:blank')
 p.set_content((out/'connected.html').read_text())
 p.click('#upgrade')
 assert p.evaluate('checkout')==url and p.is_visible('[data-act=checkout]')
 assert not errs,errs
 b.close()
