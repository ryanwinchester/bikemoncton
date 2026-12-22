import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tools'))
from importlib import import_module
W = import_module('survey-write')
W.save('edward',{'seen':0,'total':71,'total_note':'71 footprints lie within 45 m of the street; about 58 front it','years':'none','gaps':['KartaView: no frame within 70 m of the street over its whole length','Mapillary: no coverage on Edward Street (map checked at zoom 17)','Listing pages found for the street no longer show photos'],'note':'No house here was seen.'},[],{
'observed':None,
'from_map_data':{'setback':'nearest wall is typically 11 m from the centre line (range 7-18 m), so front yards are only a few metres deep','footprints':'median about 104 m2 (58-216)','spacing':'about 14-20 m from house to house on each side','width':'8.4 m in the road data'},
'from_listing_text':'Three listings, text only: a side-by-side duplex with a separate driveway for each half; a detached house with a large detached garage; a house with a double-width paved driveway, fenced back yard, mature trees and a small barn-shaped shed. Two of the lots are about 650 m2.',
'nearest_observed_comparison':'Elmwood Drive runs parallel about 200 m west. Its east-side houses at z -2040..-2600 (elmwood.json) are the closest ones actually seen: two-storey gabled houses in white, grey and dark red with small porches under big trees. That Edward Street looks similar is an ASSUMPTION, not an observation.'})
