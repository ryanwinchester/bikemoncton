# Measured from the City of Moncton aerial photos 2026 (with credit), game metres.
M = 'city 2026'
RAMP = {'measured_from': M, 'what': 'accessible ramp in the pines between main car park and bowl: 2.6 m asphalt, two hairpins, grey timber 3-rail fence on low timber wall along the outer edge, 6 m fall',
 'path': [[-3008,-15.6],[-3001,-3.5],[-2998,2],[-2992.4,6.7],[-2987.7,12.8],[-2981.6,17.5],[-2972,16.8],[-2964,18.9],[-2962,14.8],[-2969.4,9.4],[-2976,4.7],[-2973.5,0.6],[-2968,-2],[-2966.7,-7.5],[-2968,-13]],
 'fence_outer': [[-3009,-14.4],[-3004.6,-7.5],[-3002.2,0],[-2995.8,6.3],[-2991,10.7],[-2985,18.2],[-2980.2,19.7],[-2972,19.9],[-2966.7,21.9],[-2960.6,21.2],[-2960.3,15.5]],
 'fence_inner': [[-2966,17.8],[-2972,10.4],[-2977.9,4.7]],
 'top_pad': {'at': [-2962.6,-10], 'size': [9,8], 'what': 'pale concrete, 3 round metal tables with red-brown seats'}}
JET = {'measured_from': M, 'centre': [-2764.1,344.8], 'nose': [-2757.1,348.6], 'tail': [-2770.3,340.6], 'nose_bearing': 121, 'span_over_tanks_m': 16.7,
 'tip_tanks': [[-2758.9,337.7],[-2767.5,352]], 'what': 'polished silver body and inner wings #c6cacc; outer third of the wings, both tip tanks and the whole tailplane bright red #c0232e; black nose cone with a red band behind; roundel on each wing (plain substitute: blue ring, white, red dot); fin silver with number 488; tapered pale concrete pedestal about 3.2 m; bed of flat stones and junipers; ring of 0.8 m dark posts with chain on the E and S',
 'pavers': [[-2755.3,341.3],[-2747.3,339],[-2743.2,341.8],[-2748.1,347.6],[-2748.6,352],[-2753.7,353.7],[-2755,346.7]], 'benches': [[-2748.9,344.4],[-2749,346.6]], 'plaque_stone': [-2754.8,344.7]}
MONUMENTS = {'measured_from': M,
 'anchor': {'at': [-2744.4,334.2], 'what': 'stocked ship anchor painted WHITE, about 3 m, lying tilted at the W end of the flag beds'},
 'flags': {'what': '14 white poles in two groups of 7, one pole of each group 9 m, the rest 7 m; provinces and territories, plain substitutes in simple colours; juniper ground cover 0.6 m', 'W_group_box': [-2743,325,-2734,336], 'E_group_box': [-2732,324,-2725,333], 'front_row': [[-2742.8,335],[-2740.5,334.8],[-2737.8,333.7],[-2734.7,333.3],[-2730.6,332.4],[-2727.9,331.2],[-2725.2,330.3]]},
 'marker': {'at': [-2733.9,328.6], 'what': 'light granite block 1.6 x 0.9 m with a dark plaque, between the two groups'},
 'tank': {'at': [-2720.7,326.7], 'slab': [7,3.8], 'hull_bearing': 70, 'gun_bearing': 250, 'what': 'Sherman, pale olive #7f8b6c, white ring on the turret, name CORIANO on the hull, long grey slab 0.4 m'},
 'loco_shed': {'osm': 297301148, 'corners': [[-2696.5,310.6],[-2691.1,313.7],[-2702.8,336.4],[-2708.2,332.8]], 'axis_bearing': 28, 'vents': [[-2697.4,317.1],[-2703,328.1]],
  'what': 'NOT a log pavilion: open shelter 24.9 x 6.3 m over CNR steam engine 5270 with its tender. Low gable roof, grey wood shingles #8d877c, two small railed ridge vents. Grey-brown posts 0.25 m every 4 m with curved braces, black iron fence 2 m between the posts. Engine and tender black, thin white line along the tender, smokebox front dark grey with the number 5270 (plate red), wheels 1.75 m. Eave 5 m, ridge 6.6 m.'},
 'annuals': {'at': [-2690.6,324.3], 'r': 5, 'what': 'half-round bed E of the shed: red, yellow, orange, white'},
 'spruces': [[-2750,328],[-2752,324],[-2746,323],[-2726.6,319.3],[-2720,317],[-2712.6,318.4]],
 'path': {'w': 5, 'surface': 'asphalt', 'p': [[-2745,339.5],[-2730,335],[-2720,332.5],[-2710.4,329.7]]}, 'link': [[-2729.3,337],[-2729,345]]}
