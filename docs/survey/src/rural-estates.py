import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tools'))
from importlib import import_module
W = import_module('survey-write')
W.save('rural-estates',{'seen':0,'total':27,'years':'none','gaps':['No KartaView frame within about 170 m of any point of a 280 x 260 m grid over the area, except the casino edge','Mapillary map shows no coverage on Rural Estates Drive or in Magnetic Hill Estates','No listing on Rural Estates Drive found by search'],'note':'Nothing here was seen. Do not treat anything below as observed.'},[],{
'observed':None,
'from_map_data':{'what':'measured from the OSM data in this project, not from photos','setback':'27 footprints lie within 45 m of Rural Estates Drive; 22 of them have their nearest corner more than 30 m from the centre line, median 40 m','footprints':'81-420 m2, median about 196 m2'},
'suggestion':'Leave the generator as it is for house form and colour here. The one thing the map supports is large lots with deep front yards and long driveways. If someone can photograph the street, that would settle it.'})
