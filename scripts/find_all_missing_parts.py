import csv
import json
import re

CSV_PATH = 'src/vixen_plus/info/vixenplus_series_scenes.csv'
VIXEN_DATA_PATH = 'src/vixen_plus/vixen_data.js'

with open(CSV_PATH, mode='r', encoding='utf-8-sig') as f:
    csv_rows = list(csv.DictReader(f))

with open(VIXEN_DATA_PATH, mode='r', encoding='utf-8') as f:
    text = f.read()

m = re.search(r'window\.GV_VIXEN_SCENES\s*=\s*(\{.*?\});\s*(?:window|\}\)\()', text, re.DOTALL)
scenes_data = json.loads(m.group(1))

all_scenes = []
for ch, scenes in scenes_data.items():
    for s in scenes:
        all_scenes.append(s)

# All unique series names in CSV
series_names = sorted(list(set(r['series_or_arc'].strip() for r in csv_rows)))

print(f"Total series in CSV: {len(series_names)}")

# Check for each series what parts exist in CSV vs all_scenes
missing_findings = {}

for s_name in series_names:
    csv_titles = [r['title'].strip().lower() for r in csv_rows if r['series_or_arc'].strip() == s_name]
    csv_ids = set(r['video_id'].strip() for r in csv_rows if r['series_or_arc'].strip() == s_name)
    
    # Let's find scenes in catalog that match the series name
    # e.g. for "24 Hours", scenes with title "24 hours..."
    # for "Abigail", scenes with title "abigail..."
    s_clean = s_name.lower()
    
    candidates = []
    for s in all_scenes:
        if str(s['id']) in csv_ids:
            continue
        st = s.get('t', '').lower()
        slug = s.get('slug', '').lower()
        
        # Check exact title match or "Series Name Part 1" or "Series Name: ..." or starts with series name
        # Be careful not to over-match short words like "Mia" or "Eva"
        is_match = False
        if st == s_clean or slug == re.sub(r'[^a-z0-9]+', '-', s_clean).strip('-'):
            is_match = True
        elif st == f"{s_clean} part 1" or st == f"{s_clean} pt 1" or st == f"{s_clean} part i" or st == f"{s_clean} 1":
            is_match = True
        elif st.startswith(f"{s_clean} part ") or st.startswith(f"{s_clean} pt "):
            is_match = True
        elif f"{s_clean} part" in st or f"{s_clean}: part" in st:
            is_match = True
            
        if is_match:
            candidates.append(s)
            
    if candidates:
        missing_findings[s_name] = candidates

print(f"\nSeries with potentially missing scenes: {len(missing_findings)}")
for s_name, cands in missing_findings.items():
    print(f"\n--- {s_name} ---")
    for c in cands:
        print(f"  Channel: {c['c']} | ID: {c['id']} | Date: {c['d']} | Title: {c['t']}")
