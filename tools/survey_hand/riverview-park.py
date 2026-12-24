"""Riverfront Park and trail in Riverview: everything is modelled by hand (src/core/riverview-park*.js, src/buildings/landmarks-riverview-park*.js), so there are no
building entries here. Run as a script it writes the plain tables src/core/riverview-park-survey.js from docs/survey/riverview-park.json and src/riverview-park-measured.json."""
HAND, ROWS, AREA, OBJECTS, LANDMARK = {}, {}, [], [], {}
if __name__ == '__main__':
    import json, math
    P = '/home/claude/game/'; S = json.load(open(P + 'docs/survey/riverview-park.json')); M = json.load(open(P + 'docs/survey/src/riverview-park-measured.json'))['lines']
    w = lambda v: json.dumps(v, separators=(',', ':'))
    def level(L, k=2):  # heights: gaps filled along the line, then smoothed over about 20 m; the plan stays as measured
        H = [p[2] if len(p) > 2 else None for p in L]; I = [i for i, h in enumerate(H) if h is not None]
        for i in range(len(H)):
            if H[i] is None:
                a = max([j for j in I if j < i], default=None); b = min([j for j in I if j > i], default=None)
                H[i] = H[b] if a is None else H[a] if b is None else H[a] + (H[b] - H[a]) * (i - a) / (b - a)
        for _ in range(k): H = [(H[max(0, i - 1)] + 2 * H[i] + H[min(len(H) - 1, i + 1)]) / 4 if 0 < i < len(H) - 1 else H[i] for i in range(len(H))]
        return [[round(p[0], 1), round(p[1], 1), round(h, 2)] for p, h in zip(L, H)]
    loop = [p[:3] for p in M['riverloop'] if p[0] < -1608.5]; mid = [p[:3] for p in M['mid']]
    e1 = [p[:3] for p in M['e1'] if p[0] < -758 or p[0] > -748.5]  # without the dip of the brook under the covered bridge
    e2 = [p[:3] for p in M['e2']]; lay = [[-48.4, 1494.8, 9.92], [-30, 1485, 9.75], [-8, 1475, 9.5], [15, 1463, 9.3], [35, 1452, 9.15], [47.9, 1446.5, 9.09]]
    board = [[-1608.5, 2347.1, 9.42]] + [p + [9.42 + (8.91 - 9.42) * (p[0] + 1608.5) / 133.3] for p in S['stretches'][4]['line'][1:-1]] + [[-1475.2, 2280.6, 8.91]]
    G = S['levels']['west_hill']
    out = ['// Written by tools/survey_hand/riverview-park.py from docs/survey/riverview-park.json and docs/survey/src/riverview-park-measured.json (GeoNB LiDAR heights and photos of 2022-2025,',
           '// Open Government Licence - New Brunswick). x, z in game metres, real heights in metres.']
    for n, L, k in [('LOOP', loop, 2), ('BOARD', board, 0), ('MID', mid, 2), ('EAST', e1, 2), ('LAYBY', lay, 0), ('DYKE', e2, 2), ('MIDDLE', [p[:3] for p in M['middle']], 1), ('SEWAY', [p[:3] for p in M['se']], 1), ('GARDEN', [p[:3] for p in M['newp']], 1)]: out.append(f'export const {n} = {w(level(L, k))};')
    out.append(f"export const SOUTH = {w([[p[0], p[1]] for p in S['side_paths'][1]['line']])};")
    out.append(f"export const HILL = {{ x0: {G['x0']}, step: {G['step']}, z0: {G['rows'][0][0]}, rows: {w([r[1] for r in G['rows']])} }};")
    I = S['map_differences'][6]['inner_edge']; I[0][1] += .6; I[1][1] += 1.1  # the survey's text gives 2.8 m at the east end, its outline only 2
    out.append(f"export const BOARD_OUT = {w(S['map_differences'][6]['outer_edge'])}, BOARD_IN = {w(S['map_differences'][6]['inner_edge'])};")
    out.append(f"export const TREES = {w(S['planting']['trees'])}; // x, z, height about 2016, crown radius, E evergreen or D leafy")
    out.append(f"export const HEDGES = {w(next(f for f in S['features'] if f['id'] == 'river-hedges')['pos']['lines'])};")
    out.append(f"export const BOULDERS = {w(next(f for f in S['features'] if f['id'] == 'boulders')['pos']['line'])};")
    open(P + 'src/core/riverview-park-survey.js', 'w').write('\n'.join(out) + '\n'); print(len(loop), len(mid), len(e1), len(e2), len(S['planting']['trees']))
