import bpy,math,os,struct,random,time
from mathutils import Vector, Matrix
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
# Blender coordinates, x across, y forward, z up
def mat(color,rough=.32):
 return (color,rough)
blk=mat(0x282f3b);rub=mat(0x141822,.82);dark=mat(0x424b5c,.39);steel=mat(0x8291a4);black=mat(0x0e141b,.23);cer=mat(0xe4d5bb,.36);silver=mat(0xc3cfdb,.26);cu=mat(0xb55324);gold=mat(0xd3984d,.23);re=mat(0xb63517,.49);petrol=mat(0x286575);bronze=mat(0x876442);indigo=mat(0x4c4074);aqua=mat(0x32ecff,-1);lilac=mat(0xbc69ff,-1);amber=mat(0xff6816,-1);lime=mat(0x62ffae,-1);led=aqua;l2=mat(0x0d93bb,-.7)
parts=[]
def register(o,m,b=0):
 if b>0:
  md=o.modifiers.new('Bevel','BEVEL');md.width=b;md.segments=2 if b>.07 else 1
  md.harden_normals=True
  md=o.modifiers.new('Normals','WEIGHTED_NORMAL')
 parts.append((o,m))
 return o
def mesh(v,f,m,b=0,smooth=False):
 me=bpy.data.meshes.new('Tool');me.from_pydata(v,[],f);me.update()
 if smooth:
  for p in me.polygons:p.use_smooth=True
 o=bpy.data.objects.new('plate',me);s.collection.objects.link(o)
 return register(o,m,b)
def box(loc,size,m,b=.025,a=0):
 x,y,z=[v/2 for v in size];v=[(i*x,j*y,k*z) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
 o=mesh(v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],m,b);o.location=loc;o.rotation_euler[0]=a;return o
def body(chunks,m,n=10,b=.0,smooth=False):
 # x, y, z, horizontal radius, vertical radius
 v=[];f=[]
 for i,(x,y,z,w,h) in enumerate(chunks):
  for j in range(n):
   a=2*pi*(j+.5)/n;v.append((x+w*cos(a),y,z+h*sin(a)))
   if i>0:
    k=(i-1)*n+j;t=(i-1)*n+(j+1)%n;f.append((k,k+n,t+n,t))
 f.append(tuple(range(n)));f.append(tuple(reversed(range(len(v)-n,len(v)))))
 return mesh(v,f,m,b,smooth)
def cyl(y,r,d,m,z=0,x=0,n=24):
 return body([(x,y-d/2,z,r,r),(x,y+d/2,z,r,r)],m,n,min(.025,d*.18,r*.15) if r>.12 else 0)
def ring(y,r,t,m,z=0,x=0,n=30):
 v=[];f=[];k=7
 for i in range(n):
  a=2*pi*i/n
  for j in range(k):
   b=2*pi*j/k;rad=r+t*cos(b);v.append((x+rad*cos(a),y+t*sin(b),z+rad*sin(a)))
   u=i*k+j;l=i*k+(j+1)%k;f.append((u,l,(l+k)%(n*k),(u+k)%(n*k)))
 return mesh(v,f,m,0,True)
def cable(pts,w,m):
 cv=bpy.data.curves.new('wiring','CURVE');cv.dimensions='3D';cv.bevel_depth=w;cv.bevel_resolution=1;cv.resolution_u=5;sp=cv.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for p,v in zip(sp.bezier_points,pts):p.co=v;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
 o=bpy.data.objects.new('line',cv);s.collection.objects.link(o);register(o,m)
def rod(a,b,r,m,r2=None,n=8):
 d=Vector(b)-Vector(a)
 o=body([(0,0,0,r,r),(0,d.length,0,r if r2 is None else r2,r if r2 is None else r2)],m,n)
 o.location=a;o.rotation_euler=d.to_track_quat('Y','Z').to_euler();return o
def panel(pts,h,m,b=.02):
 n=len(pts);vs=pts+[(x,y,z+h) for x,y,z in pts]
 return mesh(vs,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+((i+1)%n),n+i) for i in range(n)],m,b)
