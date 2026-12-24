import numpy as np,subprocess
from scipy.signal import butter,sosfilt
rng=np.random.default_rng(115)
def wave(i,d):
 t=np.arange(int(d*24000))/24000
 def n(f):return sosfilt(butter(2,f,fs=24000,output='sos'),rng.normal(size=len(t)))*np.sqrt(12000/f)
 def h(f):return np.sin(t*6.283185*f)
 if i==0:
  a=(n(7700)*np.exp(-t*54)+1.4*n(730)*np.exp(-t*18)+1.9*h(57+148*np.exp(-38*t))*np.exp(-t*20)+.35*h(1180-940*t)*np.exp(-t*14))
  for j in [1732,2403,3740]:a[j:]+=.12*a[:-j]
 if i==1:
  a=0
  for j in [0,.13,.79,1.05,1.24]:
   a+=np.where(t>j,(n(5700)+h(195)*1.3+n(820))*np.exp(-(t-j)*52),0)
 if i==2:a=(h(399-410*t)+n(2800)+n(330))*np.exp(-t*11)
 if i==3:a=(n(1700)*np.exp(-t*8)+2*n(160)*np.exp(-t*3.2)+h(64-33*t)*np.exp(-4*t))
 if i==4:a=sum(np.where(t>j*.135,h(f)*np.exp(-6*(t-j*.135)),0) for j,f in enumerate([440,660,880,1100]))
 if i==5:a=h(480+120*t)*np.sin(9*t)**6
 if i==6:a=n(620)*np.sin(t*6.27)**3
 if i==7:a=(h(160)+n(710))*np.exp(-t*10)
 if i==8:
  a=n(370)*.09
  for j,f in enumerate([73.416,55,65.406,49,73.416,55,43.65,49]):
   u=t-j*6;env=np.where((u>=0)&(u<6),np.sin(u*np.pi/6)**2,0)
   a+=env*(h(f)*.56+.36*h(1.502*f)+.17*h(3*f)+.18*h(2.008*f)+.16*h(6*f)*np.cos(t*4.189)**4)
  a+=.21*h(48+2*np.cos(t*.1)) *np.exp(-11*(t%.75))
 a=a/max(abs(a))*.96
 subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-i','-','-c:a','libvorbis','-q:a','4','native/assets/s%d.ogg'%i],input=(a*32766).astype('<i2').tobytes(),check=True)
for i,d in enumerate([.46,1.55,.55,1.52,1.37,.72,.5,.5,48]):wave(i,d)
