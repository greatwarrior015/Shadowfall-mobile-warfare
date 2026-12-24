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
 box((.03,.35,-.755),(.646,.93,1.31),rub,.12,-.31)
def energy(y,r,color,x=0,z=0):
 cyl(y,r,.146,black,z,x)
 for k,c in enumerate([steel,black,color,rub,gold]):
  ring(y-.081-k*.009,r*(.971-.136*k),r*.054,c,z,x)
 cyl(y-.128,r*.354,.083,color,z,x)
 for i in range(16):
  a=pi*i/8
  box((x+r*.793*sin(a),y-.115,z+r*.793*cos(a)),(r*.061,.043,r*.153),color if i%2==0 else silver,0).rotation_euler[1]=a
# Swept-wing hunters with rotating field cages. Widths 31 to 44 meters.
for model,color,skin,edge in [(0,lilac,indigo,silver),(1,amber,cu,bronze),(2,lime,petrol,cer)]:
 rng=random.Random(430+model)
 w=[16,18,22][model]
 body([(0,-10,1.8,.15,.3),(0,-6,1.08,2,1.07),(0,-2,.4,4.45,2.25),(0,2,.2,4.7,2.35),(0,5,0,3.08,2.2),(0,7,.28,1.56,.75)],blk,14,.14)
 body([(0,-8,2,.15,.22),(0,-4,2.03,1.42,.61),(0,1,2,1.8,.96),(0,5,1.4,1.7,.56),(0,7.3,.9,.47,.18)],skin,10,.066)
 for j in range(9):
  box((0,-3.45+j*.83,2.641+.18*cos(j*.65)),(1.35,.39,.215),dark,.062)
 # tilted reactor faces toward ground
 before=len(parts)
 for rad,y,depth,m in [(3.1,-.16,1.77,black),(2.86,-1.1,.36,skin),(2.71,-1.35,.16,gold),(2.4,-1.39,.21,gun if False else rub),(2.22,-1.57,.12,color),(2.01,-1.73,.27,dark),(1.73,-1.91,.36,black),(1.42,-2.12,.15,color),(1.26,-2.26,.17,skin),(.979,-2.45,.17,color)]:cyl(y,rad,depth,m,0,0,32)
 for j in range(40):
  a=j*pi*.05;box((2.55*sin(a),-1.61,2.55*cos(a)),(.217,.59,.461),steel if j%2 else blk,.038).rotation_euler[1]=a
  box((1.74*sin(a+.052),-2.07,1.74*cos(a+.052)),(.083,.111,.311),color if j%3 else gold,0).rotation_euler[1]=a+.231
 for o,m in parts[before:]:
  o.matrix_world=Matrix.Translation((0,5.18,-.24))@Matrix.Rotation(pi+.0,4,'Z')@Matrix.Rotation(.26,4,'X')@o.matrix_basis
 for side in [-1,1]:
  def P(x,y,z):return (side*x,y,z)
  for j in range(3):
   a=[0,.27,-.24][model]
   r=w-j*2.71;t=[-9,5,-12][model]-2.5*j
   pts=[P(2,-4+j,.64-j*.79),P(4,6-j,.78-j*.79),P(r*.68,4+t*.41,.06-j*.55),P(r,t,2+model-j*.4),P(r*.64,t*.8-2,.65-j*.52),P(6,-6-j*.94,.36-j*.73)]
   if side<0:pts.reverse()
   panel(pts,1.29-.32*j,skin if j==0 else dark if j==1 else black,.137)
   rod(P(4.2,6-j,.87-j*.79),P(r*.68,4+t*.41,.18-j*.55),.137,edge,.082)
   rod(P(r*.68,4+t*.41,.155-j*.55),P(r,t,2+model-j*.4),.127,color if j==1 else gold,.035)
  for j in range(5):
   x=4.1+j*1.27;z=1.09-.07*j
   rod(P(x,4.88-.51*j,z),P(x+.82,-6-.78*j,z+.86),.34,dark,.16)
   rod(P(x,4.88-.51*j,z),P(x+.37,1.6-.51*j,z+.34),.245,gold,.095)
  for j in range(8):
   x=3.79+j*.692
   rod(P(x,3.11-j*.4,-.41),P(x+.79,-2.3-j*.34,-1.61),.138,blk,.17)
   rod(P(x,3.29-j*.4,-.41),P(x+.23,1.8-j*.4,-.74),.087,color,.078)
  # armored broadside nacelles
  for j in range(2 if model==1 else 1):
   x=(6.2+4*j)*side;b=-.5-3*j
   body([(x,b-6,-.27,1.12,1.01),(x,b-2,0,1.67,1.76),(x,b+3,0,1.32,1.49),(x,b+5,-.53,.81,.69)],dark,10,.11)
   for h in range(8):cyl(b-5.94+.37*h,1.21+h*.055,.184,gold if h==5 else blk,0,x,12)
   cyl(b-6.08,.961,.14,color,0,x,16)
   for a in range(3):
    cyl(b+4.65+.25*a,1.081-a*.108,.17,edge if a==0 else black,-.51,x,12)
   cyl(b+5.23,.584,.26,color,-.51,x,12)
   rod((x,b+1,.77),(x+side*3.04,b-3,5.8+model),.806,skin,.051)
   rod((x,b+.71,.31),(x+side*2.16,b+2.5,-3.61),.568,gold,.045)
  for j in range(3):
   x=2.311+j*.64
   rod(P(x,4.16,.25),P(x+2.51,7.44-j,-2.88-j*.26),.732,skin,.056)
   rod(P(x,4.78,.43),P(x+1.33,6.55-j*.51,-1.51),.129,color,.054)
  if model==2:
   for t in [-1,1]:
    pts=[P(8,-2,1),P(12,-6,5*t),P(11,3,10*t),P(8,6,11*t),P(10,1,7*t)]
    panel(pts,.65,skin,.108)
    rod(P(11,3,10*t),P(8,6,11*t),.113,color)
  if model==1:
   for j in range(5):rod(P(3.82+j*.57,-3+j*.31,.2),P(4+j*1.6,-3-j*.84,7.6-j*.83),.762,cu,.018)
  if model==0:
   for j in range(3):cable([P(3+j*.55,-4,.56),P(5+j*.7,-10,-.27),P(8+j*.83,-15,.4),P(11+j*1.26,-18,3.15)],.069,color)
 write('ship%d'%model)
