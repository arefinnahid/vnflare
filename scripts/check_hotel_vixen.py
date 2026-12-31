import json
import csv
import re
from collections import defaultdict

VIXEN_DATA_PATH = 'src/vixen_plus/vixen_data.js'
CSV_PATH = 'src/vixen_plus/info/vixenplus_series_scenes.csv'

with open(VIXEN_DATA_PATH, mode='r', encoding='utf-8') as f:
    text = f.read()

m = re.search(r'window\.GV_VIXEN_SCENES\s*=\s*(\{.*?\});\s*(?:window|\}\)\()', text, re.DOTALL)
scenes_data = json.loads(m.group(1))

all_scenes = []
for ch, scenes in scenes_data.items():
    for s in scenes:
        all_scenes.append(s)

with open(CSV_PATH, mode='r', encoding='utf-8-sig') as f:
    csv_rows = list(csv.DictReader(f))

hotel_vixen_csv = [r['video_id'].strip() for r in csv_rows if r['series_or_arc'].strip().lower() == 'hotel vixen']
print(f"Hotel Vixen in CSV: {len(hotel_vixen_csv)}")

hotel_vixen_all = []
for s in all_scenes:
    t = s.get('t', '').lower()
    slug = s.get('slug', '').lower()
    if 'hotel vixen' in t or 'hotel-vixen' in slug:
        hotel_vixen_all.append(str(s['id']))

print(f"Hotel Vixen in GV_VIXEN_SCENES: {len(hotel_vixen_all)}")
diff = set(hotel_vixen_all) - set(hotel_vixen_csv)
print(f"Diff: {diff}")
for vid in diff:
    for s in all_scenes:
        if str(s['id']) == vid:
            print(f"  [{s['c']}] {s['id']} | {s['d']} | {s['t']}")
