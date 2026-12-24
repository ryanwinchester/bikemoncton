"""Works out the plan of the Magnetic Hill Zoo from the survey: paths at their real width, enclosures drawn back from the paths, fences with their
kinds, guard rails, paving, trees. Writes src/core/zoo-plan.js. Run: python3 tools/zoo-layout.py [plot.png]"""
import json,sys,math,random
from shapely.geometry import Polygon,LineString,Point,box as Box
from shapely.ops import unary_union,linemerge
S=json.load(open('docs/survey/zoo.json')); st=S['street']; BD={b['id']:b for b in json.load(open('public/data/buildings.json')) if -8600<b['p'][0]<-7990 and -5830<b['p'][1]<-5340}
pairs=lambda p:[(p[i],p[i+1]) for i in range(0,len(p),2)]
OUT={e['name']:Polygon(e['outline']) for e in st['enclosures']}
A='asphalt'
# ---------- paths: [id (0 = new), name, width, surface, points]. Equal points are the same crossing
PA=[
[702283887,0,4,A,[(-8331.6,-5560.2),(-8333.6,-5556.5),(-8334,-5551),(-8318.8,-5512.5),(-8316.7,-5509.6),(-8313.5,-5507.6),(-8296.8,-5495.4),(-8293.2,-5490.2)]],
[702283888,0,4,A,[(-8334,-5551),(-8342,-5552),(-8350,-5555.3),(-8357,-5559),(-8361.5,-5561.4),(-8365.5,-5560.6),(-8369,-5557),(-8374.5,-5547.6),(-8379.5,-5542),(-8386.5,-5538.6),(-8398,-5537.4),(-8407.2,-5537.6),(-8415.4,-5539.3)]],
[702283889,0,3,A,[(-8415.4,-5539.3),(-8376.2,-5478.6),(-8375.3,-5475.8),(-8375.4,-5472.6),(-8376.3,-5470),(-8377.7,-5467.9),(-8379.8,-5466),(-8408.5,-5446.2),(-8412.2,-5445.4),(-8415.7,-5446.1),(-8418.8,-5447.7),(-8421.5,-5450.7),(-8432.6,-5467.2),(-8436.4,-5471.6),(-8436.7,-5475.7)]],
[702283890,0,5,A,[(-8436.7,-5475.7),(-8442,-5489.7),(-8455.8,-5510),(-8462.4,-5518.5),(-8468.4,-5527.2),(-8466.8,-5530.3),(-8441.2,-5547.6),(-8436.5,-5549.3),(-8432,-5549.8),(-8426.8,-5549.2),(-8422.4,-5547.1),(-8418.4,-5544.1),(-8415.4,-5539.3)]],
[702283891,0,4,A,[(-8436.7,-5475.7),(-8458.9,-5466.6),(-8462.6,-5466.2),(-8465.4,-5467.4),(-8467.7,-5469.8),(-8473.5,-5481),(-8475.7,-5483.3),(-8479.2,-5484.9),(-8484.1,-5485.6),(-8487.9,-5484.9),(-8491.6,-5482.6),(-8495.6,-5479),(-8498.8,-5474.5),(-8500.9,-5470.6),(-8501.4,-5465.9),(-8500.9,-5460.5),(-8498.4,-5444.8),(-8496.5,-5439.3),(-8493.8,-5434.3)]],
[702283892,0,5,A,[(-8493.8,-5434.3),(-8486.1,-5419.7),(-8484.5,-5414),(-8484.5,-5395.7),(-8484.1,-5392),(-8483.3,-5391),(-8482,-5389.3),(-8478.2,-5386.6),(-8473.8,-5384.8),(-8469.1,-5384.5)]],
[702283893,0,7,A,[(-8469.1,-5384.5),(-8463.9,-5385.3),(-8458.2,-5387.2),(-8453.7,-5389.8),(-8433.9,-5404.5),(-8421.3,-5412.2),(-8392.9,-5430.7),(-8387.3,-5432.9),(-8381,-5432.6),(-8359.5,-5423.8)]],
[702283894,0,4,A,[(-8359.5,-5423.8),(-8354.2,-5393.9),(-8354.6,-5390.1),(-8356.1,-5386.8),(-8358.5,-5383.9),(-8361.5,-5382.2),(-8364.9,-5382),(-8368.6,-5382.6),(-8372,-5383.7),(-8396.8,-5395.5),(-8401.9,-5397.9),(-8408.2,-5402.4),(-8421.3,-5412.2)]],
[702283895,0,3,A,[(-8396.8,-5395.5),(-8398.8,-5389.5),(-8401.2,-5384.6),(-8405,-5381),(-8410.4,-5377.6),(-8414.8,-5375),(-8422.4,-5373),(-8462.3,-5374.1),(-8481.9,-5372.1),(-8482.3,-5374.1),(-8490,-5376),(-8491.4,-5377.2),(-8491.7,-5379),(-8491,-5380.8),(-8483.3,-5391)]],
[702283896,0,3,A,[(-8469.1,-5384.5),(-8462.3,-5374.1)]],
[702283897,0,2.6,A,[(-8481.9,-5372.1),(-8487.1,-5371.5),(-8489.9,-5369.5),(-8495.3,-5370.3)]],
[702283898,0,3,A,[(-8396.8,-5395.5),(-8391.5,-5389.4),(-8385,-5385.6),(-8380.5,-5383.4),(-8376.8,-5382.6),(-8372,-5383.7)]],
[702283899,0,5,A,[(-8359.5,-5423.8),(-8354.8,-5434),(-8353.6,-5437),(-8349.6,-5445),(-8346.2,-5449.4),(-8335.6,-5463.6),(-8332.2,-5467.2),(-8325,-5472),(-8312.6,-5477.8),(-8303.4,-5483.5),(-8293.2,-5490.2),(-8249.6,-5517.9),(-8230.7,-5528.4),(-8209.3,-5539.3),(-8188.2,-5547.2),(-8175.4,-5552.9),(-8161.5,-5559.2),(-8149.4,-5567.4),(-8141.8,-5572.9),(-8138.5,-5574.4),(-8135,-5574.4),(-8131.9,-5573.4),(-8125.8,-5570.5)]],
[702283900,0,2.5,A,[(-8293.2,-5490.2),(-8289.7,-5485.2),(-8285.9,-5482.2),(-8277.6,-5476.4),(-8273.2,-5471.8),(-8267.5,-5466.2)]],
[702283902,0,3.5,A,[(-8312.6,-5477.8),(-8306,-5470),(-8298.2,-5463.6),(-8294.9,-5461.8),(-8290.3,-5461.2),(-8282.9,-5462),(-8267.5,-5466.2),(-8259.4,-5471.6),(-8254.9,-5473),(-8251,-5473),(-8246.1,-5470.7),(-8242.3,-5467.6),(-8238.6,-5463.6),(-8235.4,-5461.2),(-8232.2,-5460.4),(-8229.6,-5461.4),(-8228.2,-5463.6),(-8226.8,-5466.4),(-8223.6,-5480.6),(-8220.8,-5486),(-8216.2,-5490.6),(-8209.6,-5494.4),(-8204.4,-5496.1),(-8198.4,-5496.7),(-8191.7,-5496.1),(-8185.3,-5494.2),(-8173.4,-5489.2),(-8167.9,-5488.3),(-8161.9,-5488.6),(-8157.2,-5490.1),(-8154.8,-5492),(-8153.2,-5495.4),(-8153.3,-5498.8),(-8176,-5531.9),(-8176.8,-5535.4),(-8174.6,-5538.2),(-8126.6,-5571.4)]],
[702283903,0,4.5,A,[(-8125.8,-5570.5),(-8107,-5588.8),(-8099.9,-5596.8),(-8091,-5604.5),(-8078.4,-5614.7),(-8076,-5618),(-8075,-5622.3),(-8075,-5627.7),(-8076.3,-5640.6)]],
[702283904,0,2.8,A,[(-8076.3,-5640.6),(-8085.2,-5662.2),(-8088.9,-5668.2),(-8093,-5672.5),(-8096.1,-5675.7),(-8097.7,-5678.3),(-8097.9,-5681.2),(-8097.8,-5689.9),(-8098.7,-5693.6),(-8101.2,-5698.5),(-8102,-5701.7),(-8101.8,-5704.7),(-8100.5,-5708.1),(-8098,-5714.1),(-8095.2,-5725.2)]],
[702283906,0,2.5,A,[(-8058.7,-5709.6),(-8059.1,-5704.4),(-8059.2,-5701.6),(-8058.7,-5697.1),(-8057.4,-5692.9),(-8055.6,-5690),(-8051,-5684.2),(-8048.8,-5680.3),(-8047.2,-5675.7),(-8046.4,-5671),(-8046.8,-5665.9),(-8052.3,-5650.5),(-8053.9,-5648.6),(-8056.5,-5647.4),(-8076.3,-5640.6)]],
[702283907,0,3,A,[(-8359.5,-5423.8),(-8351.5,-5417.8),(-8345.6,-5416),(-8339.6,-5416),(-8333,-5418.9),(-8317.6,-5428.3),(-8314.3,-5428.9),(-8310.4,-5428.3),(-8294.8,-5417.7)]],
[702283908,0,3,A,[(-8333,-5418.9),(-8336.2,-5426.5),(-8342.6,-5437),(-8349.6,-5445)]],
[702283909,0,3,A,[(-8353.6,-5437),(-8360.9,-5441),(-8366.8,-5442.2),(-8372.8,-5442),(-8377.1,-5440),(-8392.9,-5430.7)]],
[702283912,0,3,'concrete',[(-8304.3,-5611.5),(-8304,-5618.2),(-8303,-5626)]],
[0,'Magnetic Hill Zoo',3,A,[(-8304,-5618.2),(-8304.8,-5616.2),(-8307.6,-5615.5),(-8312.8,-5615.4),(-8315,-5613.6),(-8315.6,-5608),(-8314.6,-5595.6)]],
[0,0,2.6,A,[(-8313.5,-5507.6),(-8325,-5508.6),(-8343,-5505.6),(-8352,-5503.4),(-8359.6,-5501)]],                          # to the wolf hut
[0,0,3,A,[(-8325,-5472),(-8319.2,-5472.6),(-8314.4,-5469.4),(-8306.8,-5463),(-8299.2,-5456.6),(-8296.4,-5455.6),(-8294.9,-5461.8)]], # along the wallabies
[0,0,2.5,A,[(-8217.5,-5535),(-8220,-5543),(-8218.6,-5554),(-8214.5,-5558),(-8203,-5555.6),(-8188.2,-5547.2)]],                # red-roofed washrooms
[0,0,2.5,'concrete',[(-8246.8,-5519.7),(-8249,-5527.4)]],                                                                  # Imaginarium
[0,0,3.5,A,[(-8251,-5473),(-8247,-5466),(-8246.4,-5458)]],                                                                 # playground
[0,0,2.4,A,[(-8425,-5413.6),(-8427,-5416)]]]                                                                               # washrooms
paths=[LineString(p[4]).buffer(p[2]/2,join_style=1,quad_segs=4) for p in PA]
B={i:Polygon(pairs(b['p'])) for i,b in BD.items()}; SK={s['name']:Polygon(s['outline']) for s in st['structures_missing_on_map']}
CAGE=[673256490,673256374,673256525,673256758,673256368]
house=unary_union([B[i] for i in B if i not in CAGE and i not in (673256460,1592390128)]+[SK[k] for k in SK if k not in('E deck pavilion','condor aviary')])
# ---------- decks (their heights are in core/zoo.js); only the area matters here
strip=lambda p,h:LineString(p).buffer(h,cap_style=2,join_style=2)
dock=strip([(-8247.9,-5516.9),(-8239,-5503.6)],1.1).union(Polygon([(-8242.6,-5503.8),(-8238.2,-5500.6),(-8235.4,-5504.6),(-8239.8,-5507.8)]))
decks=unary_union([Polygon([(-8315.9,-5595.2),(-8299.3,-5589),(-8301.8,-5576),(-8312.3,-5578),(-8316.4,-5580)]),strip([(-8313.6,-5580),(-8331.6,-5560.2)],2.6),
 strip([(-8095.2,-5725.2),(-8092.2,-5741),(-8080.4,-5738.8),(-8083.4,-5727.6),(-8076,-5725.6)],1.2),B[673256460],strip([(-8078.4,-5726),(-8077.2,-5742)],1.1),
 strip([(-8066,-5723.8),(-8046,-5719),(-8041,-5717),(-8046,-5715.8),(-8062.6,-5719.7),(-8063.4,-5717),(-8058.7,-5709.6)],1.2),SK['E deck pavilion'],dock])
