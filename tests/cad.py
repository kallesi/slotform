from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import ezdxf,json,re
for path in ('out/paid.zip','out/batch.zip'):
 with ZipFile(path) as z:
  assert z.testzip() is None
  p=json.loads(z.read('Private-job.json'))
  n=0
  for fname in z.namelist():
   if not fname.endswith('.dxf'):continue
   drawing=ezdxf.readfile(z.extract(fname,'out/cad'))
   assert drawing.units==4
   assert not drawing.audit().errors
   svg=ET.fromstring(z.read(fname[:-4]+'.svg'))
   assert len(svg)==len(drawing.modelspace())
   for el,line in zip(svg,drawing.modelspace()):
    assert line.closed
    pairs=list(line.get_points('xy'))
    pts=[float(x) for x in re.findall(r'[0-9.]+',el.attrib['d'])]
    assert len(pts)==2*len(pairs)
    for i,(x,y) in enumerate(pairs):
     assert abs(x-pts[2*i])<0.0011 and abs(p['sh']-y-pts[2*i+1])<0.0011
    n+=1
  assert n==p['qty']*(p['cols']+p['rows']-2)
  print(path,n,'closed paths match SVG with mm units')
