from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
root=Path('.')
files=[]
for directory in ('site','ten','atelier','licenses','assets'):
 files.extend(x for x in Path(directory).rglob('*') if x.is_file() and '__pycache__' not in x.parts)
for name in 'rework.py pack.py bundle.py check.py flow.py qs.py tests.py tradeqa.py simulate.py verify.js releaseqa.py offline.py README.md Bladefall-v11-Emberwild.html'.split():files.append(Path(name))
name=Path('Bladefall-v11-Dev.zip')
with ZipFile(name,'w',ZIP_DEFLATED,compresslevel=6) as z:
 for x in sorted(files):z.write(x,'Bladefall-Emberwild/'+x.as_posix())
with ZipFile(name) as z:
 assert z.testzip() is None
 for x in files:assert z.read('Bladefall-Emberwild/'+x.as_posix())==x.read_bytes()
print(name,len(files),'files',name.stat().st_size,'bytes, ZIP verified')
