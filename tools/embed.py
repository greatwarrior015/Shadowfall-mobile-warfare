from pathlib import Path
import json,re
def embed():
 with open('native/Programs.java','w') as f:
  f.write('package lab.aistudio.frostline;\nclass Programs {\n')
  for s in ['surface','light']:
   for k in ['v','f']:
    f.write('static final String '+s+k+'='+json.dumps(Path('tools/shaders/'+s+'.'+k).read_text())+';\n')
  f.write('}\n')
embed()
