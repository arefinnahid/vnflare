import json
import csv
import re
from collections import defaultdict, OrderedDict

# Load catalog scenes
with open('src/vixen_plus/info/vixen-network-all-scenes.json', 'r', encoding='utf-8') as f:
    raw_data = json.load(f)

scenes_container = raw_data['scenes']
all_scenes_raw = []
if isinstance(scenes_container, list):
    all_scenes_raw = scenes_container
elif isinstance(scenes_container, dict):
    for ch, sc_list in scenes_container.items():
        all_scenes_raw.extend(sc_list)

print(f"Total raw scenes in json: {len(all_scenes_raw)}")

# Map by video_id
all_scenes_by_id = {}
for s in all_scenes_raw:
    vid = str(s.get('id') or s.get('video_id')).strip()
    all_scenes_by_id[vid] = s

# Load CSV
with open('src/vixen_plus/info/vixenplus_series_scenes.csv', mode='r', encoding='utf-8-sig') as f:
    csv_rows = list(csv.DictReader(f))

# Group CSV rows by series_or_arc
csv_series_groups = defaultdict(list)
for r in csv_rows:
    csv_series_groups[r['series_or_arc'].strip()].append(r)

print(f"Total series in CSV: {len(csv_series_groups)}")

enhanced_series = OrderedDict()

# Normalized channel mapping
channel_map = {
    'blackedraw': 'blacked-raw',
    'blacked-raw': 'blacked-raw',
    'tushyraw': 'tushy-raw',
    'tushy-raw': 'tushy-raw'
}

for s_name, rows in csv_series_groups.items():
    current_ids = set(str(r['video_id']).strip() for r in rows)
    matched_scenes = []
    
    # Add existing from CSV
    for r in rows:
        vid = str(r['video_id']).strip()
        sc = all_scenes_by_id.get(vid) or {}
        matched_scenes.append({
            'video_id': vid,
            'title': (sc.get('title') or sc.get('t') or r['title']).strip(),
            'date': (sc.get('date') or sc.get('d') or r['date']).strip(),
            'duration': (sc.get('duration') or sc.get('dur') or r['duration']).strip(),
            'channel': channel_map.get((sc.get('channel') or sc.get('c') or r['channel']).strip().lower(), (sc.get('channel') or sc.get('c') or r['channel']).strip().lower()),
            'thumbnail': sc.get('thumbnail') or sc.get('th') or '',
            'slug': sc.get('slug', ''),
            'source': 'csv'
        })
        
    s_clean = s_name.strip()
    s_lower = s_clean.lower()
    
    # Channels associated with this series so far
    known_channels = set(it['channel'] for it in matched_scenes)
    
    for sc in all_scenes_raw:
        vid = str(sc.get('id') or sc.get('video_id')).strip()
        if vid in current_ids:
            continue
            
        t = (sc.get('title') or sc.get('t') or '').strip()
        tl = t.lower()
        slug = (sc.get('slug') or '').lower()
        ch = channel_map.get((sc.get('channel') or sc.get('c') or '').strip().lower(), '')
        
        is_match = False
        
        # Rule 1: Exact title match or slug match (e.g. "Abigail", "24 Hours")
        # Ignore very short common words unless matching known series
        if tl == s_lower or slug == re.sub(r'[^a-z0-9]+', '-', s_lower).strip('-'):
            is_match = True
            
        # Rule 2: Title is "Series Part 1", "Series Pt 1", "Series: Part 1", "Series - Part 1"
        elif tl == f"{s_lower} part 1" or tl == f"{s_lower} pt 1" or tl == f"{s_lower}: part 1" or tl == f"{s_lower} - part 1":
            is_match = True
            
        # Rule 3: Series name + " Part " / " - Part "
        elif tl.startswith(f"{s_lower} part ") or tl.startswith(f"{s_lower} - part ") or tl.startswith(f"{s_lower}: part "):
            is_match = True
            
        # Special case: In Vogue
        elif s_lower == 'in vogue 2' and ('in vogue 2' in tl or 'in-vogue-2' in slug):
            is_match = True
            
        if is_match:
            matched_scenes.append({
                'video_id': vid,
                'title': t,
                'date': (sc.get('date') or sc.get('d') or '').strip(),
                'duration': (sc.get('duration') or sc.get('dur') or '').strip(),
                'channel': ch,
                'thumbnail': sc.get('thumbnail') or sc.get('th') or '',
                'slug': sc.get('slug', ''),
                'source': 'discovered'
            })
            current_ids.add(vid)
            
    # Sort chronologically by date ascending
    matched_scenes.sort(key=lambda x: x['date'])
    enhanced_series[s_name] = matched_scenes

# Print out any series where new scenes were discovered
added_count = 0
for s_name, scenes in enhanced_series.items():
    new_scenes = [sc for sc in scenes if sc['source'] == 'discovered']
    if new_scenes:
        added_count += len(new_scenes)
        print(f"\n+++ {s_name} (+{len(new_scenes)} scenes -> total {len(scenes)})")
        for sc in scenes:
            prefix = "  [NEW]" if sc['source'] == 'discovered' else "       "
            print(f"{prefix} [{sc['channel']}] {sc['video_id']} | {sc['date']} | {sc['title']}")

print(f"\nTotal newly discovered missing scenes: {added_count}")