# ---------- enclosures: [key, survey name, fence, height, fence by the path, height, guard rail, bare earth 0..1]
EN=[['bears','black bears','link',3.5,'galv',3.5,1,.25],['peccary','collared peccaries','link',1.8,'link',1.8,1,.85],['caribou','woodland caribou','link',1.8,'wall',1.8,0,.05],
['fowl','rhea and waterfowl yard','link',1.8,'link',1.8,0,.12],['deer','white-tailed deer','galv',2.4,'galv',2.4,0,.4],['jaguar','jaguars','galv',3.6,'galv',3.6,1,0],['ncat','N cat yard (empty, being renewed in April 2026)','galv',3.6,'galv',3.6,1,0],
['wolves','white wolves','link',3.6,'link',3.6,1,.75],['contact','contact paddock: fallow deer and alpacas','link',1.8,'boards',1.1,0,.9],['cougar','cougars','poles',5,'poles',5,1,.7],['tiger','Amur tiger','link',4.2,'link',4.2,1,0],
['horses','Tarpan horses','link',1.2,'link',1.2,0,.35],['goats','goats (contact)','link',1.8,'boards',1.1,0,.25],['nyard','N yard of the farm','white',1.2,'white',1.2,0,.05],['farm','farm paddock E','link',1.8,'white',1.2,0,0],
['turtle','turtle pond','link',.9,'link',.9,0,.1],['wallaby','red-necked wallabies (Wallaby Way)','boards',1.8,'boards',1.8,0,.05],['flamingo','flamingo and duck pond','link',1.2,'link',1.2,0,.1],['primates','primates','link',1.1,'link',1.1,0,0],
['zebra','zebra paddock','link',1.8,'link',1.8,0,.45],['watusi','Ankole-Watusi cattle','link',1.8,'link',1.8,0,.75],['sheep','Barbary sheep','galv',1.8,'galv',1.8,0,.12],['lion','African lion','link',4,'link',4,1,.08],['ostrich','ostrich','galv',1.8,'galv',1.8,0,.1],['camel','camel meadow','link',1.8,'link',1.8,0,.1]]
walk=unary_union(paths); rough={e[0]:OUT[e[1]] for e in EN}
rough['flamingo']=Polygon([(-8254.5,-5507.5),(-8248.6,-5514.6),(-8240,-5519.6),(-8231,-5521.5),(-8221.5,-5512),(-8221,-5500),(-8226,-5491.5),(-8236,-5489.6),(-8246.6,-5493),(-8253.6,-5498.6)]) # the water itself reaches a little further than the outline
rough['camel']=Polygon([(-8154,-5770.5),(-8103.4,-5809.8),(-8042.8,-5766),(-8037,-5756.6),(-8044,-5744.6),(-8074,-5745.6),(-8092,-5745.6),(-8130.4,-5742.6)])
# ---------- paving besides the paths: [surface, polygon, room left in front of the enclosures; 0 = the enclosure gives way]
PAD=[[A,[(-8488.6,-5541),(-8488.6,-5524.5),(-8476,-5525.6),(-8466,-5521.5),(-8461,-5521.6),(-8452,-5522.6),(-8441,-5528),(-8439.6,-5541.6),(-8421,-5541),(-8414,-5534),(-8409,-5539),(-8411,-5550),(-8415,-5560),(-8428,-5561),(-8452,-5546)],1.5],
[A,[(-8458,-5388),(-8446,-5397.6),(-8443,-5413),(-8434,-5411),(-8421,-5420.4),(-8409,-5424.4),(-8397,-5434.6),(-8389,-5437),(-8380,-5436.6),(-8372,-5432.6),(-8372,-5426.4),(-8386,-5428),(-8394,-5424.4),(-8405,-5418.6),(-8408,-5410.4),(-8402,-5401.6),(-8410,-5398.6),(-8419,-5406.6),(-8431,-5398.6),(-8442,-5391.4)],.9],
[A,[(-8365,-5420),(-8358,-5432),(-8360,-5443),(-8353,-5453),(-8343,-5454.6),(-8332.6,-5449.4),(-8343.4,-5440.4),(-8337,-5429.6),(-8330,-5420.6),(-8339,-5414.2),(-8351,-5414.6)],.8],
['concrete',[(-8313.4,-5621),(-8294.6,-5620.6),(-8293.6,-5611),(-8296.6,-5606.6),(-8302,-5606.6),(-8309.6,-5608.4),(-8314.6,-5609)],1],
['concrete',[(-8494.5,-5444.6),(-8488.2,-5445.6),(-8485.6,-5442.8),(-8481.2,-5437.6),(-8482.6,-5431.4),(-8491,-5427)],0],
['concrete',[(-8484.6,-5424),(-8477.4,-5424.4),(-8475.6,-5413),(-8484,-5412.6)],0],
['concrete',[(-8464,-5398.6),(-8448.6,-5403.4),(-8443.6,-5398),(-8459,-5389)],.7],
[A,[(-8476.4,-5472.6),(-8462.4,-5467.4),(-8457.4,-5463.4),(-8461.6,-5455.4),(-8469,-5452.6),(-8477,-5459.6)],.3],
['gravel',[(-8258.4,-5451),(-8255,-5432),(-8229.6,-5429.6),(-8228,-5452),(-8233.6,-5459),(-8246.4,-5459.4)],1]]
pads=[[s,Polygon(p).buffer(0),r] for s,p,r in PAD]; big=lambda g:max(g.geoms,key=lambda q:q.area) if hasattr(g,'geoms') else g
# enclosures drawn back from everything one can walk on
enc={}
for e in EN:
    k=e[0]; g=rough[k].buffer(0).difference(walk.buffer(1.9 if e[6] else .55,quad_segs=3))
    if k!='flamingo': g=g.difference(decks.buffer(.35))
    for s,p,r in pads:
        if r==0: g=g.difference(p.buffer(.25 if k=='tiger' else 1))
    if k=='primates': g=g.difference(B[673256398])
    enc[k]=Polygon(big(big(g).buffer(-.4,join_style=2).buffer(.4,join_style=2)).exterior).simplify(.22)
