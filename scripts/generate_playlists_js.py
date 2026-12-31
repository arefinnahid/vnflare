import csv
import json
import re

CSV_PATH = 'src/vixen_plus/info/vixenplus_series_scenes.csv'
VIXEN_DATA_PATH = 'src/vixen_plus/vixen_data.js'
OUTPUT_PATH = 'src/vixen_plus/vixen_playlists_data.js'

with open(CSV_PATH, mode='r', encoding='utf-8-sig') as f:
    csv_rows = list(csv.DictReader(f))

with open(VIXEN_DATA_PATH, mode='r', encoding='utf-8') as f:
    text = f.read()

m = re.search(r'window\.GV_VIXEN_SCENES\s*=\s*(\{.*?\});\s*(?:window|\}\)\()', text, re.DOTALL)
scenes_data = json.loads(m.group(1))

all_scenes_by_id = {}
for ch, scenes in scenes_data.items():
    for s in scenes:
        all_scenes_by_id[str(s['id'])] = s

channel_map = {
    'blackedraw': 'blacked-raw',
    'blacked-raw': 'blacked-raw',
    'tushyraw': 'tushy-raw',
    'tushy-raw': 'tushy-raw'
}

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
        'channel': channel_map.get(r['channel'].strip().lower(), r['channel'].strip().lower()),
        'marker_type': r['marker_type'].strip(),
        'actual_channel': scene_obj['c'] if scene_obj else channel_map.get(r['channel'].strip().lower(), r['channel'].strip().lower()),
        'thumbnail': scene_obj.get('th', '') if scene_obj else '',
        'slug': scene_obj.get('slug', '') if scene_obj else ''
    })

playlists = []
scene_to_playlist = {} # scene_id -> playlist_slug

for s_name, items in series_groups.items():
    # Chronological sort: Part 1 -> Part 2 -> etc. (by date ascending)
    sorted_items = sorted(items, key=lambda x: x['date'])
    
    # Latest scene thumbnail as playlist thumbnail
    latest_item = sorted_items[-1]
    latest_thumb = latest_item['thumbnail']
    if not latest_thumb:
        for it in reversed(sorted_items):
            if it['thumbnail']:
                latest_thumb = it['thumbnail']
                break
                
    chans = set()
    for it in sorted_items:
        chans.add(it['channel'])
        chans.add(it['actual_channel'])
        
    pl_slug = re.sub(r'[^a-z0-9]+', '-', s_name.lower()).strip('-')
    
    # Populate scene_to_playlist
    for it in sorted_items:
        scene_to_playlist[it['video_id']] = pl_slug
        
    playlists.append({
        'title': s_name,
        'slug': pl_slug,
        'channels': sorted(list(chans)),
        'scene_count': len(sorted_items),
        'thumbnail': latest_thumb,
        'latest_date': latest_item['date'],
        'scene_ids': [it['video_id'] for it in sorted_items],
        'scenes': sorted_items
    })

js_content = (
    "/**\n"
    " * VN Flare — Vixen Plus Playlists & Series Vault\n"
    " * Generated from src/vixen_plus/info/vixenplus_series_scenes.csv\n"
    f" * Total Series: {len(playlists)} | Total Scenes: {len(csv_rows)}\n"
    " */\n"
    "(function(window) {\n"
    "  'use strict';\n\n"
    "  window.GV_VIXEN_PLAYLISTS = " + json.dumps(playlists, indent=2) + ";\n\n"
    "  window.GV_VIXEN_SCENE_PLAYLIST_MAP = " + json.dumps(scene_to_playlist, indent=2) + ";\n\n"
    "})(typeof window !== 'undefined' ? window : this);\n"
)

with open(OUTPUT_PATH, mode='w', encoding='utf-8') as f:
    f.write(js_content)

print(f"Successfully generated {OUTPUT_PATH} ({len(playlists)} playlists, {len(scene_to_playlist)} scenes mapped)")
