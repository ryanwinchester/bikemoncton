"""Queen Street: its rows live in church.py (the two streets were surveyed together)."""
import importlib.util, os
_q = importlib.util.spec_from_file_location('hand_church_', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'church.py')); _m = importlib.util.module_from_spec(_q); _q.loader.exec_module(_m)
HAND, ROWS, LANDMARK, AREA, OBJECTS = _m.QU['HAND'], _m.QU['ROWS'], _m.QU['LANDMARK'], [], []