for a in enc: # neighbours never overlap: the larger one gives way
    for b in enc:
        if a!=b and enc[a].area>enc[b].area and enc[a].intersection(enc[b]).area>.3: enc[a]=Polygon(big(enc[a].difference(enc[b].buffer(.3,join_style=2))).exterior).simplify(.15)
allN=unary_union(list(enc.values())+[SK['condor aviary'],OUT['macaws'],OUT['barn owls']]); padG=[]
for s,p,r in pads:
    g=p.difference(house.buffer(.05)); g=g.difference(allN.buffer(r or .05,quad_segs=2)) if s!='gravel' else g
    padG.append([s,big(big(g).buffer(-.3).buffer(.3)).simplify(.18)])
walkAll=unary_union([walk]+[g for _,g in padG]+[decks])
# ---------- fences
CUT=unary_union([LineString([(-8482.6,-5431.4),(-8486.2,-5438.4)]).buffer(1.2,cap_style=2),Box(-8478.6,-5422.5,-8473.6,-5413.5),LineString([(-8486.4,-5438.2),(-8488.6,-5443)]).buffer(1), # tiger glass, truck
 Box(-8367.1,-5497.6,-8358.9,-5491.4),LineString([(-8355.4,-5452.6),(-8349.6,-5455)]).buffer(1.9,cap_style=2)]); FN=[] # wolf huts
