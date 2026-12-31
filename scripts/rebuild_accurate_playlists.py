import csv
import json
import re
from collections import defaultdict, OrderedDict

VIXEN_DATA_PATH = 'src/vixen_plus/vixen_data.js'
CSV_PATH = 'src/vixen_plus/info/vixenplus_series_scenes.csv'
OUTPUT_JS = 'src/vixen_plus/vixen_playlists_data.js'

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

with open(CSV_PATH, mode='r', encoding='utf-8-sig') as f:
    csv_rows = list(csv.DictReader(f))

# Group CSV rows by series_or_arc
csv_series = defaultdict(list)
for r in csv_rows:
    csv_series[r['series_or_arc'].strip()].append(r)

channel_map = {
    'blackedraw': 'blacked-raw',
    'blacked-raw': 'blacked-raw',
    'tushyraw': 'tushy-raw',
    'tushy-raw': 'tushy-raw'
}

playlists = []
scene_to_playlist = {}

for s_name, rows in csv_series.items():
    s_clean = s_name.strip()
    s_lower = s_clean.lower()
    
    known_ids = set(str(r['video_id']).strip() for r in rows)
    matched_scenes = []
    
    # 1. Add all scenes from CSV
    for r in rows:
        vid = str(r['video_id']).strip()
        sc = all_scenes_by_id.get(vid)
        if sc:
            ch = channel_map.get(sc['c'].lower(), sc['c'].lower())
            matched_scenes.append({
                'video_id': vid,
                'title': sc['t'],
                'date': sc['d'],
                'duration': sc['dur'],
                'channel': ch,
                'thumbnail': sc['th'],
                'slug': sc['slug'],
                'performers': sc.get('p', '')
            })
        else:
            ch = channel_map.get(r['channel'].lower(), r['channel'].lower())
            matched_scenes.append({
                'video_id': vid,
                'title': r['title'],
                'date': r['date'],
                'duration': r['duration'],
                'channel': ch,
                'thumbnail': '',
                'slug': '',
                'performers': ''
            })
            
    # 2. Look for Part 1 or missing parts
    for sc in all_scenes:
        vid = str(sc['id'])
        if vid in known_ids:
            continue
            
        t = sc['t'].strip()
        tl = t.lower()
        slug = sc.get('slug', '').lower()
        
        is_match = False
        
        # Exact match (e.g. "Abigail" -> "Abigail", "24 Hours" -> "24 Hours")
        if tl == s_lower or slug == re.sub(r'[^a-z0-9]+', '-', s_lower).strip('-'):
            is_match = True
        elif tl in [f"{s_lower} part 1", f"{s_lower} pt 1", f"{s_lower}: part 1", f"{s_lower} - part 1"]:
            is_match = True
        elif tl.startswith(f"{s_lower} part ") or tl.startswith(f"{s_lower} - part ") or tl.startswith(f"{s_lower}: part "):
            is_match = True
            
        if is_match:
            ch = channel_map.get(sc['c'].lower(), sc['c'].lower())
            matched_scenes.append({
                'video_id': vid,
                'title': sc['t'],
                'date': sc['d'],
                'duration': sc['dur'],
                'channel': ch,
                'thumbnail': sc['th'],
                'slug': sc['slug'],
                'performers': sc.get('p', '')
            })
            known_ids.add(vid)
            
    # Sort chronologically by date ascending
    matched_scenes.sort(key=lambda x: x['date'])
    
    # Latest scene thumbnail as playlist thumbnail
    latest_thumb = ''
    for sc in reversed(matched_scenes):
        if sc.get('thumbnail'):
            latest_thumb = sc['thumbnail']
            break
            
    # Channels
    chans = sorted(list(set(sc['channel'] for sc in matched_scenes)))
    pl_slug = re.sub(r'[^a-z0-9]+', '-', s_lower).strip('-')
    
    for sc in matched_scenes:
        scene_to_playlist[sc['video_id']] = pl_slug
        
    playlists.append({
        'title': s_name,
        'slug': pl_slug,
        'channels': chans,
        'scene_count': len(matched_scenes),
        'thumbnail': latest_thumb,
        'latest_date': matched_scenes[-1]['date'] if matched_scenes else '',
        'scene_ids': [sc['video_id'] for sc in matched_scenes],
        'scenes': matched_scenes
    })

print(f"Generated {len(playlists)} playlists with {len(scene_to_playlist)} total scenes mapped.")

# Check Abigail specifically:
for pl in playlists:
    if pl['title'] == 'Abigail':
        print(f"Abigail has {pl['scene_count']} scenes:")
        for sc in pl['scenes']:
            print(f"  {sc['video_id']} | {sc['date']} | {sc['title']}")

# Write to vixen_playlists_data.js
js_content = (
    "/**\n"
    " * VN Flare — Vixen Plus Playlists & Series Vault\n"
    " * Generated from src/vixen_plus/info/vixenplus_series_scenes.csv + Full Scene Reconciliation\n"
    f" * Total Series: {len(playlists)} | Total Scenes: {len(scene_to_playlist)}\n"
    " */\n"
    "(function(window) {\n"
    "  'use strict';\n\n"
    "  window.GV_VIXEN_PLAYLISTS = " + json.dumps(playlists, indent=2) + ";\n\n"
    "  window.GV_VIXEN_SCENE_PLAYLIST_MAP = " + json.dumps(scene_to_playlist, indent=2) + ";\n\n"
    "})(typeof window !== 'undefined' ? window : this);\n"
)

with open(OUTPUT_JS, 'w', encoding='utf-8') as f:
    f.write(js_content)

print(f"Wrote to {OUTPUT_JS}")