# Kite dropship
body([(0,-9,0,.28,.37),(0,-4,0,1.68,1.31),(0,3.62,0,1.91,1.65),(0,6,-.14,.86,.83),(0,7,-.3,.234,.27)],steel,12,.097)
body([(0,1.45,1.14,.46,.44),(0,3.18,1.24,1.31,.834),(0,5.72,.535,1.05,.51),(0,6.91,-.11,.314,.17)],petrol,10,.041)
for side in [-1,1]:
 def P(x,y,z):return (side*x,y,z)
 pts=[P(.67,3.52,0),P(10.84,-3.9,.61),P(10.87,-5.77,.64),P(2.3,-3.62,0)]
 panel(pts,.54,cer,.096)
 rod(P(1.14,-2.1,.75),P(3.1,-7,4.35),.913,re,.167)
 panel([P(.95,-6,0),P(5.4,-8.2,.36),P(5.4,-9.21,.4),P(1,-7.04,.14)],.15,dark)
 for j in range(3):box(P(8+j*.84,-3.54,.85),(.5,2.3,.188),re,.051)
 cyl(-2.39,1.036,6.28,blk,0,3.13*side,16)
 cyl(-2.36,1.09,3.73,cer,0,3.13*side,16)
 for j in range(4):cyl(-4-j*.36,1.162-j*.046,.141,cu if j==1 else steel,0,3.13*side,14)
 cyl(-5.62,.827,.18,aqua,0,3.13*side,12)
 for j in range(4):
  cyl(-1+j*.44,.15,2.24,blk,-.23,side*(5.8-j*.42),8)
 rod(P(1.51,2.33,-.18),P(1.61,-2.6,-.34),.134,aqua)
write('kite')
