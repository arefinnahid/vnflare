import csv
import json
import re

CSV_PATH = 'src/vixen_plus/info/vixenplus_series_scenes.csv'
VIXEN_DATA_PATH = 'src/vixen_plus/vixen_data.js'

with open(CSV_PATH, mode='r', encoding='utf-8-sig') as f:
    csv_rows = list(csv.DictReader(f))

# Read scene objects from vixen_data.js to verify and extract thumbnail, duration, etc.
with open(VIXEN_DATA_PATH, mode='r', encoding='utf-8') as f:
    text = f.read()

m = re.search(r'window\.GV_VIXEN_SCENES\s*=\s*(\{.*?\});\s*(?:window|\}\)\()', text, re.DOTALL)
scenes_data = json.loads(m.group(1))

all_scenes_by_id = {}
for ch, scenes in scenes_data.items():
    for s in scenes:
        all_scenes_by_id[str(s['id'])] = s

# Group by series_or_arc
from collections import OrderedDict
series_groups = OrderedDict()

for r in csv_rows:
    s_name = r['series_or_arc'].strip()
    if s_name not in series_groups:
        series_groups[s_name] = []
    
    vid = str(r['video_id']).strip()
    scene_obj = all_scenes_by_id.get(vid)
    
    series_groups[s_name].append({
        'video_id': vid,
        'title': r['title'].strip(),
        'date': r['date'].strip(),
        'duration': r['duration'].strip(),
        'channel': r['channel'].strip(),
        'marker_type': r['marker_type'].strip(),
        'scene_url': r['scene_url'].strip(),
        'actual_channel': scene_obj['c'] if scene_obj else r['channel'].strip(),
        'scene_title': scene_obj['t'] if scene_obj else r['title'].strip(),
        'thumbnail': scene_obj.get('th', '') if scene_obj else '',
        'slug': scene_obj.get('slug', '') if scene_obj else ''
    })

print(f"Processed {len(series_groups)} series.")

# Generate summary of each playlist
playlists = []
channel_map = {
    'blackedraw': 'blacked-raw',
    'blacked-raw': 'blacked-raw',
    'tushyraw': 'tushy-raw',
    'tushy-raw': 'tushy-raw'
}

for s_name, items in series_groups.items():
    # Sort items chronologically by date ascending (Part 1 -> Part 2 -> etc.)
    sorted_items = sorted(items, key=lambda x: x['date'])
    
    # Latest scene is the last one in date ascending
    latest_item = sorted_items[-1]
    latest_thumb = latest_item['thumbnail']
    # If latest scene has no thumb, find any item with thumb
    if not latest_thumb:
        for it in reversed(sorted_items):
            if it['thumbnail']:
                latest_thumb = it['thumbnail']
                break
                
    # Channels involved in this series
    chans = set()
    for it in sorted_items:
        c1 = channel_map.get(it['channel'].lower(), it['channel'].lower())
        c2 = channel_map.get(it['actual_channel'].lower(), it['actual_channel'].lower())
        chans.add(c1)
        chans.add(c2)
        
    playlists.append({
        'title': s_name,
        'slug': re.sub(r'[^a-z0-9]+', '-', s_name.lower()).strip('-'),
        'channels': sorted(list(chans)),
        'scene_count': len(sorted_items),
        'thumbnail': latest_thumb,
        'latest_date': latest_item['date'],
        'items': sorted_items
    })

print("Sample playlist:")
print(json.dumps(playlists[0], indent=2))

# Check playlists per channel
from collections import defaultdict
per_chan = defaultdict(list)
for pl in playlists:
    for c in pl['channels']:
        per_chan[c].append(pl['title'])

print("\nPlaylists per channel:")
for c, plist in per_chan.items():
    print(f"  {c} ({len(plist)}): {plist[:3]} ...")
