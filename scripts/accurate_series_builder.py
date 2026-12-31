import json
import csv
import re
from collections import defaultdict, OrderedDict

VIXEN_DATA_PATH = 'src/vixen_plus/vixen_data.js'
CSV_PATH = 'src/vixen_plus/info/vixenplus_series_scenes.csv'

with open(VIXEN_DATA_PATH, mode='r', encoding='utf-8') as f:
    text = f.read()

m = re.search(r'window\.GV_VIXEN_SCENES\s*=\s*(\{.*?\});\s*(?:window|\}\)\()', text, re.DOTALL)
scenes_data = json.loads(m.group(1))

all_scenes = []
all_scenes_by_id = {}
for ch, scenes in scenes_data.items():
    for s in scenes:
        all_scenes.append(s)
        all_scenes_by_id[str(s['id'])] = s

print(f"Total scenes in GV_VIXEN_SCENES: {len(all_scenes)}")

with open(CSV_PATH, mode='r', encoding='utf-8-sig') as f:
    csv_rows = list(csv.DictReader(f))

# Group CSV rows by series_or_arc
csv_series = defaultdict(list)
for r in csv_rows:
    csv_series[r['series_or_arc'].strip()].append(r)

print(f"Total series in CSV: {len(csv_series)}")

channel_map = {
    'blackedraw': 'blacked-raw',
    'blacked-raw': 'blacked-raw',
    'tushyraw': 'tushy-raw',
    'tushy-raw': 'tushy-raw'
}

# For each series, let's identify all scenes
series_results = OrderedDict()

for s_name, rows in csv_series.items():
    s_clean = s_name.strip()
    s_lower = s_clean.lower()
    
    # Existing IDs from CSV
    known_ids = set(str(r['video_id']).strip() for r in rows)
    matched_scenes = []
    
    for r in rows:
        vid = str(r['video_id']).strip()
        sc = all_scenes_by_id.get(vid)
        if sc:
            matched_scenes.append({
                'video_id': vid,
                'title': sc['t'],
                'date': sc['d'],
                'duration': sc['dur'],
                'channel': sc['c'],
                'thumbnail': sc['th'],
                'slug': sc['slug'],
                'performers': sc.get('p', ''),
                'source': 'csv'
            })
            
    # Now find missing parts in all_scenes:
    # Look for Part 1 or matching titles
    for sc in all_scenes:
        vid = str(sc['id'])
        if vid in known_ids:
            continue
            
        t = sc['t'].strip()
        tl = t.lower()
        slug = sc.get('slug', '').lower()
        
        is_match = False
        
        # 1. Exact match (e.g. "Abigail" -> title "Abigail")
        if tl == s_lower or slug == re.sub(r'[^a-z0-9]+', '-', s_lower).strip('-'):
            is_match = True
        # 2. "Series Part 1", "Series Pt 1", "Series - Part 1", "Series: Part 1"
        elif tl in [f"{s_lower} part 1", f"{s_lower} pt 1", f"{s_lower}: part 1", f"{s_lower} - part 1"]:
            is_match = True
        # 3. Series name with Part X that was missed
        elif tl.startswith(f"{s_lower} part ") or tl.startswith(f"{s_lower} - part ") or tl.startswith(f"{s_lower}: part "):
            is_match = True
        # 4. Special cases
        elif s_lower == 'in vogue 2' and 'in vogue 2' in tl:
            is_match = True
        elif s_lower == 'hotel vixen' and 'hotel vixen' in tl:
            is_match = True
            
        # Safeguard: Do not accidentally match unrelated scenes
        # Check that performers or channel or date make sense if needed
        if is_match:
            matched_scenes.append({
                'video_id': vid,
                'title': sc['t'],
                'date': sc['d'],
                'duration': sc['dur'],
                'channel': sc['c'],
                'thumbnail': sc['th'],
                'slug': sc['slug'],
                'performers': sc.get('p', ''),
                'source': 'catalog'
            })
            known_ids.add(vid)
            
    # Sort chronologically by date ascending
    matched_scenes.sort(key=lambda x: x['date'])
    series_results[s_name] = matched_scenes

# Specifically check Abigail:
abigail = series_results.get('Abigail')
print(f"\nAbigail scenes count: {len(abigail)}")
for s in abigail:
    print(f"  [{s['channel']}] {s['video_id']} | {s['date']} | {s['title']} ({s['source']})")

# Print all series that gained scenes
gained = 0
for s_name, scenes in series_results.items():
    new_s = [s for s in scenes if s['source'] == 'catalog']
    if new_s:
        gained += len(new_s)
        print(f"\n+ {s_name} (+{len(new_s)} -> total {len(scenes)})")
        for s in scenes:
            marker = "*" if s['source'] == 'catalog' else " "
            print(f"  {marker} [{s['channel']}] {s['video_id']} | {s['date']} | {s['title']}")

print(f"\nTotal series: {len(series_results)}, Total missing scenes recovered: {gained}")
