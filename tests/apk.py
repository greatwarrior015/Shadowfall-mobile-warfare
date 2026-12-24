import zipfile,hashlib,struct,sys
from pathlib import Path
apk=Path(sys.argv[1])
root=Path(__file__).resolve().parents[1]
with zipfile.ZipFile(apk) as z,apk.open('rb') as f:
 assert not z.testzip()
 assert all(s in z.read('classes.dex') for s in (b'WebView',b'Operations;',b'GLSurfaceView;',b'Flight;',b'Hull;'))
 for path,key in [(root/'native/assets','assets/'),(root/'web','assets/web/')]:
  expected={key+p.relative_to(path).as_posix():p for p in path.rglob('*') if p.is_file()}
  for name,p in expected.items():
   assert z.read(name)==p.read_bytes(),name
  print(len(expected),'matching files at',key)
 for e in z.infolist():
  if e.filename.endswith(('.ogg','.mp4','.arsc')):assert e.compress_type==0
  if not e.compress_type:
   f.seek(e.header_offset+26);off=sum(struct.unpack('<HH',f.read(4)))+f.tell();assert not off%4,e.filename
  assert not e.filename.endswith(('.p12','.db','.jks','/pass'))
print('DEX, APK integrity, alignment and assets OK',hashlib.sha256(apk.read_bytes()).hexdigest())
