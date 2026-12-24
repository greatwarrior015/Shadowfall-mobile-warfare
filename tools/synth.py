from scipy.signal import sosfilt,butter
import numpy as np,subprocess
rng=np.random.default_rng(113)
for i,f,d,k in [(0,730,.65,13),(12,1024,.69,12),(13,403,1.51,5.1),(14,1354,1.1,7.3),(24,525,1.7,4.6),(25,296,1.38,4.7)]:
 sr=32000;t=np.arange(int(d*sr))/sr
 def sine(rate):return np.sin(np.cumsum(rate+t*0)*np.pi*2/sr)
 def sound(f):return sosfilt(butter(2,f,fs=sr,output='sos'),rng.normal(size=len(t)))*np.sqrt(sr*.5/f)
 n=sound(597);whine=f*(.311+1.32*np.exp(-t*11.7)+.027*sine(72.1))
 if i==25:whine=39+606*t**1.7
 if i==12:whine=whine*1.6+287*sine(30)
 edge=sine(whine)+.39*sine(whine*2.016)+.146*sine(whine*4.76)
 core=sine(59+147*np.exp(-18*t))+.28*sine(118+140*np.exp(-20*t))
 a=(edge*.58+core+.262*n)*np.exp(-k*t)
 a+=sine(f*.4*(1-.44*t))*np.exp(-k*t*.55)*.21
 if i==24 or i==25:a+=sound(280)*.45*np.exp(-t*2)+.27*sine(160-100*t)*np.exp(-2.4*t)
 if i==12:a+=sound(8600)*.28*np.exp(-11*t)*np.cos(t*139)**6
 for j,q in [(1111,.31),(2554,.22),(5491,.11)]:a[j:]+=q*a[:-j]
 a=np.tanh(a*.84)*np.minimum(1,t*540)*np.minimum(1,(d-t)*23)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(sr),'-i','-','-c:a','libvorbis','-q:a','6','native/assets/s%d.ogg'%i],input=(a*30000).astype('<i2').tobytes(),check=True)