PLAY = {'measured_from': M,
 'rubber': [[-2915.1,-88.6],[-2904.4,-85.1],[-2905.2,-77.1],[-2906,-69.5],[-2910.2,-64.2],[-2921.6,-67.6],[-2926.2,-69.5],[-2922.4,-79.4]], 'rubber_col': '#5a474c',
 'pieces': [
  ['tower 1', [-2912.2,-82.3], 'six-sided, posts light grey, blue panelled roof 5.6 m with red cap, barred cage above, red panels'],
  ['tube slide', [-2917,-83.6], 'red closed tube with two blue rings, from 3 m, curving W'],
  ['spiral slide', [-2909,-79.8], 'red, curving SE'], ['blue spiral slide', [-2914,-85], 'blue, N side'],
  ['tower 2', [-2914.7,-77.5], 'blue roof 4.2 m, blue bubble panel'], ['wide double slide', [-2917.4,-78.3], 'red, W side, 1.8 m'],
  ['tower 3', [-2914.3,-74.5], 'blue roof 3.8 m, small red slide E'], ['ramp', [-2918,-70.3], 'blue deck, steel rails, from the SW'],
  ['ship spinner', [-2919.7,-73.8], 'blue bell-shaped disc 2.4 m with red hat'], ['snake climber', [-2909,-72.2], 'red and blue wavy panel with steel ladder'],
  ['shade table', [-2912.8,-66.3], 'round blue eight-part roof 4 m on grey posts, red seats']],
 'hex_shelter': {'at': [-2886.1,-70.3], 'd': 5, 'what': 'six posts, blue metal roof'},
 'stage': {'at': [-2898,-44.7], 'size': [10,8.6], 'osm': 297301145, 'what': 'open gable hall, cream timber posts, big blue ribbed roof #6f86bd, concrete floor apron to the NE'},
 'washroom_W': {'at': [-2927.2,-49.3], 'size': [8,6], 'osm': 297306865, 'what': 'pale block walls, blue-grey metal gable'},
 'flagpoles': [[-2915.5,-50],[-2917.4,-47.5],[-2919,-45],[-2920.5,-42.4]],
 'court': {'corners': [[-2963.6,-127.5],[-2935.6,-118.6],[-2943.2,-84.8],[-2970.4,-92.4]], 'what': 'two basketball courts side by side, plain grey asphalt, white lines, 4 grey gooseneck poles with white boards at the corners and 2 lower ones; rink in winter, forest wall on the W'},
 'gone': 'white-roofed canteen (-2971.3,-66) is a bare concrete slab 8.5 x 6 in spring 2026; an orange food trailer stands by it in June 2026. The small black cabin (-2986,-58) of 2024 is not visible in 2026.',
 'tables': [[-2949.3,-50.6],[-2946.2,-50.4],[-2948,-48.1],[-2899.9,-63.5],[-2896.6,-62.8],[-2893.6,-59.6],[-2889.5,-57.8]]}
ROTARY = {'measured_from': M,
 'shelter_N': {'at': [-3043,133.3], 'size': [7,6], 'osm': 297347980, 'what': 'open timber shelter, dark green-grey roof, timber posts with braces, barbecue in front'},
 'stairs': {'p': [[-3035,107],[-3035.3,126]], 'pad': [-3035.5,128.4], 'what': 'timber stairs with 3-rail sides down to Colvert by the bridge, 2 m wide, about 7 m fall'},
 'shelter_S': {'at': [-2993.6,204], 'size': [8,6], 'osm': 391116821, 'what': 'green-grey metal gable, timber'},
 'tables': [[-3053.9,146.7],[-3032.5,159],[-3022.7,152],[-3016.5,158.2],[-3005.9,151.5],[-3013.7,135.6],[-2989.4,155.9],[-3023.1,184.7],[-3011.8,184.8],[-3009.4,196.6],[-3002.1,202.7],[-2975.4,181.4],[-3053.7,196.8],[-2966,157.5],[-2967.8,188.3],[-2960.5,183.1]],
 'bin_shed': [-3034.8,147], 'lamps': [[-3026,138.4],[-3052.6,152.9],[-3037.7,169.4],[-3020.4,203],[-2987.7,138.9]],
 'nest_swing': {'at': [-2989.1,169], 'sand_r': 4.3, 'what': 'yellow frame, round basket seat'},
 'natural_playground': {'log_edge': [[-2989.4,184.3],[-2992.2,187.3],[-2997.3,188.5],[-2997.3,192.7],[-2992.2,198.3],[-2987.5,196.9],[-2983.3,198.3]], 'what': 'pale sand inside lying logs 0.4 m; planted mound 1.5 m with a double wavy dark teal slide #1f5f66 on its W side and a grey picket fence with pointed posts on top; log stumps, boulders with a small cave', 'slide': [-2989.4,187.6], 'mound': [-2987.5,192.7], 'sand_E': [-2980,193], 'log_seesaw': {'at': [-2979,197.4], 'len': 9}, 'drums': [-2980,203.9]}}