def write(name):
 parts.extend(arm)
 bpy.context.view_layer.update()
 dg=bpy.context.evaluated_depsgraph_get()
 out=open('native/assets/'+name+'.mesh','wb')
 for obj,(color,rough) in parts:
  o=obj.evaluated_get(dg);data=o.to_mesh();data.calc_loop_triangles()
  a=o.matrix_world;nn=a.to_3x3()
  p=[a@v.co for v in data.vertices]
  rgb=[((color>>j)&255)/255 for j in [16,8,0]]
  ns=[nn@n.vector for n in data.corner_normals]
  for t in data.loop_triangles:
   for i,j in zip(t.vertices,t.loops):out.write(struct.pack('<10f',*p[i],*ns[j],*rgb,rough))
  o.to_mesh_clear()
 print(name,out.tell()//120,'triangles',flush=True);out.close()
 bpy.data.batch_remove([ob for ob,m in parts]);parts.clear()
def glove():
 global arm
 start=len(parts)
 # supporting hand and segmented graphite suit
 rod((-.91,-.46,-2.14),(-.58,2.32,-.99),.58,rub,.43,14)
 for i in range(4):
  t=i*.34
  rod((-.91+.12*t,.28+t,-1.84+.41*t),(-.86+.12*t,.56+t,-1.72+.41*t),.57,dark if i%2==0 else blk,.5,14)
 rod((-.72,1.81,-1.18),(-.54,2.35,-.85),.475,blk,.415,12)
 box((-.41,2.68,-.796),(.85,.96,.64),rub,.22)
 for i in range(4):
  box((-.18,2.34+i*.231,-.647),(.991,.202,.31),blk,.073)
  box((-.746,2.34+i*.231,-.664),(.252,.21,.268),dark,.074)
 rod((-.63,2.37,-.731),(-.8,2.79,-.27),.145,rub,.128)
 rod((-.8,2.79,-.27),(-.786,3.104,-.198),.125,blk,.103)
 arm=parts[start:]
 del parts[start:]
 box((.03,.35,-.847),(.52,.689,1.53),rub,.12,-.31)
 box((.03,.112,-1.55),(.57,.71,.22),blk,.062,-.31)
 for i in range(4):box((.03,.144+.058*i,-1.37+.148*i),(.554,.628,.074),dark,.02,-.31)
 for q in (-1,1):
  rod((.21*q,.42,-1.19),(.21*q,1.224,-1.068),.052,steel)
  rod((.21*q,1.224,-1.068),(.21*q,1.326,-.42),.066,blk)
  rod((q*.171,.782,-.64),(q*.171,.657,-.916),.049,gold)
 box((0,-.54,-.652),(.65,1.027,.4),blk,.077,.194)
 box((0,-1.1,-.782),(.76,.352,1.14),dark,.085,-.074)
 for i in range(3):box((0,-1.31,-.44-i*.31),(.71,.117,.206),rub,.034,-.07)

def energy(y,r,color,x=0,z=0):
 cyl(y,r,.146,black,z,x)
 for k,c in enumerate([steel,black,color,rub,gold]):
  ring(y-.081-k*.009,r*(.971-.136*k),r*.054,c,z,x)
 cyl(y-.128,r*.354,.083,color,z,x)
 for i in range(16):
  a=pi*i/8
  box((x+r*.793*sin(a),y-.115,z+r*.793*cos(a)),(r*.061,.043,r*.153),color if i%2==0 else silver,0).rotation_euler[1]=a
# ion
cyl(2.2,.49,5.56,blk);cyl(.22,.76,1.56,blk);cyl(.25,.814,1.18,steel)
for i,(y,r,m) in enumerate([(-.69,.48,blk),(-.56,.58,gold),(-.5,.63,cu),(-.39,.71,blk),(-.31,.8,steel),(-.21,.82,blk),(.85,.824,rub),(.94,.83,gold),(1.04,.75,cu),(1.13,.69,blk),(1.21,.657,steel)]):cyl(y,r,.073,m)
for j in range(32):
 a=j*pi/16;box((.714*sin(a),-.155,.714*cos(a)),(.092,.29,.22),blk,.027).rotation_euler[1]=a
for i in range(7):ring(-.737-i*.006,.1+.058*i,.026,[led,l2,blk,steel,blk,gold,blk][i])
for j in range(18):
 a=j*pi/9;box((.294*sin(a),-.774,.294*cos(a)),(.026,.029,.105),led if j%3 else gold,.008).rotation_euler[1]=a
for side in [-1,1]:
 x=side
 box((x*.647,.61,.048),(.49,1.94,1.145),cer,.218)
 box((x*.898,.632,.14),(.042,1.32,.503),gold,.02)
 box((x*.927,.632,.14),(.062,1.24,.43),blk,.029)
 for j in range(5):
  box((x*.969,.18+.216*j,.144),(.028,.128,.296),led,.012,-.18)
 for y in [-.071,1.39]:
  for z in [-.284,.399]:
   rod((x*.876,y,z),(x*.915,y,z),.049,blk)
   box((x*.911,y,z),(.01,.065,.012),steel,.002,.5)
 box((x*.889,.713,-.238),(.029,1.082,.042),re,.009)
 box((x*.496,2.904,-.106),(.45,2.515,.746),cer,.19)
 box((x*.727,2.956,-.103),(.052,1.942,.322),blk,.025)
 for j in range(16):box((x*.761,2.13+.11*j,-.116),(.034,.046,.23),cu,.012,-.23)
 for j in range(3):cyl(2.918,.041,2.12,steel if j!=1 else l2,.312+j*.074,x*.523)
 cable([(x*.361,.35,.59),(x*.446,1,.872),(x*.388,2.21,.892),(x*.393,3.92,.832),(x*.314,4.449,.533)],.057,steel)
 cable([(x*.451,1.337,-.342),(x*.511,1.756,-.527),(x*.445,3.515,-.571),(x*.39,4.3,-.28)],.068,gold)
cyl(2.861,.258,2.99,blk,.606)
for j in range(30):ring(1.54+j*.078,.251,.033,cu,.621,n=16)
for y in [1.36,1.463,3.965,4.087]:
 cyl(y,.304,.105,gold if y in [1.463,4.087] else blk,.616)
for j in range(10):cyl(1.47+j*.255,.517,.092,steel if j%2 else gun if False else blk)
for j in range(12):cyl(4.13+j*.086,.568+.084*sin(j/23*pi),.032,[blk,steel,blk,gold][j%4])
for y,m in [(4.26,cer),(4.34,blk),(4.44,l2),(4.55,steel),(4.96,blk),(5.065,cu),(5.16,blk)]:cyl(y,.677,.077,m)
glove();write('ion')
# Volta, violet split conductor
glove()
body([(0,-.5,0,.48,.49),(0,.34,0,.91,.68),(0,1.66,0,.82,.58),(0,2.88,0,.5,.44),(0,4.54,0,.21,.22)],blk,10,.048)
energy(-.5,.565,lilac)
for side in [-1,1]:
 x=side
 for j in range(3):
  a=.12+j*.58
  panel([(x*.18,a-.52,.12),(x*.77,a-.04,.14),(x*.926,a+.73,.11),(x*.24,a+.36,.16)],.341,indigo if j!=1 else gold,.047)
  rod((x*.81,a+.21,.43),(x*.91,a+.672,.43),.024,lilac)
 body([(x*.29,.71,.38,.195,.26),(x*.53,1.48,.55,.258,.281),(x*.72,3.26,.319,.204,.554),(x*.59,4.41,.279,.113,.371),(x*.314,5.78,.189,.046,.044)],cer,7,.037)
 body([(x*.48,1.22,.551,.176,.24),(x*.712,2.91,.768,.163,.212),(x*.63,4.052,.61,.104,.22),(x*.342,5.54,.255,.032,.076)],gold,6)
 cable([(x*.29,.13,.529),(x*.57,1.34,.78),(x*.61,2.42,.914),(x*.534,4.18,.72),(x*.29,5.54,.254)],.031,lilac)
 cable([(x*.44,1.11,-.25),(x*.8,2.55,-.31),(x*.64,3.54,-.22),(x*.37,5.34,.076)],.068,steel)
 for i in range(9):
  rod((x*.756,1.11+i*.206,.126),(x*.871,1.29+i*.206,.456),.049,black,.026)
cyl(2.58,.14,4.05,lilac,.403)
for j in range(8):
 ring(.62+j*.403,.34+.068*cos(j),.058,black if j%2 else gold,.403)
 ring(.685+j*.403,.344+.068*cos(j),.025,lilac,.403)
write('volta')
# Helios, heavy angular furnace
glove()
cyl(1.91,.68,4.59,blk)
for j in range(8):
 a=j*pi*.25
 cyl(3.59,.196,2.85,steel,.561*cos(a),.561*sin(a),14)
 cyl(4.849,.21,.19,black,.561*cos(a),.561*sin(a),14)
for j in range(5):cyl(3.22+j*.317,.82,.17,black if j%2==0 else cu)
for i in [-1,1]:
 x=i*.737
 box((x,1.48,-.04),(.484,3.19,1.03),re,.148)
 box((x*1.28,1.38,.005),(.22,2.29,.63),black,.095)
 for j in range(11):
  box((x*1.452,.48+.177*j,0),(.068,.069,.41),amber if j%3 else gold,.017,.43)
 box((x*.781,.74,.556),(.453,2.104,.537),dark,.094)
 for j in range(4):box((x*.781,.093+j*.35,.819),(.341,.246,.098),rub,.022)
 for j in range(2):
  cable([(x*.8,.147,.012),(x*1.361,1.482,-.396-j*.076),(x*1.19,2.917,-.231),(x*.74,3.67,-.2)],.048,gold)
energy(-.486,.684,amber)
box((0,.92,.707),(.667,2.27,.618),re,.131)
box((0,.92,1.009),(.491,1.813,.083),black,.02)
for i in range(8):box((0,.22+i*.20,1.061),(.376,.103,.039),amber,.008)
cyl(2.776,.35,1.566,cu,.64)
for i in range(7):ring(2.15+i*.181,.345,.037,black,.64)
write('helios')
# Boreal, long precision lance
glove()
body([(0,-.527,0,.39,.43),(0,.22,0,.708,.562),(0,3.4,0,.544,.433),(0,6.42,0,.196,.173)],petrol,8,.04)
energy(-.522,.441,lime)
for side in [-1,1]:
 x=side
 body([(x*.32,-.243,.034,.24,.33),(x*.55,.553,.024,.262,.6),(x*.68,1.664,.01,.117,.61),(x*.471,4.36,0,.097,.283),(x*.24,6.3,0,.027,.15)],silver,7,.034)
 rod((x*.48,-.08,.187),(x*.57,1.44,.61),.051,gold)
 cable([(x*.582,.049,.24),(x*.734,.923,.37),(x*.74,1.73,.451),(x*.498,4.28,.226),(x*.27,6.23,.081)],.024,lime)
 for i in range(6):box((x*.636,1.9+i*.51,.06),(.206,.127,.478-i*.045),blk,.039)
 cyl(4.629,.051,4.024,lime,.255,x*.173)
 for i in range(3):rod((x*.155,.216+i*.6,.277),(x*.197,.58+i*.6,.767),.124,blk)
cyl(1.14,.333,2.211,dark,.766)
energy(.018,.369,lime,0,.766)
for j in range(12):cyl(.345+j*.134,.36,.049,blk if j%4 else gold,.766)
for j in range(7):ring(4.523+j*.265,.34-j*.018,.063,steel if j%2 else black)
write('boreal')