def add(kind,h,g,mn=.8):
    if g.is_empty: return
    if g.geom_type=='MultiLineString': g=linemerge(g)
    for l in (g.geoms if hasattr(g,'geoms') else [g]):
        if l.geom_type=='LineString' and l.length>mn: FN.append([kind,h,[(round(x,1),round(z,1)) for x,z in l.simplify(.12).coords]])
solid=house.union(CUT).union(B[673256398].buffer(.1))
def two(ring,s,a,ha,b,hb): add(a,ha,ring.intersection(s).difference(solid)); add(b,hb,ring.difference(s).difference(solid))
for e in EN:
    k=e[0]; ring=LineString(enc[k].exterior.coords)
    if k in('turtle','flamingo'): add(e[2],e[3],ring.difference(dock.buffer(.05)))
    elif k=='wallaby': two(ring,LineString([(-8301,-5447),(-8322,-5429),(-8334,-5446),(-8334,-5458),(-8328,-5466.6)]).buffer(5.5),'boards',1.8,'link',1.8)
    elif k=='wolves': two(ring,Box(-8376,-5470,-8352,-5440).union(LineString([(-8353,-5454),(-8338,-5466)]).buffer(3)),'boards',2,'link',3.6)
    elif k=='contact': two(ring,LineString([(-8415,-5447),(-8381,-5470),(-8379,-5485),(-8392,-5502)]).buffer(5.5),'boards',1.1,'link',1.8)
    elif k=='goats': two(ring,LineString([(-8350,-5393),(-8344,-5380)]).buffer(1),'boards',1.1,'link',1.8)
    elif e[2]==e[4]: add(e[2],e[3],ring.difference(solid))
    else: two(ring,walkAll.buffer({'goats':3,'farm':6,'bears':6,'caribou':5}.get(k,3.2)),e[4],e[5],e[2],e[3])
