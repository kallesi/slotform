from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import subprocess
out=Path('dist')
subprocess.run(['git','bundle','create','dist/Slotform.bundle','--all'],check=True)
subprocess.run(['git','bundle','verify','dist/Slotform.bundle'],check=True)
with ZipFile(out/'Slotform-Workshop.zip') as z:
 assert z.testzip() is None and len(z.namelist())==8
with ZipFile(out/'Slotform-Launch-Kit.zip','w',ZIP_DEFLATED) as z:
 for k in ['dist/Launch.html','dist/Slotform-Workshop.zip','dist/Slotform.bundle','sales/listing.txt','sales/operator.md','README.md','dist/index.html']:
  z.write(k,{'dist/index.html':'Free-Designer.html','sales/operator.md':'Operator.md'}.get(k,Path(k).name))
 for f in sorted((out/'Gallery').glob('*.png')):z.write(f,'Gallery/'+f.name)
with ZipFile(out/'Slotform-Launch-Kit.zip') as z:
 assert z.testzip() is None
 print(z.namelist())
