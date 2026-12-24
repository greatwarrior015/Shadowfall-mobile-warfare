import numpy as np,subprocess
from scipy.signal import butter,sosfilt
rng=np.random.default_rng(908)
for i,d in enumerate([.5,1.5,1,6,3,.7,.64,2,1.68,.18,.38,1.5],12):
 t=np.arange(int(d*24000))/24000
 def n(f):return sosfilt(butter(2,f,fs=24000,output='sos'),rng.normal(size=len(t)))*np.sqrt(12000/f)
 def h(f):return np.sin(np.cumsum(f+0*t)*(6.283185/24000))
 def E(f):return np.exp(-t*f)
 def j(f,offset):return np.roll(f,int(offset*24000))*(t>=offset)
 if i==12:a=(n(9600)*(.35+.88*(h(175-200*t)>.55))+h(1900*E(16)+310)+n(400)+2*h(420*E(49)+58))*E(16)
 if i==13:a=(n(5400)+n(750)*2+h(1380*E(20)+591))*E(10)+2.6*h(122*E(18)+41)*E(4)+1.7*n(191)*E(3)+j(n(1500)*E(11),.12)
 if i==14:a=(h(1550*E(12)+680)*.6+h(700+598*t)*.86+n(6400)*2+n(550)*1.6)*E(9)+2*h(121*E(12)+55)*E(6)
 if i==15:
  env=1/(1+1.9*(t-2.8)**2)
  a=(n(190)+.7*n(720)+n(4500)*.42+.22*h(582-107*np.tanh(t-2.8))+.14*h(1892-198*np.tanh(t-2.86)))*env
 if i==16:a=(n(760)*E(3)+h(441-170*t)*E(3)+j(n(5100)*E(9),.2)+n(155)*E(1.9)*2.8+j(n(120)*E(2)*3,.45)+h(99*E(5)+31)*E(1.6))
 if i==17:a=n(660)*np.sin(t*4.52)**2+sum(j((n(9500)+h(771)+h(340))*E(45),b) for b in [0,.065,.30,.34])
 if i==18:a=(n(2700)*2+h(129*E(59)+57)+h(706*E(19)+388)*.42)*E(12)+n(201)*E(8)
 if i==19:a=sum(j((h(k)+.3*h(k*2.013)+.16*h(k*3.008))*E(3),o*.126) for o,k in enumerate([293.66,440,554.36,659.25,880]))+.73*n(460)*E(5)
 if i==20:a=(h(661+170*t)+h(656+170*t)+.66*h(1280+450*t))*(np.sin(t*12+2*t*t)**8)*.4
 if i==21:a=(h(1191)+h(890)+n(3850))*E(44)
 if i==22:a=(h(922)+h(1450))*E(20)
 if i==23:a=(n(160)+h(110*E(6)+53)+h(221*E(5)+60)+.2*h(880))*E(3)
 for k,g in ((.049,.18),(.106,.13),(.214,.09)):a+=g*j(a,k)
 a=np.tanh(a*1.68/np.max(np.abs(a)))*np.minimum(1,t*900)*np.minimum(1,(d-t)*30)
 subprocess.run('ffmpeg -v error -y -f s16le -ar 24000 -i - -c:a libvorbis -q:a 5'.split()+['native/assets/s%d.ogg'%i],input=(a*29400).astype('<i2').tobytes(),check=True)
