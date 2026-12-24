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
def burst(n,start,length):
 return n*np.exp(-np.maximum(0,t-start)/length)*np.clip((t-start)*900,0,1)
def sweeptone(freq):
 return np.sin(np.cumsum(2*np.pi*freq/sr))
dur(.44)
heel=burst(noise(45,180),.007,.062)
coat=burst(noise(720,6600),.029,.055)+burst(noise(1040,4000),.123,.051)
play(2.62*heel+.26*coat+burst(noise(350,2200),.092,.08)*.45,'turf')
play(1.84*heel+.23*coat+burst(sine(174)+.24*sine(372),.017,.084)*.47+.12*burst(sine(276),.118,.075),'timber')
z=burst(noise(160,1000),.015,.1)+burst(noise(900,5200),.047,.082)*.42
for i in range(18):
 start=rng.uniform(.02,.31)
 z+=.08*burst(sweeptone(rng.uniform(440,1860)*np.exp(np.clip((t-start)*8,-1,2))),start,.018)
play(z+heel*.4,'wade')
dur(4)
phase=2*np.pi*(46*t+.083*sine(3)+.03*sine(7))
engine=np.sin(phase)+.47*np.sin(phase*2)+.28*np.sin(phase*3)+.23*np.sin(phase*6)+.1*np.sin(phase*9)
play(np.tanh(engine*.91+noise(85,730)*.46*abs(np.sin(phase*.5))+.031*noise(2100,4400)),'ignition')
dur(11)
gale=noise(63,310)+noise(335,1250)*.46+noise(1470,6200)*.15
play(gale*(.47+.22*sine(2/11)+.28*sine(3/11))+.041*noise(70,140),'breakers')
rain=noise(185,6310)*.26+noise(120,900)*.52
for j in range(180):
 i=rng.integers(1,len(t)-1500);ts=t[:1500]
 rain[i:i+1500]+=np.sin(2*np.pi*ts*(rng.uniform(280,1430)+ts*3600))*np.exp(-ts*180)*rng.uniform(.14,.44)
play(rain,'rainfall')
dur(2.3)
bird=np.zeros_like(t)
for start,pitch,l in [(0,2120,.26),(.31,2500,.147),(.56,1830,.32),(1.46,2800,.185),(1.83,2470,.31)]:
 a=2*np.pi*(t-start)/l
 bird+=sweeptone(pitch+220*np.sin(a)+100*sine(34))*np.sin(a*.5)**2*(a>=0)*(a<6.283)
play(bird*.58+np.roll(bird,int(.072*sr))*.17,'warbler')
dur(5)
x=noise(43,151)+.24*noise(123,650)
play(burst(x,0,.55)+burst(noise(52,134),.45,1.15)+burst(x,.91,.92)+burst(noise(39,94),1.4,1.28),'thunder')