guard=[Point(0,0).buffer(1)]
def rail(g,own):
    g=g.intersection(walkAll.buffer(4.5)).difference(walkAll.buffer(.22)).difference(solid.buffer(.3)).difference(unary_union(guard))
    for q in enc:
        if q!=own: g=g.difference(enc[q].buffer(.5))
    n=len(FN); add('guard',1.1,g,2.2)
    for f in FN[n:]: guard.append(LineString(f[2]).buffer(1))
for e in EN:
    if e[6]: rail(LineString(enc[e[0]].buffer(1.35,quad_segs=3).exterior.coords).simplify(.1),e[0])
for o in(OUT['macaws'],SK['condor aviary']): rail(LineString(o.buffer(1.3,join_style=2).exterior.coords),'')
# outside: grey board fence towards the road and the car park, chain-link along the gravel roads in the south, east and north
FN+=[['perim',2.2,[(-8317.6,-5607.4),(-8322,-5603.6),(-8338,-5605.4),(-8372,-5607),(-8392,-5601.8),(-8431,-5589.6),(-8487,-5564.4),(-8509,-5548.6),(-8513,-5531),(-8512,-5497)]],
['link',1.8,[(-8512,-5497),(-8516,-5470),(-8512,-5436),(-8503,-5414.6),(-8500.4,-5404)]],['link',1.8,[(-8498.6,-5385.6),(-8504,-5371),(-8500,-5360)]],
['link',1.8,[(-8448,-5341),(-8428,-5352),(-8420,-5363),(-8394,-5360),(-8359,-5364),(-8347,-5371),(-8312,-5385),(-8290,-5398),(-8284,-5413),(-8262,-5426.6),(-8226,-5426.6),(-8222,-5444),(-8204,-5453),(-8180,-5466),(-8172,-5482),(-8152,-5484.6),(-8108,-5510.6),(-8090,-5522),(-8056,-5544),(-8040,-5573),(-8029,-5590)]],
['perim',2.2,[(-8281.6,-5608.6),(-8269,-5605.4),(-8259,-5607.6),(-8246,-5614.6),(-8222,-5631),(-8191,-5652)]],['link',1.8,[(-8191,-5652),(-8172,-5664),(-8182,-5682),(-8208,-5712),(-8192,-5737),(-8181,-5776),(-8174,-5809),(-8150,-5824),(-8112,-5819),(-8050,-5781),(-8018,-5752),(-8001,-5729)]],
['dark',2.2,[(-8183,-5573.6),(-8152,-5588.6)]],['dark',1.9,[(-8236,-5534),(-8224,-5540.4)]]]
# ---------- trees: single ones the survey names, then a loose scatter inside the wooded yards
TR=[]; T=lambda x,z,n,s:TR.append([x,z,n,s])
for x,z in [(-8464,-5528.8),(-8400,-5525),(-8396,-5521),(-8403,-5528),(-8394,-5527),(-8485,-5383),(-8478,-5381),(-8486.6,-5379.6),(-8463,-5380.6),(-8453,-5381),(-8411,-5367),(-8407,-5364),(-8415,-5365.6),(-8395.6,-5399.4),(-8408.6,-5414),(-8441.6,-5466.6),(-8445.4,-5465),(-8250,-5488),(-8245,-5489),(-8240,-5486.4),(-8233.6,-5487),(-8226.6,-5487.4),(-8167,-5566.4),(-8181,-5557),(-8184,-5564)]: T(x,z,'whitespruce',.86)
for x,z in [(-8481.6,-5385.4),(-8485.8,-5386.4),(-8479,-5377.6),(-8473,-5379)]: T(x,z,'bluespruce',1)
T(-8482,-5534.2,'wmaple',.55) # the lone maple in the paving, where the survey has it: left of the condor gable, clear of the ring
for i in range(16): T(-8212+(i%4)*12+(i*7%5),-5528+(i//4)*8+(i*3%4),'whitespruce',.75+.05*(i%6)) # spruce grove east of the pond
for q in [(-8234.7,-5522.6,'willow',1),(-8408,-5475,'norway',1),(-8141,-5524,'sugar',.95),(-8156,-5523,'shrub',1.6),(-8309,-5586,'wmaple',.9),(-8495,-5367.4,'birch',.8),(-8410.2,-5410.2,'crab',.55),(-8303,-5447.6,'sugar',.8),(-8332.6,-5410.2,'shrub',1.9)]: T(*q)
for t in json.load(open('docs/survey/parktrees.json'))['parks']['magnetic_hill']: # trees on the City's own list
    if -8545<t['x']<-7995 and -5830<t['z']<-5400 and 'doubt' not in t and math.hypot(t['x']+8479.1,t['z']+5531.1)>1: T(t['x'],t['z'],'fir' if 'fir' in t['species'] else 'ash',round(t.get('height_m',8)/(13 if 'fir' in t['species'] else 14),2))
for x,z in [(-8516,-5482),(-8522,-5470),(-8512,-5450),(-8520,-5444),(-8514,-5463)]: T(x,z,'redmaple',.7)
hedge=LineString([(-8277,-5611),(-8269,-5608.4),(-8260,-5610.6),(-8247.4,-5617.6),(-8223.4,-5634),(-8192.6,-5655)])
for i in range(int(hedge.length/4.6)): p=hedge.interpolate(i*4.6+1); T(round(p.x,1),round(p.y,1),'whitespruce',.5) # hedge along the car park
from shapely.ops import nearest_points
for t in TR: # no trunk on or right beside a path
    P=Point(t[0],t[1]); e=walkAll.boundary; d=walkAll.distance(P)
    if d>=.9 or d==0 and e.distance(P)>1.7: continue
    q=nearest_points(e,P)[0]; s=-1 if d==0 else 1; l=q.distance(P) or 1; t[0],t[1]=round(q.x+s*(P.x-q.x)/l*.9,1),round(q.y+s*(P.y-q.y)/l*.9,1); print('moved',t)
random.seed(5); keep=unary_union([walkAll.buffer(1.6),house.buffer(2.2),CUT.buffer(1.5)]+[LineString(f[2]).buffer(.9) for f in FN])
POOL={'bears':(-8399,-5557,9),'caribou':(-8452,-5560,12),'fowl':(-8430,-5542,8),'deer':(-8374,-5523,5),'wolves':(-8344,-5466,4),'wallaby':(-8320,-5456,4)}
def scatter(k,n,kinds,s0,s1,gap,region=None):
    g=enc[k].buffer(-1.6); g=g.intersection(region) if region is not None else g; x0,z0,x1,z1=g.bounds; got=0; a,b,r=POOL.get(k,(0,0,0))
    for _ in range(4000):
        if got>=n: break
        x,z=round(random.uniform(x0,x1),1),round(random.uniform(z0,z1),1); P=Point(x,z)
        if not g.contains(P) or keep.contains(P) or math.hypot(x-a,z-b)<r or any(math.hypot(x-t[0],z-t[1])<gap for t in TR): continue
        T(x,z,random.choice(kinds),round(random.uniform(s0,s1),2)); got+=1
W=['wmaple','redmaple','wbirch','wmaple']
scatter('bears',16,W,.8,1.05,4.5,Box(-8416,-5589,-8366,-5562)); scatter('peccary',9,W[:2],.8,1.05,4.5); scatter('caribou',5,W[1:3],.6,.8,8,Box(-8486,-5588,-8418,-5562)); scatter('fowl',6,['wmaple','redmaple','whitespruce'],.6,.85,6)
scatter('deer',30,W+['whitespruce','fir'],.7,1.05,4.6); scatter('jaguar',3,['wmaple'],.42,.55,6); scatter('wolves',30,W+['aspen'],.62,.95,4.6); scatter('cougar',3,['wbirch'],.4,.5,5)
scatter('wallaby',9,['redmaple','whitespruce','wmaple'],.6,.85,5.5,Box(-8322,-5470,-8301,-5434)); scatter('farm',2,['redmaple'],.5,.6,9); scatter('sheep',4,['shrub'],1,1.5,9); scatter('zebra',3,['shrub'],.8,1.1,12)
scatter('ostrich',26,['wmaple','aspen','wbirch','shrub'],.45,.7,4,Box(-8056,-5690,-8024,-5655)); scatter('camel',22,['shrub'],.8,1.6,6,Box(-8150,-5806,-8078,-5762)); scatter('camel',5,['whitespruce','aspen'],.4,.6,9,Box(-8152,-5806,-8100,-5772))
r1=lambda g:[round(v,1) for q in (g.exterior.coords[:-1] if hasattr(g,'exterior') else g) for v in q]
Z={'PATHS':[[p[0],p[1],p[2],p[3],r1(p[4])] for p in PA],'PAVED':[[s,r1(g),[r1(q.coords[:-1]) for q in g.interiors if Polygon(q).area>2]] for s,g in padG],'ENC':[[e[0],e[7],r1(enc[e[0]])] for e in EN],'FENCES':[[k,h,r1(p)] for k,h,p in FN],'TREES':TR}
js='// Written by tools/zoo-layout.py from docs/survey/zoo.json: do not edit by hand.\n'+''.join(f'export const {k} = [\n'+',\n'.join('  '+json.dumps(r,separators=(',',':')) for r in v)+'];\n' for k,v in Z.items())
open('src/core/zoo-plan.js','w').write(js); L={}
for k,h,p in FN: L[f'{k} {h}']=L.get(f'{k} {h}',0)+round(LineString(p).length)
print(len(js),'bytes',L,len(TR),'trees'); print({k:round(v.area) for k,v in enc.items()})
if len(sys.argv)>1:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    COL={'link':'k','galv':'#5588aa','boards':'#8a5a20','white':'#ff8800','guard':'r','perim':'#666600','poles':'k','wall':'#77aa44','dark':'#555500'}
    for n,(x0,x1,z0,z1) in enumerate([(-8520,-8290,-5630,-5330),(-8330,-7990,-5830,-5400)]):
        f,a=plt.subplots(figsize=(17,17*(z1-z0)/(x1-x0)))
        def fill(g,c,al=1,z=1):
            for q in (g.geoms if hasattr(g,'geoms') else [g]):
                if q.geom_type=='Polygon': a.fill(*q.exterior.xy,color=c,alpha=al,zorder=z,lw=0)
        for k,g in enc.items(): fill(g,'#bcd9a0'); c=g.representative_point(); a.text(c.x,c.y,k,fontsize=9,zorder=9,clip_on=True)
        for g in OUT.values(): a.plot(*g.exterior.xy,color='#b070d0',lw=.5,ls=':',zorder=3)
        for s,g in padG: fill(g,{A:'#c9b0a8','concrete':'#d8d8d0','gravel':'#e6dcc0'}[s],1,2)
        for g in paths: fill(g,'#a8a8a8',.8,3)
        fill(decks,'#b98d55',.8,4)
        for i,g in B.items(): fill(g,'#8a3030' if i not in CAGE else '#e0a0a0',.8,5)
        for g in SK.values(): fill(g,'#304a8a',.8,5)
        for k,h,p in FN: a.plot(*zip(*p),color=COL[k],lw=1.4 if k!='guard' else .9,zorder=6)
        for t in TR: a.plot(t[0],t[1],'^',color='g' if 'spruce' in t[2] else '#55aa55',ms=5,zorder=7)
        a.set_xlim(x0,x1); a.set_ylim(z1,z0); a.set_aspect('equal'); a.grid(alpha=.3); a.set_xticks(range(x0,x1+1,10)); a.set_yticks(range(z0,z1+1,10)); a.tick_params(labelsize=6,labelrotation=90); f.tight_layout(); f.savefig(sys.argv[1].replace('.png',f'-{n}.png'),dpi=75); plt.close(f)