SPLASH = {'measured_from': 'city 2024', 'centre': [-2815.4,-7.1], 'hub_r': 4,
 'petals': [[-2820.6,-16],[-2807.5,-15.5],[-2803.8,-2.5],[-2822.4,-4.3]], 'petal_what': 'smooth sand-coloured concrete #d9c3a2, about 10 x 9 m each (NE largest, 12 x 13)',
 'green_pad': [[-2816.4,-2.9],[-2810.8,-6.7],[-2807.5,1.3],[-2812.6,4.2],[-2819.6,3.1]], 'green': '#3f5550',
 'ring_road': {'w': 3.4, 'what': 'asphalt like a little street with white dashes in the middle', 'p': [[-2824.8,9.7],[-2828,2],[-2829.5,-8],[-2829,-16.9],[-2821,-22],[-2811.7,-23.4],[-2803.5,-19.5],[-2800,-10.9],[-2799.4,0],[-2798.2,11.5]]},
 'pieces': [['bucket tower', [-2820.1,-16], 'red four-post frame 5 m with an arched top and a big yellow tipping bucket, dark sail roof'], ['hoops', [-2808.6,-21.1], 'yellow arches 3 m'], ['castle rack', [-2810.5,-12.7], 'blue crown-shaped panel with yellow buckets on two posts 3.5 m'], ['blue umbrella jet', [-2823.5,-5.3], '2 m'], ['posts', [-2805,-10], 'red and blue 0.8 m jets, 8 of them round the petals']],
 'mini_cars': {'what': 'little concrete vintage cars 1.6 m long on the grass round the ring', 'at': [[-2819.4,-26.1,'yellow'],[-2815.4,-27.3,'blue'],[-2822.9,-24.1,'red'],[-2825.9,-22,'dark green'],[-2828.5,-19.5,'dark green'],[-2807.7,-25,'yellow'],[-2804.3,-23.5,'red'],[-2801.7,-21.6,'dark green'],[-2799.8,-18.8,'red'],[-2840,-24,'blue'],[-2834.3,-24.8,'yellow'],[-2832.5,-19.2,'blue'],[-2842.3,-18.3,'red'],[-2854.6,-27.3,'blue'],[-2839.2,-29.1,'dark green'],[-2818.6,6.5,'dark green'],[-2811,6.2,'yellow'],[-2807.6,4.6,'blue'],[-2803.3,5.2,'blue'],[-2825.9,1.1,'yellow'],[-2829,0.3,'blue'],[-2796,6.9,'red'],[-2797.3,2,'blue'],[-2786.1,13.9,'yellow']]},
 'house_E': {'at': [-2795,-9.5], 'size': [10,13], 'osm': 297301149, 'what': 'washrooms: light blue ribbed cross-gable roof #8fb3cc, grey stone-look block walls in two greys, white gable with a colourful plain sign over the W entrance'},
 'house_W': {'at': [-2833,-9], 'size': [8,9], 'osm': 297306857, 'what': 'pump house, same block and roof, gable to the N'}}
SAND_PLAY = {'measured_from': 'city 2024', 'swing_rubber': [[-2875.1,-47.7],[-2852.3,-39.7],[-2853.7,-31.5],[-2868.6,-34.6],[-2879.7,-38.8]],
 'swings': [{'p': [[-2875.6,-43.5],[-2868.7,-40.9]], 'what': 'two bays, light grey arches 2.6 m, blue beam, 4 black belts'}, {'p': [[-2866.9,-40.2],[-2860,-37.9]], 'what': 'two bays, toddler seats and one grey moulded seat'}, {'p': [[-2857.8,-37.9],[-2855,-36.5]], 'what': 'one low bay, all blue'}],
 'sand_1': {'c': [-2871.4,-25.3], 'size': [27,16], 'bearing_long': 115, 'pieces': 'big climber: light grey arches 2.5-3 m with blue balls, black nets, red rings and seats, blue curved ladder; red slide at the W end [-2876.7,-30]; second arch group [-2865.8,-25.3]; big maple in the middle [-2872.3,-22.5]'},
 'sand_2': {'c': [-2847,-23], 'size': [13,14], 'pieces': 'small tower with white arched top 3.2 m, blue panel, red double slide towards the W, black steps'},
 'fence': {'what': 'brown low timber rail fence with posts between lot and playground', 'p': [[[-2890,-20.2],[-2848.1,1.3]],[[-2837.8,5.5],[-2804.3,23.2]],[[-2800,25],[-2781,34.3]]]}}
