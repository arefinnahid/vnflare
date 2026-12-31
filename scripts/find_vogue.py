import json

with open('src/vixen_plus/info/vixen-network-all-scenes.json', 'r', encoding='utf-8') as f:
    raw_data = json.load(f)

scenes = raw_data['scenes']
for s in scenes:
    t = s.get('title', '').lower()
    slug = s.get('slug', '').lower()
    link = s.get('link', '').lower()
    if 'vogue' in t or 'vogue' in slug or 'vogue' in link:
        print(f"[{s['channel']}] {s['vid_id']} | {s['date']} | {s['title']} | slug={s['slug']}")
