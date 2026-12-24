"""Blender 4.3 hard surface and articulated model builder. Units in cm.
Export positions, split normals, material selectors and part IDs for WebGL.
Run blender -b -t 4 -P tools/armory.py from the project root.
"""
import bpy,bmesh,math,base64,struct,json,random
from mathutils import Vector,Euler,Matrix
from pathlib import Path
from math import sin,cos,pi,atan2
random.seed(110)
out={};R=pi/2;group=0;distant=False
def init():
 global obj,ids,points,indices
 obj=[];ids={};points=[];indices=[]
def add(bm,pos,size,col,angle=(0,0,0),bevel=0):
 for v in bm.verts:
  for j in range(3): v.co[j]*=size[j]
 if bevel and not distant:
  bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,segments=2,affect='EDGES',clamp_overlap=True)
 bmesh.ops.triangulate(bm,faces=list(bm.faces))
 bm.normal_update()
 rot=Euler(angle).to_matrix() if isinstance(angle,tuple) else angle
 for f in bm.faces:
  normal=rot@f.normal
  for v in f.verts:
   p=rot@v.co+Vector(pos)
   key=tuple(round(k*80) for k in (p.x,p.z,-p.y))+tuple(round(k*127) for k in (normal.x,normal.z,-normal.y))+(col,group)
   if key not in ids:ids[key]=len(points);points.append(struct.pack('<hhhbbbBB',*key))
   indices.append(ids[key])
 bm.free()
def box(x,y,z,w,d,h,c,b=.14,a=(0,0,0)):
 bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
 add(bm,(x,y,z),(w,d,h),c,a,min(b,min(w,d,h)*.32))
def cyl(x,y,z,r,l,c,a=(R,0,0),n=16,top=1):
 bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=6 if distant else n,radius1=1,radius2=top,depth=1)
 add(bm,(x,y,z),(r,r,l),c,a)
def bulb(x,y,z,w,d,h,c,a=(0,0,0),n=12):
 bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=7 if distant else n,v_segments=4 if distant else 8,radius=1)
 add(bm,(x,y,z),(w/2,d/2,h/2),c,a)
def line(a,b,r,c,t=1,n=10):
 u,v=Vector(a),Vector(b);rot=(v-u).to_track_quat('Z','Y').to_matrix()
 cyl(*((u+v)*.5),r,(v-u).length,c,rot,n,t)
