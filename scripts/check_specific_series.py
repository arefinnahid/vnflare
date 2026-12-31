import json
import re

with open('src/vixen_plus/vixen_data.js', mode='r', encoding='utf-8') as f:
    text = f.read()

m = re.search(r'window\.GV_VIXEN_SCENES\s*=\s*(\{.*?\});\s*(?:window|\}\)\()', text, re.DOTALL)
scenes_data = json.loads(m.group(1))

all_scenes = []
for ch, scenes in scenes_data.items():
    for s in scenes:
        all_scenes.append(s)

for term in ['club vixen', 'enjoy it', 'in vogue']:
    print(f"\n=== Searching for: {term} ===")
    for s in all_scenes:
        st = s.get('t', '').lower()
        slug = s.get('slug', '').lower()
        if term in st or term in slug:
            print(f"  {s['c']} | {s['id']} | {s['d']} | {s['t']} | slug: {s['slug']}")
