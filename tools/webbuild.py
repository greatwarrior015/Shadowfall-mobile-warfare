"""Build offline cache manifest and optional single-file browser edition."""
from pathlib import Path
import base64,re,json,hashlib,sys
web=Path('web')
files=sorted(p for p in web.rglob('*') if p.is_file() and p.name!='sw.js')
key=hashlib.sha256(b''.join(p.read_bytes() for p in files)).hexdigest()[:12]
(web/'sw.js').write_text("const ID='shadowfall-"+key+"',FILES="+json.dumps(['./']+['./'+p.relative_to(web).as_posix() for p in files])+""";
self.addEventListener('install',e=>e.waitUntil(caches.open(ID).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('shadowfall-')&&k!==ID).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(ID).then(async c=>(await c.match(e.request))||fetch(e.request)))});
""")
if len(sys.argv)>1:
 def raw(p):return base64.b64encode(p.read_bytes()).decode()
 def url(p):return 'data:'+{'.ttf':'font/ttf','.png':'image/png'}[p.suffix]+';base64,'+raw(p)
 c=(web/'style.css').read_text()
 c=re.sub(r'url\((assets/[\w.-]+)\)',lambda m:'url('+url(web/m[1])+')',c)
 s=(web/'index.html').read_text().replace('<link rel="stylesheet" href="style.css">','<style>'+c+'</style>')
 s=re.sub('<link rel="icon".*','<link rel="icon" href="'+url(web/'assets/mini.png')+'">',s)
 d={p.stem:raw(p) for p in files if p.suffix=='.ogg'}
 art={k:url(web/f'assets/{k}.png') for k in ('sky','field','detail','alpine','firs','weather','botany','boughs','craft','ground')}
 s=s.replace('</head>','<script>window.ART='+json.dumps(art)+';window.CLIPS='+json.dumps(d)+'</script></head>')
 s=re.sub('<script src="([^"]+)"></script>',lambda m:'<script>'+(web/m[1]).read_text().replace('</script','<\\/script')+'</script>',s)
 Path(sys.argv[1]).write_text(s)