def save(name):
 print(name,len(points),'vertices',len(indices)//3,'triangles')
 assert len(points)<65536
 out[name]=[base64.b64encode(b''.join(points)).decode(),base64.b64encode(struct.pack('<%dH'%len(indices),*indices)).decode()]
def sight(scope):
 box(0,0,5.2,5.7,9,1.2,2,.3)
 for s in [-1,1]:
  cyl(s*2.92,-2,5.2,.71,.51,4,(0,R,0),8)
 if scope:
  for y,l,r in [(-8,6,3.25),(-4,.8,3.49),(1,10,2.38),(9,6,3.6),(12,1,3.86),(-11,1,3.48)]:
   cyl(0,y,9.5,r,l,1,n=28)
  cyl(0,-11.54,9.5,2.93,.12,6,n=32)
  for y in [-8,-9,-10,-6,6,8,10]:cyl(0,y,9.5,3.41 if y<0 else 3.75,.27,2,n=24)
  for y in [-3,4]:box(0,y,8.3,5.72,1.53,6.76,2,.59)
  cyl(0,0,12.7,1.76,2.47,1,(0,0,0));cyl(2.8,0,9.5,1.68,2.6,2,(0,R,0))
 else:
  # Open reflex housing. The centred aperture remains free during ADS.
  profile=[(-3.6,6),(-3.52,10.85),(-2.3,12.94),(2.3,12.94),(3.52,10.85),(3.6,6)]
  for (x,z),(a,b) in zip(profile,profile[1:]):
   box((x+a)/2,1,(z+b)/2,.72,5,math.hypot(a-x,b-z)+.39,1,.16,(0,atan2(a-x,b-z),0))
   line((x,-1.5,z),(a,-1.5,b),.081,3)
   line((x,-1.63,z),(a,-1.63,b),.039,1)
   line((x,3.53,z),(a,3.53,b),.094,2)
  box(0,0,6.05,7.7,6.56,1.33,2,.33)
  for s in [-1,1]:
   box(3.76*s,0,7.08,.94,6.1,3.4,1,.27)
   cyl(s*4.25,0,7.78,.96,.6,3,(0,R,0))
   cyl(s*2.67,-3.3,5.91,.37,.32,4)
   box(s*1.6,-3.34,6.2,.75,.1,.19,4,0)
  box(0,-3.16,5.28,2.33,.66,.22,5,0)
  for s in [-1,1]:
   for j in range(2):
    cyl(s*3.57,-3.18,6.31+j*1.41,.29,.26,3,n=12)
    cyl(s*3.57,-3.341,6.31+j*1.41,.16,.09,1,n=6)
   for j in range(7):box(s*4.14,-2.77+j*.74,7.13,.33,.19,1.44,2,.05)
   for j in range(4):box(s*1.51,-3.48,5.68+j*.192,.82,.15,.071,1,0)
   box(s*2.83,-2.84,5.34,1.65,1.45,1.24,1,.17)
   line((s*2.6,-3.47,5.89),(s*3.3,-3.47,5.89),.043,4)
  box(0,-3.38,6.24,1.62,.39,.79,1,.16)
  box(0,-3.62,6.24,.89,.18,.22,5,.026)
  for j in range(12):
   a=j*pi/6
   line((4.31,cos(a)*.94,7.78+sin(a)*.94),(4.66,cos(a)*.94,7.78+sin(a)*.94),.092,1)
for i,(length,fore,mag,body) in enumerate([(56,29,17,0),(38,19,19,2),(62,33,6,10),(78,37,10,0),(66,33,13,10),(63,34,14,2),(19,13,11,2)]):
 init();group=0
 pistol=i==6;shot=i==2;sniper=i==3
 if not pistol:
  box(0,-11,-.6,5.41,14,6,1,.95);cyl(0,-21,-.42,1.8,18,2)
  box(0,-23,-2.68,5.17,12,8.46,body,.82,(-.11,0,0))
  box(0,-30,-3.2,5.38,2,12,1,.6)
  for s in [-1,1]:
   for y in [-22,-25,-28]:box(s*2.58,y,-1,.33,.4,4,2,.071)
  box(0,0,0,6.15,24,7.71,body,.91)
  box(0,3,-3.6,5.6,19,4.4,2,.46)
  box(0,4,3.87,4.05,30,.86,2,.14)
  box(0,-12.6,2.42,7.8,2,1.09,1,.24)
  for s in [-1,1]:
   for y in [-11,-6,3,10]:
    cyl(s*3.08,y,.29,.55,.28,1,(0,R,0),8);cyl(s*3.28,y,.29,.26,.19,3,(0,R,0),6)
   box(s*3.16,-2,.77,.38,10,2.6,1,.15)
   box(s*3.36,-3,1,.25,5.6,1.23,3,.07)
   box(s*3.24,-6,-2.55,.73,4,.76,2,.16,(.35,0,0))
  box(0,-7,-10,4,5.25,12.5,1,.56,(-.24,0,0))
  box(0,-1,-9,2.16,6.7,.66,1);box(0,1.9,-7,2.42,.69,4,1)
  box(0,6,-5,5.6,8.83,4,body,.48)
  if i==5:
   box(0,1,3.56,7.87,18,1.57,0,.48);cyl(3,36,0,1.37,13,1)
  if shot:cyl(0,28,-2.21,1.34,43,2)
  cyl(0,length/2+5,0,1.19,length-8,2)
  for j in range(5):cyl(0,length-2-j*1.13,0,1.62,.75,1)
  if sniper or i==4:
   cyl(0,length-3,0,2.29,12,2)
   for j in range(5):cyl(0,length-7+j*.99,0,2.46,.35,1)
  if sniper:line((3,-7,1),(8,-9,-1),.65,2);bulb(8,-9,-1,3,3,3,1)
  if i==1:cyl(0,34,0,2.27,13,1)
  cyl(0,12+fore/2,0,3.55,fore,body,n=8)
  for j in range(0,fore,4):
   for s in (-1,1):
    box(s*3.28,14+j,.1,.24,2.51,1.33,1,.1)
    box(s*2.44,14+j,2.36,.27,2.51,.95,1,0,(0,-s*.74,0))
  for j in range(-9,12+fore,2):
   box(0,j,4.14,3.9,1.22,.72,2,.12)
   if shot or i==1:box(0,j,4.54,.72,.77,.08,3,0)
  for j in range(7):cyl(0,17+j*1.48,0,3.76,.8,1,n=10)
  box(0,fore+10,4.3,2.43,2,4,1,.4)
  for s in [-1,1]:box(1.2*s,fore+10,6,.32,2,2.96,2)
  if i==5:
   for s in [-1,1]:line((s*2,31,-2),(s*4,48,-5),.65,3)
  # Forward light pod with hardened collar, latches, mounts and coiled feed.
  for s in [-1,1]:
   for j in range(6):
    box(s*3.14,-10+j*1.57,2.28,.32,.62,.81,2,.054)
    box(s*3.21,12+j*2.67,1.84,.22,1.6,.25,3,.035)
  for r,at,l,c in [(1.45,22,10,2),(1.94,27,3,1),(1.74,28.26,1,3),(1.11,16.4,1.53,1)]:
   cyl(-4.49,at,1.41,r,l,c)
  for j in range(7):cyl(-4.49,20+j*.64,1.41,1.58,.25,1,n=12)
  for j in range(15):
   a=j*.68
   line((-4.47+.44*sin(a),16-j*.64,1.61+.5*cos(a)),(-4.47+.44*sin(a+.68),16-(j+1)*.64,1.61+.5*cos(a+.68)),.174,1)
  for j in range(2):
   box(-3.17,17+j*7,1.41,2.67,1.39,1.38,2,.12)
   cyl(-4.49,17+j*7,1.41,1.68,1.4,1,n=14)
  for j in range(3):
   cyl(-3.15,-10+4.7*j,-1.52,.55,.46,3,(0,R,0))
   cyl(-3.43,-10+4.7*j,-1.52,.33,.13,1,(0,R,0),6)
  for j in range(7):box(-2.55,-9+j*1.23,3.64,.19,.57,.081,4,.013)
  group=1
  if i==5:box(-1,5,-14,12,12,14,0,.87)
  else:
   box(0,7,-6-mag*.5,4.54,7.39,mag,1,.5,(.11 if i!=1 else 0,0,0))
   for s in [-1,1]:
    for j in range(3):box(s*2.31,5.39+j*2,-7-mag*.5,.29,.54,mag-2,2,.1,(.11,0,0))
   box(0,7+mag*.05,-6-mag,5,7.62,1.03,2,.24)
  group=2;sight(i==3 or i==4)
 else:
  box(0,4,0,4.12,23,4.3,2,.49);box(0,4,-3,4.4,20,2,1,.28)
  box(0,-3.4,-8.1,4,6.34,13,1,.5,(-.22,0,0))
  for s in [-1,1]:
   for j in range(7):box(2.07*s,-6.3+j*.7,.23,.2,.31,2.79,1,0,(.19,0,0))
   box(s*1.46,-6.4,2.54,.96,1.4,1.3,1);cyl(s*1.46,-7.14,2.56,.21,.17,5)
  box(0,13,2.49,.4,1,.84,5)
  cyl(0,16,0,1.12,2,1)
  box(0,2,-7.8,1.87,6,.55,2);box(0,5,-6,1.88,.54,3.6,2)
  group=1;box(0,-5,-14,4.7,6,1.64,2)
 group=3;cyl(0,length+5,0,2.13,17,1,n=24)
 for j in range(4):cyl(0,length+8+j*1.13,0,2.25,.39,3,n=24)
 # Wrist cuff, fitted glove, articulated fingertips, cloth folds.
 group=4
 if not pistol:
  line((-28,-19,-29),(-9,13,-8),6.03,7,.77,15)
  for j in range(6):line((-13-j,6-j*2,-13-j*1.38),(-12-j,7-j*2,-12-j*1.38),5.42-j*.12,7,.89,14)
  line((-12,8,-11),(-8,14,-7),5.29,1,.81,16)
  box(-11.1,11,-5.78,6.72,5.64,1.7,2,.65,(.45,0,.31))
  bulb(-4.66,18,-4.8,10.6,12.8,7.9,8)
  for j in range(4):
   a=15+j*2.42;line((-4,a,-5),(1.9,a,-4.1),1.37,8,.9);line((1.9,a,-4.1),(3.9,a,-.38),1.23,1)
   bulb(-4.9,a,-6.19,3,2.48,2.7,1)
  for j in range(5):
   x=-7.82+.37*j
   bulb(x,13.73+1.47*j,-2.83,2.72,3.81,4.11,1,(.3,.4,-.11))
   box(x-.8,13.73+j*1.47,-2.03,1.78,2.24,1.22,2,.36,(.3,.4,-.11))
  line((-7,15,-4),(-4.6,21,2.1),1.65,8);line((-4.6,21,2.1),(-.95,23,3.36),1.47,1)
 group=5
 line((12,-35,-25),(3,-13,-10),5.55,7,.83,16)
 line((5,-17,-14),(3,-12,-10),5.43,1,.9,16)
 bulb(2.4,-8 if not pistol else -5,-9.1,9.4,12,11,8)
 for j in range(3):line((4,-7,-8.8-j*2),(0,-2,-8.8-j*2),1.35,1)
 line((4,-6,-5.1),(2,1,-5.1),1.28,8)
 if pistol:line((-11,-28,-22),(-2,-7,-10),5.5,7,.74);bulb(-2,-5,-10,8.4,10.4,9.4,8)
 save('gun'+str(i))
# Open palm for surface swimming. Wrist is the origin. Mirror for right hand.
init();group=0
line((-14,-41,-12),(-1.3,-4,-.86),6.8,7,.68,20)
for i in range(9):
 a=i*2.5+4
 line((-.35*a-.61,-a-1.63,-.29*a-.17),(-.35*a,-a,-.29*a),4.64+a*.079,7,.914,16)
line((-2.1,-6,-1.6),(-.41,-.85,-.17),4.92,1,.83,20)
line((-1.47,-4.24,-1.17),(-1.1,-3.08,-.84),4.82,2,.96,20)
box(-1.1,-3.4,3.14,4.9,2.6,.73,1,.29,(.32,0,-.29))
for j in range(5):box(-2.35+.63*j,-3.41-.17*j,3.49,.26,1.13,.18,3,.06,(.32,0,-.29))
bulb(0,2.78,.04,8.73,10.93,4.96,8,n=18)
bulb(.2,6.84,.14,10.28,8.42,4.6,8,n=18)
bulb(2.69,4.42,-.78,5.76,8.26,4.59,8,(.11,-.26,-.45))
# Lapped back-of-hand patches, seam and a capped thumb.
box(-.21,4.11,2.16,6.52,5.78,.76,1,.34,(-.028,0,.03))
for j in range(3):box(-.24,3+j*1.06,2.57,4.95+j*.33,.44,.22,8,.088,(0,0,-.05))
line((2.93,4.3,-.54),(6.15,7.8,-1.59),1.61,8,.84,14)
bulb(6.01,7.71,-1.56,2.82,3.06,2.95,1)
line((6,7.7,-1.61),(7.18,10.21,-2.55),1.41,1,.86,14)
bulb(7.1,10.16,-2.55,2.41,2.71,2.45,1)
for j,(x,y,s,l) in enumerate([(-3.47,8.3,-1.18,6.45),(-1.09,9.02,-.54,7.97),(1.22,9.56,.18,8.56),(3.53,9.08,.96,8.08)]):
 r=1.06 if j==0 else 1.15
 box(x,y-.96,1.71,2.09,2.81,1.96,1,.56,(.02,0,-s*.113))
 box(x,y-.99,2.63,1.51,1.5,.4,2,.18,(.02,0,-s*.113))
 prev=(x,y-.45,.13)
 for k,(t,z) in enumerate([(.46,.075),(.76,-.53),(1,-1.36)]):
  point=(x+s*t,y+l*t,z)
  line(prev,point,r,8 if k==0 else 1,.926,12)
  bulb(*point,r*1.87,r*1.99,r*1.87,1,n=10)
  if k<2:box(x+s*t*.86,y+l*t-.92,z+r*.84,1.57,1.29,.56,1,.25,(-.09-k*.16,0,-s*.096))
  prev=point;r*=.91
save('paddle')
# Pair of armoured sleeves and a compact trail bike cockpit.
init();group=0
for s in (-1,1):
 line((s*6.9,0,0),(s*20,-2,3.5),1.54,2)
 line((s*20,-2,3.5),(s*35,-5,2.65),1.62,1)
 line((s*20,-2.1,4.92),(s*35.21,-5.3,4.19),.36,3)
 line((s*27,0,3.4),(s*19,3,2.92),.42,4)
 for j in range(11):line((s*(22+j),-2.2-j*.22,3.36-j*.06),(s*(22.4+j),-2.3-j*.22,3.36-j*.06),1.77,2)
 box(s*17,-1,3.5,5.11,5,4.21,1,.5)
 for j in range(3):box(s*(15.7+j*1.3),-3.61,4,1,.58,1.24,[5,3,2][j],.2)
 line((s*10,0,-6),(s*10,2,3),1.77,3)
 line((s*15,0,3),(s*6,12,6.7),.56,1)
 line((s*16,0,3.2),(s*23,6,13),.57,2)
 bulb(s*23,6,13,2,2,2,3)
 line((s*23,6,13),(s*38,5,9),.42,2)
 box(s*30,6,3,15,2.5,7.2,0,.82,(-.37,.23*s,.18*s))
 box(s*30,4.87,3,14,.52,3.55,10,.11,(-.37,.23*s,.18*s))
 line((s*36,-36,-18),(s*28,-9,-1),6.4,7,.73)
 for j in range(6):
  line((s*(29+j*.58),-10-j*2,-3-j*1.26),(s*(29.6+j*.58),-12-j*2,-4.2-j*1.26),5.76+j*.15,7,.87,16)
 line((s*29,-12,-2.4),(s*28,-8,.24),5.33,1,.82)
 bulb(s*28,-6,2.69,10.4,11.46,9.4,8)
 for j in range(4):
  a=s*(24.26+j*2.46)
  bulb(a,-5.82,5.8,2.62,7.95,3.11,1,(.38,0,0))
  box(a,-6.3,6.82,2.16,3.64,1.78,2,.48,(.36,0,0))
  line((a,-3.8,6.26),(a,-1,4.31),1.45,8,.91)
  line((a,-1.07,4.41),(a,-1.59,1.62),1.34,1,.81)
 line((s*25,-8,3),(s*22,-6,1),1.84,1)
line((-12,0,0),(12,0,0),1.61,2)
box(0,0,-4.9,24,16,9,1,1.8)
box(0,4,3.81,18,7,10,2,1.32,(-.27,0,0))
box(0,.54,4.44,16.77,.94,8.74,1,.76,(-.27,0,0))
box(0,-.07,4.54,14.79,.21,6.31,6,.09,(-.27,0,0))
for j in range(11):box(-6.51+j*1.29,-.99,6.3,.93,.23,.74,9 if j<8 else 5,.025)
for s in [-1,1]:
 cyl(s*8,-2,-1,2.38,4.93,2,(0,0,0))
 cyl(s*8,-2,1.77,1.84,.73,3,(0,0,0),6)
 cyl(s*8,-2,2.16,.99,.17,1,(0,0,0),6)
save('bike')
# Segments in neutral combat stance. Front is +Blender Y.
for distant in [False,True]:
 init();group=0
 bulb(0,0,94,35,25,31,7)
 bulb(0,1,121,43,27,54,7)
 box(0,1,121,37,27,40,11,3)
 box(0,15,123,27,4,25,8,1.5)
 for j in range(5):box(0,17.6,115+j*3.5,26,1,1.2,1,0)
 for j in range(3):
  x=(j-1)*10.25;box(x,18,113,9.23,8,16,7,.94);box(x,22,117,9.47,2,5.35,8,.42)
 box(0,-15,122,29,13,36,8,3.1)
 for j in range(4):box(0,-21.7,115+j*5,24,2,2,7)
 line((-11,-16,133),(-14,-20,171),.4,1)
 for s in [-1,1]:
  box(s*14,4,137,6.33,25,11,8,1.67)
  box(s*18,0,103,8,13,13,7,1.3)
  box(s*12,-14,136,5,2,12,9,0)
 for j in range(3):bulb(0,1,141+j*2.61,34-j*2,28,10,8)
 if not distant:
  for s in (-1,1):
   for j in range(4):
    box(s*15.4,13.9,126+j*3.64,5.1,3.22,1.07,7,.21)
   line((s*14,13.3,132),(s*7,18.6,119),1.17,8)
   line((s*9,-6,142),(s*11,-15,95),1.53,2)
   box(s*18.5,3,112,6.43,13.4,16.2,8,.77)
   for j in range(4):bulb(s*18.4,4.5,105+3.7*j,7.2,13.1,3.2,7)
  box(0,15.9,133,18.5,3,5.51,1)
  for j in range(6):box(-6.7+2.53*j,17.53,133,2,1.1,3.77,7)
 group=1
 bulb(0,3,158,22.1,23.7,28,1)
 bulb(0,9,154,18,18,17,8)
 bulb(0,1,166,26,29,19,7)
 box(0,8,164,23,18,4,11,1.52)
 box(0,16,160,21,5,7,1,1.54)
 for s in [-1,1]:
  bulb(5*s,18,160,9.21,4.9,5.3,6)
  box(12*s,2,158,4.2,9,12,2,1.1)
  box(12*s,4,166,2,9,4,1)
 box(0,15,170,6.4,7,6.3,2,.76)
 line((11,4,154),(5,21,153),.54,1)
 for s in [-1,1]:
  group=2 if s<0 else 4
  line((s*10,0,92),(s*14,3,51),10.1,7,.76)
  box(s*17,0,70,9,15,18,8,2)
  bulb(s*14,4,52,15.6,18,19,7)
  box(s*14,11,52,13,7,16,1,2.5)
  group+=1
  line((s*14,3,52),(s*15,-2,14),7.56,7,.79)
  for j in range(3):bulb(s*15,-1,22+j*3,15.3,16,9,7)
  box(s*15,-1,14,13,15,19,8,2)
  box(s*15,5,6,14,27,11,1,3)
  box(s*15,5,1.66,14.2,27,3.17,2,.76)
  group=7 if s<0 else 8
  mid=(s*27,16,116 if s>0 else 111);hand=(5,31 if s>0 else 55,127)
  line((s*20,3,137),mid,8.65,7,.75)
  bulb(s*20,4,135,18,20,20,7);box(s*27,3,134,5,11,9,9,.86)
  if not distant:
   for j in range(4):bulb(s*26,10,119+j*2.91,16.1,16,6.33,7,(.31,0,0))
   box(s*27,16,116 if s>0 else 111,12,11,13.1,8,1.8)
  group=9 if s<0 else 10
  line(mid,hand,6.7,7,.65);bulb(*hand,10,11,12,1)
 group=6
 if not distant:
  for j in range(9):box(7,29+j*2.1,139,6,1.14,.94,1)
  for j in range(3):cyl(7,73+j*2,134,2.66,1,2)
  line((7,23,130),(6,40,110),1.23,8)
  line((6,40,110),(7,60,131),1.23,8)
 box(7,36,134,7,57,9,2,.71);cyl(7,70,134,2.12,27,1);box(7,38,125,5,8,16,1)
 cyl(7,30,141,3.4,16,1);box(7,32,142,2,3,2,3)
 save('soldierFar' if distant else 'soldier')
Path('web/assets/arms.js').write_text('globalThis.PARTS='+json.dumps(out,separators=(',',':'))+';')