PICNIC_WOOD = {'measured_from': M, 'pavilion': {'at': [-2839.7,82.2], 'size': [6.5,6], 'what': 'eight dark posts, low light grey metal hip roof'}, 'small_shelter': [-2820.5,143.5],
 'stairs': {'p': [[-2853,86],[-2859,88.5],[-2864.4,96.2],[-2870.5,98.2]], 'balcony': [-2859.7,84.7], 'w': 2, 'what': 'grey-brown timber, 3-rail sides, flights with landings, about 8 m down to Colvert'},
 'lane': {'w': 5, 'surface': 'red-brown crushed asphalt #8f7468', 'p': [[-2750,94],[-2767.7,87.4],[-2785.3,81.3],[-2804.2,79.2],[-2825.9,72.5],[-2846.2,67],[-2847.5,46.8]]}, 'lane_S': [[-2846.2,67],[-2840.8,105],[-2835.3,132],[-2828.6,152.3]],
 'tables': [[-2834.3,49],[-2839,58.4],[-2828.2,57.9],[-2823.4,65.3],[-2815.9,63],[-2806.9,61.7],[-2810.6,70.4],[-2793.4,73.2],[-2770.1,75.6],[-2787.7,92.2],[-2774.5,98.9],[-2795,98.5],[-2788.8,102.7],[-2809,109.4],[-2831.3,92.5],[-2861,45.8],[-2857.4,54.6]],
 'trees': 'red maples, 12-16 m, 5-8 m apart, high crowns, grass below; spruce rows at [-2759.6,79.2] and [-2752,106]',
 'red_walk': {'w': 2, 'what': 'brick-red concrete, W side of Centennial Park Road', 'p': [[-2760.2,60.3],[-2750,89.4],[-2740.6,121.2],[-2731.8,161.8],[-2711,240],[-2693,300],[-2683,331]]}}
SOUTH_WALL = {'measured_from': M, 'what': 'squared sandstone blocks #b09a78-#7a6d5c, 0.4 m high at both ends, 2.4 m from x -2835 to the corner; red-brown 3-rail timber fence on top; open grass bank above',
 'p': [[-2890.4,369.1],[-2880.7,372],[-2861.9,371.7],[-2853.2,370.1],[-2833.7,366.1],[-2820.7,367.3],[-2801.2,362.9],[-2805.2,342.7]],
 'weir': {'at': [-2815.3,359.6], 'size': [6,4], 'what': 'concrete box at the water edge with a green-grey lifting gate in a frame, grey pipe rail'}, 'link_E': [[-2809,336],[-2805.5,339],[-2783,360]],
 'st_george': {'benches': [[-2889.7,389.2],[-2881.1,387.2]], 'board': [-2895.2,391.4]}}
LODGE = {'measured_from': M, 'post_row': {'p': [[-3305.4,175.1],[-3272.6,201.8]], 'every': 1.8, 'what': 'square pale posts 0.9 m'}, 'field': {'c': [-3292,200], 'r': 17, 'what': 'mown'}, 'fire_ring': [-3304.9,183.8], 'flagpole': [-3277,205.5],
 'hall': {'at': [-3291.5,225.7], 'size': [15,11], 'osm': 297200309, 'what': 'brown shingle gable, dark walls'}, 'cabins': [[-3314.2,150.2],[-3304.7,150.8],[-3317.9,167.8],[-3321.5,194],[-3309,220]],
 'climbing_wall': {'at': [-3296.5,151.5], 'size': [4.5,4.5], 'h': 11, 'what': 'tapering tower of grey weathered boards with red, green and blue holds, steel frame on top (height by eye)'}}
WEST_GATE = {'measured_from': M, 'drive': {'w': 11, 'lanes': 3, 'p': [[-3071.8,445.2],[-3075,430],[-3082,415.5]]}, 'lodge_lane': {'w': 6, 'p': [[-3082,415.5],[-3114,391.5],[-3143.8,365],[-3160,344.6]]},
 'long_lot': {'w': 15, 'p': [[-3091,423.5],[-3150,441],[-3200,455],[-3258,469]], 'what': 'worn asphalt and gravel, maples and pines on the street side'}, 'dog_shelter': {'at': [-3240.4,411], 'size': [7,7], 'what': 'pale metal pyramid roof in a bare sandy clearing 45 x 30 m'}}
