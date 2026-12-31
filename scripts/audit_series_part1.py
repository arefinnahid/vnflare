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

# Check what is in CSV for 'Lust'
lust_rows = [r for r in csv_rows if r['series_or_arc'].strip().lower() == 'lust']
print("Lust in CSV:", lust_rows)

# Let's inspect all series in CSV that don't have a 'Part 1' in their CSV rows
from collections import defaultdict
series_to_rows = defaultdict(list)
for r in csv_rows:
    series_to_rows[r['series_or_arc'].strip()].append(r)

missing_part1 = []
for s_name, rows in series_to_rows.items():
    titles = [r['title'].lower() for r in rows]
    has_part1 = any('part 1' in t or 'pt 1' in t or 'episode 1' in t or 'ep 1' in t for t in titles)
    # Check if there is a Part 2 or higher
    has_part2_plus = any('part 2' in t or 'part 3' in t or 'part 4' in t or 'part 5' in t for t in titles)
    if has_part2_plus and not has_part1:
        missing_part1.append((s_name, [r['title'] for r in rows]))

print(f"\nSeries with Part 2+ but no Part 1 in CSV: {len(missing_part1)}")
for s_name, titles in missing_part1:
    print(f"  {s_name}: {titles}")
