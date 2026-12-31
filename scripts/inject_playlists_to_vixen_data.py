import json
import re

VIXEN_DATA_PATH = 'src/vixen_plus/vixen_data.js'
PLAYLISTS_JS_PATH = 'src/vixen_plus/vixen_playlists_data.js'

with open(PLAYLISTS_JS_PATH, 'r', encoding='utf-8') as f:
    pl_code = f.read()

# Extract the two assignments
m1 = re.search(r'(window\.GV_VIXEN_PLAYLISTS\s*=\s*\[.*?\];)', pl_code, re.DOTALL)
m2 = re.search(r'(window\.GV_VIXEN_SCENE_PLAYLIST_MAP\s*=\s*\{.*?\};)', pl_code, re.DOTALL)

if not m1 or not m2:
    print("Could not find assignments")
    exit(1)

assignments = "\n\n  " + m1.group(1) + "\n\n  " + m2.group(1) + "\n"

with open(VIXEN_DATA_PATH, 'r', encoding='utf-8') as f:
    data_content = f.read()

# Remove existing injection if any
data_content = re.sub(r'\n\s*window\.GV_VIXEN_PLAYLISTS\s*=.*?(?=\n\s*(?:window\.|\}\)\())', '', data_content, flags=re.DOTALL)
data_content = re.sub(r'\n\s*window\.GV_VIXEN_SCENE_PLAYLIST_MAP\s*=.*?(?=\n\s*(?:window\.|\}\)\())', '', data_content, flags=re.DOTALL)

# Insert before closing `})(typeof window`
insert_target = "})(typeof window !== 'undefined' ? window : this);"
if insert_target in data_content:
    new_content = data_content.replace(insert_target, assignments + "\n" + insert_target)
    with open(VIXEN_DATA_PATH, 'w', encoding='utf-8') as f:
        f.write(new_content)
    print("Successfully injected playlists into vixen_data.js")
else:
    print("Target not found in vixen_data.js")
