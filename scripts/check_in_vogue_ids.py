import json
import re

with open('src/vixen_plus/vixen_data.js', mode='r', encoding='utf-8') as f:
    text = f.read()

m = re.search(r'window\.GV_VIXEN_SCENES\s*=\s*(\{.*?\});\s*(?:window|\}\)\()', text, re.DOTALL)
scenes_data = json.loads(m.group(1))

all_scenes_by_id = {}
for ch, scenes in scenes_data.items():
    for s in scenes:
        all_scenes_by_id[str(s['id'])] = s

for i in range(105460, 105475):
    si = str(i)
    if si in all_scenes_by_id:
        s = all_scenes_by_id[si]
        print(f"{si}: [{s['c']}] {s['d']} | {s['t']}")
