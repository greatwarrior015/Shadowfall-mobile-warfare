# Four skinned Karo wardens. Bone is packed with material roughness.
exec(open('tools/industry.py').read().split('def write(name):')[0])
def register(o,m,b=0):
 if b:
  q=o.modifiers.new('cut','BEVEL');q.width=b;q.segments=1;q.harden_normals=True
  o.modifiers.new('Weighted','WEIGHTED_NORMAL')
 parts.append((o,(m[0],m[1]+bone*4)))
 return o
def loft(rows,m,n=10):
 v=[];f=[]
 for i,(x,y,z,u,w) in enumerate(rows):
  for j in range(n):
   a=j*2*pi/n
   v.append((x+cos(a)*u,y+sin(a)*w,z))
   if i:
    a=(i-1)*n+j;b=(i-1)*n+(j+1)%n;f.append((a,b,b+n,a+n))
 f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
 return mesh(v,f,m,0,True)
def shell(x,y,z,w,d,h,m,tilt=0,n=10):
 a=[]
 for t in [-.97,-.62,0,.69,.96]:
  k=.17 if abs(t)>.9 else (.791 if t!=0 else 1)
  a.append((x,y+t*tilt,z+t*h,w*k,d*k))
 return loft(a,m,n)
def horn(a,b,c,r,m):
 rod(a,b,r,m,r*.61,8);rod(b,c,r*.63,m,.002,7)
