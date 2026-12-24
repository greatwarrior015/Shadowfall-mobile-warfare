"""Original layered transients, machinery, ambient bed and score.
No downloaded samples. Speech uses the local FFmpeg flite filter."""
import subprocess as sub, re, json
import numpy as np
from scipy import signal
from pathlib import Path
root=Path('web/assets/audio');root.mkdir(exist_ok=True)
rng=np.random.default_rng(224)
sr=24000
def dur(d):
 global t
 t=np.arange(int(d*sr))/sr
def noise(f,g):
 return signal.sosfilt(signal.butter(3,[f,g],fs=sr,btype='bandpass',output='sos'),rng.normal(0,1,len(t)))
def sine(f):return np.sin(2*np.pi*f*t)
def play(x,name):
 x=x*np.minimum(1,(t[-1]-t)*40)
 sub.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-c:a','libvorbis','-q:a','5',str(root/(str(name)+'.ogg'))],input=(.86*x/max(.001,np.max(abs(x)))).astype('f').tobytes(),check=True)
def lag(x,sec):return np.pad(x,(int(sec*sr),0))[:len(t)]
for i,(freq,decay) in enumerate([(121,.22),(164,.151),(83,.41),(75,.57),(99,.37),(96,.27),(201,.18),(53,1.15)]):
 dur(1.2 if i<7 else 2.8)
 bass=np.sin(2*np.pi*freq*(.6*t+.01*(1-np.exp(-89*t))))*np.exp(-t*9/decay)
 snap=noise(1750,9400)*np.exp(-t*112)
 mid=noise(freq*2,3100-i*210)*np.exp(-t*4/decay)
 submix=noise(52,560)*np.exp(-t*2.1/decay)
 x=np.tanh(1.38*bass+1.3*snap+3*mid+4*submix)
 x+=lag(.38*x,.066)+lag(.18*x,.121)+lag(.143*x,.18)+lag(.12*x,.28)+lag(.42*noise(2700,7800)*np.exp(-t*66),.093)
 if i==7:x+=lag(x*.43,.39)+noise(40,300)*3*np.exp(-t*1.35)
 play(x,'shot'+str(i))
for i,name in enumerate(['step','gravel','bolt','mag','click','ping','radio','slide']):
 dur(.67)
 x=noise(55,650)*np.exp(-t*28)*2+noise(1500,4500)*np.exp(-t*17)*.14
 if i==1:x+=lag(noise(920,7400)*np.exp(-t*14)*.43,.034)
 if i in (2,3):
  x=(.9*noise(940,9600)+noise(300,2400)+sine(1740)*.21)*np.exp(-t*72)
  x+=lag(x*.49,.024)+lag(x*.9,.122 if i==2 else .37)+lag(x*.6,.181)
 if i==4:x=(sine(950)+sine(2600)+noise(2200,5800))*np.exp(-t*99)
 if i==5:x=(sine(1265)+sine(1880)+sine(3400)*.3+noise(330,8800)*3)*np.exp(-t*34)
 if i==6:x=(sine(1900)*.33+noise(400,4500))*np.exp(-t*24);x+=lag(x,.126)
 if i==7:x=noise(160,2800)*np.exp(-t*4)
 play(x,name)
dur(24)
bed=noise(72,618)*.64+noise(946,3331)*.036+noise(31,93)
bed*=1+.34*sine(.125)+.19*sine(1/3)
play(bed,'wind')
music=(sine(55)+sine(55.125)+.37*sine(110.25)+.3*sine(164.75))*.12
for i in range(48):
 u=i*.5
 v=t-u;env=np.exp(-np.maximum(0,v)*4)*(v>0)
 note=[55,55,65.406,51.91,73.42,49][i//8]
 music+=env*(.74*sine(note)+.33*sine(note*2)+.22*sine(note*3))
 if not i%4:music+=env*env*(noise(40,210)*8+sine(50)*1.7)
 if i%4==2:music+=env**5*noise(450,7500)*.44
play(music,'music')
lines=Path('web/src/match.js').read_text().split('const missions=[')[1].split('];')[0]
for idx,row in enumerate(re.findall(r'\[([^\]]+)\]',lines)):
 parts=re.findall("'([^']+)'",row);assert len(parts)==6,parts
 for j,line in enumerate(parts[3:]):
  f=Path('build/text');f.parent.mkdir(exist_ok=True);f.write_text(line.replace('’',"'"))
  sub.run(['ffmpeg','-loglevel','error','-y','-f','lavfi','-i','flite=textfile=build/text:voice='+('slt' if parts[2].startswith('Mara') else 'rms'),'-af','highpass=f=380,lowpass=f=3200,acompressor=threshold=0.03:ratio=6:attack=6:release=90,volume=8dB,atempo=1.09','-ar','24000',str(root/f'line{idx}{j}.ogg')],check=True)