LAKE = {'measured_from': M, 'island': [[-2947.7,80.7],[-2936.5,81.3],[-2924.3,88.8],[-2910.1,105],[-2901,122.3],[-2894.9,142.6],[-2888.8,160.8],[-2882.7,181],[-2874.6,201.4],[-2868.5,219.7],[-2856.5,262.8],[-2850.7,303],[-2862.2,311.7],[-2870.9,306],[-2876.6,262.8],[-2880.9,231],[-2888.8,219.7],[-2892.9,201.4],[-2896.9,173],[-2908.1,148.7],[-2920.3,122.3],[-2934.5,109],[-2948.7,100]],
 'island_what': 'one long narrow island, 240 m, 10-22 m wide, 0.6 m above water, rough grass, no bridge, 12 groups of dark blue-green spruces 10-14 m',
 'island_spruces': [[-2939,88],[-2930,88],[-2934,102],[-2907,121],[-2908,140],[-2895,165],[-2887,197],[-2887,226],[-2875,240],[-2871,250],[-2872,280],[-2862,300]],
 'nw_fence': {'what': 'brown 3-rail timber fence on the lake side of Colvert, on a green vegetated wall 2 m above the water', 'p': [[-3010,114],[-2985,122],[-2958.8,128.4],[-2945,139]]}}
WETLAND = {'measured_from': M, 'what': 'three marsh ponds N of the Muskrat trail, brown water, straw-coloured cattails 1.8 m between them; not on the map',
 'ponds': [[[-3494.3,-201.5],[-3482,-217.8],[-3471,-215],[-3461.8,-198.8],[-3479.4,-184],[-3490,-190.7]],[[-3459,-188],[-3446,-180],[-3430.7,-169],[-3441.5,-148.7],[-3455,-152.8]],[[-3437.5,-147.4],[-3426.6,-156.9],[-3419.9,-147.4],[-3425.3,-138.7],[-3434.7,-142]]],
 'side_pond': [[-3268,-72],[-3258,-70],[-3241,-45],[-3242,-32],[-3256,-36],[-3263,-52]],
 'muskrat': {'w': 3.5, 'surface': 'compacted crushed stone, grey-tan #a59a8b, raised 0.6 m', 'p': [[-3485,-140],[-3474,-140.6],[-3341.4,-108.1],[-3305,-105],[-3276,-79.7],[-3263,-33.7]]}, 'culvert': {'at': [-3488,-136], 'what': 'creek passes under Firebreak Road in a big pipe with stone-faced ends'}}
BRIDGES = {'measured_from': M, 'what': 'timber decks laid across, brown 3-rail timber sides 1.1 m, flared ends, 1-1.5 m above brown water',
 'lynx_east': {'p': [[-3767.6,-334.1],[-3758,-344.2]], 'w': 2.5},
 'lynx_boardwalk': {'p': [[-4007.2,-363.9],[-4008.2,-355.7],[-4005.7,-346.6],[-4001.6,-334.5]], 'w': 3, 'note': 'S-curved boardwalk about 33 m over creek and wet ground, S end at about z -331'},
 'porc_epic': {'p': [[-4166.2,-337.5],[-4157,-324.8]], 'w': 2.5}, 'grand_trunk': {'p': [[-2798,-134.5],[-2802,-116.8]], 'w': 3, 'note': 'over the ditch between Grand Trunk Street and Firebreak Road'}}
JONES = {'measured_from': M, 'lookout_dock': {'c': [-1213.5,535.5], 'size': [25,5], 'bearing_long': 28, 'what': 'pale deck or concrete platform along the E shore, rails on the lake side'},
 'boat_pad': {'c': [-1948,473], 'size': [22,18], 'what': 'pale gravel and stone pad at the N shore with a small picnic shelter'}, 'headland': {'tip': [-1450,575], 'what': 'grass point with a footpath, N shore'},
 'east_lawn': 'mown lawn 25-45 m wide between lake path and Main Street, x -1370..-1190, stays open',
 'spruces': [[-1272.5,615],[-1266,611],[-1257,608],[-1249,602],[-1308.8,671.7],[-1306,664],[-1295,657],[-1320,724],[-1326,732],[-1334,740],[-1343,747]],
 'shore': 'wooded rim 8-20 m of willow and alder on all shores, lone willows at the E shore; water brown #5a4a33 from the air'}
