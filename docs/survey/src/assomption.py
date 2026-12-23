import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tools'))
from importlib import import_module
W = import_module('survey-write'); B = W.B
E='KartaView 1293153'; Q='KartaView 510247'
b=[
B(391116834,2,'university (nursing)',src=Q+'/5614',date='2017-08',conf='high',facades_seen=['E','S'],height_m=8.5,cladding={'main':{'mat':'metal','col':'#46525c'}},windows='small square windows upstairs',roof={'form':'flat','col':'#6b6966'},features=['green awnings over the ground-floor doors']),
B(167711311,1,'store',src=E+'/2546,2553',date='2018-09',conf='medium',facades_seen=['W'],height_m=4.6,cladding={'main':{'mat':'stucco','col':'#cfc8b6'}},windows='few',roof={'form':'flat','col':'#9a9893'}),
B(560099516,2,'offices, now apartments',src=E+'/2486,2493; '+Q+'/5632',date='2018-09',conf='high',facades_seen=['S','W'],height_m=7,cladding={'main':{'mat':'stucco','col':'#c2ab7c'}},windows='small, behind an upstairs gallery',roof={'form':'hip','col':'#5c5a56'},features=['pale stone-coloured ground floor','open gallery on posts along the road side']),
B(321476685,1,'commercial',src=Q+'/5587',date='2017-08',conf='medium',facades_seen=['N'],height_m=5,cladding={'main':{'mat':'brick','col':'#9a4a36'}},windows='wide shop windows',roof={'form':'flat','col':'#8b8780'}),
B(747995017,1,'commercial',src=E+'/2602; '+Q+'/5587',date='2018-09',conf='medium',facades_seen=['N','W'],height_m=4.5,cladding={'main':{'mat':'brick','col':'#9a4a36'}},windows='wide shop windows',roof={'form':'flat','col':'#8b8780'})]
street={'lanes':'two carriageways of two lanes, dark new asphalt in 2018, turning lanes at Euston, Foundry, Westmorland and Lewis Streets; one lane and L-shaped parking bays on both sides between x 110 and 330',
 'median':'brick-coloured concrete from Vaughan Harvey Boulevard to about x -650, grass with saplings to x -490, brick to the bend at x 95, grass with maples to z 315, brick round Westmorland Street, grass with young trees to x 285, brick to Main Street',
 'sidewalks':'NORTH-WEST (town) side from Foundry Street to Main Street, SOUTH-EAST (river) side from Foundry Street on; west of Foundry Street none, only grass; the trail starts at Vaughan Harvey Boulevard on the river side',
 'poles':'sub-transmission line on the NORTH-WEST side all the way (every pole is on the map; single tall poles, no lattice towers)',
 'lamps':'grey davits on the NORTH-WEST side only, west of Foundry Street; blue-grey square posts with a hanging bell lamp on both sides from Foundry Street to Main Street',
 'river_side':'mown strip with a row of young trees, then tall marsh grass and the ball fields; no sidewalk west of Foundry Street',
 'flower_beds':'orange, white and purple beds at Westmorland Street on three corners and at the crosswalk by number 70',
 'new':'police station at 199 Albert Street (opened 6 October 2026, not on the map): placed from an aerial construction picture of March 2024 by fitting the camera to the road, tracks and three known buildings, look from the RCMP opening picture'}
W.save('assomption',{'seen':len(b)+6,'total':24,'years':'2017-08, 2018-09 (KartaView both ways)','gaps':'the towers at Foundry Street are newer than the pictures; Tower buildings 1293676421 and 1293676422 are still building sites on the map. The Law Courts, 50, 54, 70 and La Bikery are in downtown-side.json, the police station has no map id'},b,street)
