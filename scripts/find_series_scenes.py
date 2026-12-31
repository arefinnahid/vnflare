import csv
import json
import re

print("=== In CSV ===")
with open('src/vixen_plus/info/vixenplus_series_scenes.csv', mode='r', encoding='utf-8-sig') as f:
    for row in csv.DictReader(f):
        if 'abigail' in row['title'].lower() or 'abigail' in row['series_or_arc'].lower():
            print(row)

print("\n=== In GV_VIXEN_SCENES ===")
with open('src/vixen_plus/vixen_data.js', mode='r', encoding='utf-8') as f:
    text = f.read()

m = re.search(r'window\.GV_VIXEN_SCENES\s*=\s*(\{.*?\});\s*(?:window|\}\)\()', text, re.DOTALL)
scenes_data = json.loads(m.group(1))

for ch, scenes in scenes_data.items():
    for s in scenes:
        title = s.get('t', '').lower()
        slug = s.get('slug', '').lower()
        if 'abigail' in title or 'abigail' in slug:
            print(f"{ch}: id={s['id']} date={s['d']} title={s['t']} slug={s['slug']}")