flesh=mat(0x392631,.67); muscle=mat(0x604246,.56);bonewhite=mat(0xc7b7a1,.41); jet=mat(0x171921,.51);graph=mat(0x363c4d,.3);inc=mat(0xff5118,-1);lens=mat(0xffc371,-1);edge=mat(0x998d76,.23)
def build(k):
 global bone
 ch=mat([0x6a7685,0x947764,0x356470,0x932b22][k],.32)
 deco=mat([0xa5b6b4,0xc59b58,0x6facbe,0xe8b673][k],.22)
 emit=mat([0xff360f,0xff7711,0x32f2ff,0xff1739][k],-1)
 bone=0
 # curved abdominal cage, pelvis and spine
 loft([(0,-.1,1.04,.19,.14),(0,-.12,1.26,.35,.23),(0,-.11,1.47,.223,.152),(0,-.07,1.65,.31,.21),(0,0,1.95,.535,.32),(0,-.01,2.16,.47,.3),(0,.02,2.31,.217,.148)],flesh,14)
 shell(0,-.145,1.24,.344,.265,.215,jet)
 for j in range(6):
  shell(0,-.336-j*.017,1.45+j*.136,.127,.112,.088,graph,0,8)
  rod((0,-.444-j*.016,1.46+j*.136),(0,-.456-j*.016,1.50+j*.136),.032,emit)
 for side in (-1,1):
  i=side
  for j in range(4):
   a=.156+j*.048
   rod((i*.069,.153+j*.041,1.30+.174*j),(i*a,.08+.06*j,1.41+.174*j),.084,graph,.121)
   rod((i*.101,.207+j*.046,1.396+.174*j),(i*a,.165+.06*j,1.473+.174*j),.018,deco)
  for j in range(5):
   a=.208+j*.037
   rod((i*a,.031,1.32+.07*j),(i*(.24+j*.057),-.166,1.823+.04*j),.044,muscle,.079)
  # breastplates sweeping from lower sternum to shoulders
  loft([(i*.194,.176,1.688,.035,.069),(i*.218,.199,1.837,.156,.146),(i*.291,.194,2.044,.242,.178),(i*.313,.116,2.165,.207,.146),(i*.421,.086,2.246,.072,.065)],ch,10)
  rod((i*.062,.32,1.90),(i*.42,.309,2.151),.032,deco,.058)
  rod((i*.111,.345,1.88),(i*.38,.345,2.039),.017,emit,.008)
  shell(i*.33,-.231,2.121,.229,.254,.256,graph)
  horn((i*.321,-.184,2.221),(i*.443,-.44,2.435),(i*.462,-.713,2.71+k*.061),.132,ch)
  for j in range(3):
   rod((i*.32,-.12,1.943+j*.05),(i*.488,-.331,2.312+j*.05),.047,edge,.024)
  # exposed tendons
  rod((i*.285,.187,2.134),(i*.129,.226,2.497),.073,flesh,.053)
 shell(0,.254,1.563,.135,.1,.193,black)
 for j in range(4):shell(0,.358,1.466+j*.058,.049+j*.009,.026,.019,emit,0,7)
 shell(0,.278,1.949,.114,.084,.184,jet)
 rod((0,.376,1.838),(0,.375,2.066),.03,lens,.055)
 # sloping, multi-eyed alien skull
 bone=1
 shell(0,.091,2.31,.181,.184,.22,muscle,.081)
 loft([(0,.321,2.304,.093,.097),(0,.316,2.401,.163,.182),(0,.22,2.583,.251,.297),(0,.098,2.735,.273,.314),(0,-.05,2.882,.201,.31),(0,-.374,2.949,.088,.132)],jet,12)
 loft([(0,.41,2.54,.043,.051),(0,.369,2.69,.224,.147),(0,.216,2.785,.234,.219),(0,-.049,2.91,.197,.272),(0,-.411,3.038,.068,.135)],ch,12)
 for i in [-1,1]:
  # rising brow, nested eyes and jaw pincers
  horn((i*.029,.482,2.642),(i*.206,.397,2.71),(i*.375,-.127,2.973),.081,deco)
  for j in range(3):
   x=i*(.079+.057*j);y=.495-j*.031;z=2.592+.025*j
   shell(x,y,z,.041,.022,.029,lens if j==0 else emit,0,8)
  rod((i*.044,.48,2.544),(i*.263,.303,2.608),.031,ch,.07)
  horn((i*.221,.323,2.562),(i*.197,.522,2.376),(i*.066,.61,2.318),.075,deco)
  horn((i*.211,.236,2.575),(i*.301,.217,2.363),(i*.146,.398,2.176),.084,ch)
  for j in range(4):
   z=2.521-.038*j
   rod((i*.124,.47,z),(i*.009,.514,z-.045),.022,bonewhite,.003,6)
   rod((i*.236,.22-j*.074,2.61),(i*.309,.022-j*.094,2.375),.041,graph,.021)
  if k==2 or k==3:horn((i*.182,.143,2.784),(i*.336,-.17,3.01),(i*(.65 if k==3 else .39),-.46,3.34),.095,deco)
  if k==3:
   for j in range(4):
    horn((i*.13,-.08,2.85),(i*(.14+.089*j),-.29,3.08),(i*(.12+.198*j),-.43,3.46-.082*j),.063,edge)
 for ii in range(2):
  i=-1 if ii==0 else 1
  bone=2+ii
  x=i*.273
  shell(x,-.04,.954,.182,.193,.412,flesh,-.095)
  rod((x,-.18,1.226),(i*.378,.094,.734),.144,jet,.118)
  loft([(x,.143,.643,.094,.11),(x,.135,.802,.134,.157),(i*.378,.019,1.087,.155,.221),(i*.348,-.038,1.222,.104,.121)],ch)
  for j in range(3):rod((i*.44,.09,.838+j*.079),(i*.512,-.046,.946+j*.075),.027,edge,.018)
  bone=4+ii
  shell(x,.167,.699,.164,.168,.187,graph)
  horn((x,.21,.643),(x,.298,.779),(x,.286,.919),.093,deco)
  rod((x,.114,.574),(i*.332,-.154,.3),.143,jet,.103)
  rod((x,.206,.584),(i*.332,-.08,.227),.09,ch,.056)
  rod((x,.038,.57),(i*.332,-.249,.278),.046,edge,.024)
  horn((i*.332,-.139,.29),(i*.332,-.291,.274),(i*.329,-.405,.362),.061,graph)
  rod((i*.332,-.161,.29),(i*.307,.028,.104),.12,graph,.133)
  for j in range(-1,2):
   a=i*.301+.096*j
   horn((a,-.024,.112),(a+.021*j,.149,.109),(a+.043*j,.382-.051*abs(j),.006),.088,deco if j==0 else ch)
  bone=6+ii
  # asymmetric arms, pauldron, bracer and energy projector
  w=[.24,.345,.21,.3][k]
  shell(i*.531,-.016,2.027,.237,.257,.243,flesh)
  rod((i*.5,-.019,2.034),(i*.661,-.069,1.656),.158,muscle,.106)
  shell(i*.604,-.026,1.837,.128,.161,.212,jet)
  shell(i*.557,.017,2.145,w,.319,w*.865,ch,.03)
  for j in range(3):
   a=.491+j*.093
   horn((i*a,.256,2.082),(i*(a+.007),.038,2.324),(i*(a+.058),-.32,2.32),.049,edge if j==0 else graph)
  if k==1 or k==3:
   for j in range(3):
    x=i*(.593+j*.068)
    horn((x,.046-j*.15,2.273),(x+i*.149,-j*.153,2.479),(x+i*.281,-.207-j*.151,2.604),.098,deco)
   if k==1:shell(i*.693,.22,2.047,.187,.124,.233,ch)
  shell(i*.662,-.053,1.636,.13,.146,.153,graph)
  if ii==1 or k==3:
   x=i*.62
   rod((x,-.023,1.642),(x,.56,1.849),.145,rub,.149)
   for j in range(3):
    cyl(.247+j*.128,.205-j*.01,.123,ch if j!=1 else jet,1.779+j*.024,x,10)
   barrel=1.25 if k!=2 else 1.65
   cyl((.57+barrel)*.5,.125,barrel-.57,jet,1.862,x,12)
   for j in range(6):
    ang=pi*j/3
    rod((x+.154*cos(ang),.51,1.862+.154*sin(ang)),(x+.105*cos(ang),barrel,1.862+.105*sin(ang)),.032,ch if j%2==0 else emit,.023)
   cyl(barrel,.146,.087,graph,1.862,x,12);cyl(barrel+.051,.092,.04,emit,1.862,x,12)
  else:
   rod((i*.661,-.074,1.628),(i*.667,.239,1.184),.153,muscle,.125)
   shell(i*.692,.103,1.433,.173,.207,.293,ch,-.173)
   for j in range(3):horn((i*.766,.21,1.56-j*.09),(i*.843,.037,1.631-j*.09),(i*.866,-.177,1.748-j*.09),.047,deco)
   shell(i*.647,.279,1.118,.134,.129,.152,jet)
   for j in range(4):
    a=i*.628+.059*(j-1.5)
    horn((a,.306,1.103),(a+.016*j,.416,.973),(a+.029,.355,.826+j*.016),.045,edge)
def write(k):
 bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
 with open('native/assets/warden%d.mesh'%k,'wb') as out:
  for obj,(col,r) in parts:
   o=obj.evaluated_get(dg);me=o.to_mesh();me.calc_loop_triangles();a=o.matrix_world;nn=a.to_3x3()
   p=[a@v.co for v in me.vertices];ns=[nn@n.vector for n in me.corner_normals]
   rgb=[((col>>j)&255)/255 for j in [16,8,0]]
   for tri in me.loop_triangles:
    for i,j in zip(tri.vertices,tri.loops):out.write(struct.pack('<10f',*p[i],*ns[j],*rgb,r))
   o.to_mesh_clear()
  print(k,out.tell()//120,'triangles',flush=True)
 bpy.data.batch_remove([o for o,m in parts]);parts.clear()
for k in range(4):build(k);write(k)
