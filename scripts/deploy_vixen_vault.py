import json
import os
import zipfile
import xml.etree.ElementTree as ET
import re
import datetime

WORKSPACE_ROOT = r"e:\IDM\VN Flare"
INFO_DIR = os.path.join(WORKSPACE_ROOT, "src", "vixen_plus", "info")

def excel_date_to_str(val):
    val_str = str(val or '').strip()
    if not val_str:
        return ''
    if val_str.isdigit():
        num = int(val_str)
        if 20000 < num < 90000:
            dt = datetime.date(1899, 12, 30) + datetime.timedelta(days=num)
            return dt.strftime('%Y-%m-%d')
    return val_str.replace('.', '-')

# 1. Parse XLSX
def parse_xlsx():
    xlsx_path = os.path.join(INFO_DIR, "Vixen Plus.xlsx")
    with zipfile.ZipFile(xlsx_path, 'r') as z:
        ss = []
        if "xl/sharedStrings.xml" in z.namelist():
            root = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in root.findall(".//{http://schemas.openxmlformats.org/spreadsheetml/2006/main}si"):
                texts = [elem.text for elem in si.findall(".//{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t") if elem.text]
                ss.append("".join(texts))

        wb_root = ET.fromstring(z.read("xl/workbook.xml"))
        sheets = wb_root.findall(".//{http://schemas.openxmlformats.org/spreadsheetml/2006/main}sheet")
        sheet_info = [(s.attrib.get('name'), s.attrib.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')) for s in sheets]

        rels_root = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
        rel_map = {r.attrib.get('Id'): r.attrib.get('Target') for r in rels_root.findall(".//{http://schemas.openxmlformats.org/package/2006/relationships}Relationship")}

        target = rel_map.get(sheet_info[0][1])
        sheet_path = "xl/" + target if not target.startswith("xl/") else target
        sheet_root = ET.fromstring(z.read(sheet_path))
        rows = []
        for row in sheet_root.findall(".//{http://schemas.openxmlformats.org/spreadsheetml/2006/main}row"):
            row_vals = []
            for c in row.findall("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}c"):
                t = c.attrib.get('t')
                v = c.find("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}v")
                val = v.text if v is not None else ""
                if t == 's' and val != '':
                    idx = int(val)
                    val = ss[idx] if idx < len(ss) else val
                row_vals.append(val)
            rows.append(row_vals)
    return rows

print("Parsing Vixen Plus.xlsx...")
rows = parse_xlsx()
header = [h.strip() for h in rows[0]]
xlsx_scenes = [dict(zip(header, r)) for r in rows[1:] if r and any(r)]
print(f"XLSX scenes loaded: {len(xlsx_scenes)}")

print("Loading vixen-network-scenes.json...")
with open(os.path.join(INFO_DIR, "vixen-network-scenes.json"), 'r', encoding='utf-8') as f:
    vns_data = json.load(f)
vns_scenes = vns_data.get('scenes', []) + vns_data.get('upcoming_scenes', [])

vns_by_ch_id = {}
vns_by_id = {}
vns_by_slug = {}
for s in vns_scenes:
    ch = s.get('channel', '').lower()
    vid = str(s.get('video_id', '')).strip()
    slug = s.get('slug', '').strip().lower()
    if vid:
        vns_by_ch_id[f"{ch}:{vid}"] = s
        vns_by_id[vid] = s
    if slug:
        vns_by_slug[f"{ch}:{slug}"] = s
        vns_by_slug[slug] = s

print("Loading preview_links.json...")
with open(os.path.join(INFO_DIR, "preview_links.json"), 'r', encoding='utf-8') as f:
    pl_data = json.load(f)
pl_items = pl_data.get('items', {})
if isinstance(pl_items, dict):
    pl_items = list(pl_items.values())

pl_by_ch_id = {}
pl_by_id = {}
pl_by_slug = {}
for item in pl_items:
    ch = item.get('channel', '').lower()
    vid = str(item.get('videoId', '')).strip()
    slug = item.get('slug', '').strip().lower()
    if vid:
        pl_by_ch_id[f"{ch}:{vid}"] = item
        pl_by_id[vid] = item
    if slug:
        pl_by_slug[f"{ch}:{slug}"] = item
        pl_by_slug[slug] = item

print("Loading Photosets...")
photoset_files = {
    'blacked': 'blacked-photoset-unified.json',
    'blackedraw': 'blackedraw-photoset-unified.json',
    'deeper': 'deeper-photoset-unified.json',
    'milfy': 'milfy-photoset-2026.json',
    'slayed': 'slayed-photoset-2026.json',
    'tushy': 'tushy-photoset-unified.json',
    'tushyraw': 'tushyraw-photoset-unified.json',
    'vixen': 'vixen-photoset-unified.json',
    'wifey': 'wifey-photoset-2026.json'
}

photosets_by_ch_date = {}
for ch, fname in photoset_files.items():
    fp = os.path.join(INFO_DIR, fname)
    if not os.path.exists(fp): continue
    with open(fp, 'r', encoding='utf-8') as f:
        pdata = json.load(f)
    for sc in pdata.get('scenes', []):
        dt = sc.get('date', '').strip()
        if dt and dt != 'posters':
            photosets_by_ch_date[f"{ch}:{dt.replace('.', '-')}"] = sc

def get_photoset_all(sc):
    if 'images' in sc and sc['images']:
        return sc['images']
    if 'image_template' in sc and sc['image_template']:
        tmpl = sc['image_template']
        return [tmpl.format(index=i) for i in range(1, 31)]
    if 'sample_image' in sc and sc['sample_image']:
        return [sc['sample_image']]
    return []

domain_map = {
    'blacked': 'www.blacked.com',
    'blackedraw': 'www.blackedraw.com',
    'deeper': 'www.deeper.com',
    'milfy': 'www.milfy.com',
    'slayed': 'www.slayed.com',
    'tushy': 'www.tushy.com',
    'tushyraw': 'www.tushyraw.com',
    'vixen': 'www.vixen.com',
    'wifey': 'www.wifey.com'
}

combined_scenes = []
seen = set()

for row in xlsx_scenes:
    raw_ch = row.get('Channel', '').strip()
    ch = raw_ch.lower().strip().replace(' ', '')
    vid = row.get('Vid ID', '').strip()
    title = row.get('Title', '').strip()
    raw_date = row.get('Date', '').strip()
    date_str = excel_date_to_str(raw_date)
    performers = row.get('Performers', '').strip()
    trailer = row.get('Trailer', '').strip()
    hls = row.get('HLS', '').strip()

    vns = vns_by_ch_id.get(f"{ch}:{vid}") or vns_by_id.get(vid)
    if not date_str and vns:
        date_str = (vns.get('release_date') or vns.get('scheduled_release_date') or '')[:10]
    slug = vns.get('slug', '') if vns else ''
    thumbnail = vns.get('thumbnail_url', '') if vns else ''
    duration = (vns.get('duration') or '') if vns else ''
    link = vns.get('source_url', '') if vns else ''

    pl = pl_by_ch_id.get(f"{ch}:{vid}") or pl_by_id.get(vid) or (pl_by_slug.get(f"{ch}:{slug}") if slug else None)
    preview_vid_link = ""
    if pl and pl.get('preview_url') and pl.get('status') == 'available':
        preview_vid_link = pl.get('preview_url')
    if not slug and pl and pl.get('slug'):
        slug = pl.get('slug')
    if not performers and pl and pl.get('models'):
        performers = ", ".join(pl.get('models'))

    if not slug and title:
        slug = re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')

    if not link and slug:
        domain = domain_map.get(ch, 'www.vixen.com')
        link = f"https://{domain}/videos/{slug}"

    if duration.startswith('00:'):
        duration = duration[3:]

    sc_ph = photosets_by_ch_date.get(f"{ch}:{date_str}")
    ph_urls = get_photoset_all(sc_ph) if sc_ph else []

    seen.add(f"{ch}:{vid}" if vid and vid != 'N/A' else f"{ch}:{title}")
    combined_scenes.append({
        "channel": ch,
        "vid_id": vid,
        "title": title,
        "slug": slug,
        "date": date_str,
        "duration": duration,
        "thumbnail": thumbnail,
        "link": link,
        "preview_vid_link": preview_vid_link,
        "performers": performers,
        "trailer": trailer,
        "hls": hls,
        "photoset": ph_urls
    })

# Add upcoming or VNS scenes not in XLSX
for s in vns_scenes:
    ch = s.get('channel', '').lower()
    vid = str(s.get('video_id', '')).strip()
    if not vid: continue
    if f"{ch}:{vid}" in seen: continue
    seen.add(f"{ch}:{vid}")
    slug = s.get('slug', '')
    title = slug.replace('-', ' ').title()
    date_str = (s.get('release_date') or s.get('scheduled_release_date') or '')[:10]
    duration = s.get('duration') or ''
    if duration.startswith('00:'):
        duration = duration[3:]
    thumbnail = s.get('thumbnail_url', '')
    link = s.get('source_url', '')
    pl = pl_by_ch_id.get(f"{ch}:{vid}") or pl_by_id.get(vid)
    preview_vid_link = pl.get('preview_url', '') if pl and pl.get('status') == 'available' else ''
    performers = ", ".join(pl.get('models', [])) if pl and pl.get('models') else ""
    sc_ph = photosets_by_ch_date.get(f"{ch}:{date_str}")
    ph_urls = get_photoset_all(sc_ph) if sc_ph else []
    combined_scenes.append({
        "channel": ch,
        "vid_id": vid,
        "title": title,
        "slug": slug,
        "date": date_str,
        "duration": duration,
        "thumbnail": thumbnail,
        "link": link,
        "preview_vid_link": preview_vid_link,
        "performers": performers,
        "trailer": "",
        "hls": "",
        "photoset": ph_urls
    })

print(f"Total merged scenes: {len(combined_scenes)}")

# Sort by date descending within each channel
from collections import defaultdict
scenes_by_channel = defaultdict(list)
for s in combined_scenes:
    scenes_by_channel[s['channel']].append(s)

for ch in scenes_by_channel:
    scenes_by_channel[ch].sort(key=lambda x: x['date'] or '', reverse=True)

# Flatten back
flat_sorted_scenes = []
for ch in sorted(scenes_by_channel.keys()):
    flat_sorted_scenes.extend(scenes_by_channel[ch])

# 1. Save Full JSON file
combined_json_path = os.path.join(INFO_DIR, "vixen-network-all-scenes.json")
with open(combined_json_path, 'w', encoding='utf-8') as f:
    json.dump({
        "network": "Vixen Plus",
        "total_scenes": len(flat_sorted_scenes),
        "generated_at": "2026-10-22",
        "channels": list(domain_map.keys()),
        "scenes": flat_sorted_scenes
    }, f, indent=2)
print(f"Saved: {combined_json_path}")


public_dir = os.path.join(WORKSPACE_ROOT, "public")
if os.path.exists(public_dir):
    pub_json = os.path.join(public_dir, "vixen-network-all-scenes.json")
    with open(pub_json, 'w', encoding='utf-8') as f:
        json.dump({
            "network": "Vixen Plus",
            "total_scenes": len(flat_sorted_scenes),
            "generated_at": "2026-10-22",
            "channels": list(domain_map.keys()),
            "scenes": flat_sorted_scenes
        }, f, separators=(',', ':'))
    print(f"Saved: {pub_json}")

# 2. Update vixen_data.js
channels_meta = {
  "blacked": {
    "id": "blacked",
    "name": "Blacked",
    "domain": "www.blacked.com",
    "pfp": "src/vixen_plus/logos/Blacked.png",
    "svg": "src/vixen_plus/svg/BLACKED LOGO - WHITE.svg",
    "color": "#e50914",
    "tagline": "Interracial Erotica & Cinematic Passion",
    "count": len(scenes_by_channel['blacked']),
    "thumb": "src/vixen_plus/images/blacked.jpeg"
  },
  "blackedraw": {
    "id": "blackedraw",
    "name": "Blacked Raw",
    "domain": "www.blackedraw.com",
    "pfp": "src/vixen_plus/logos/Blacked Raw.png",
    "svg": "src/vixen_plus/svg/BLACKEDRAW LOGO - ALL WHITE.svg",
    "color": "#f5a623",
    "tagline": "Uncensored, Pure & Intense",
    "count": len(scenes_by_channel['blackedraw']),
    "thumb": "src/vixen_plus/images/blackedraw.jpg"
  },
  "deeper": {
    "id": "deeper",
    "name": "Deeper",
    "domain": "www.deeper.com",
    "pfp": "src/vixen_plus/logos/Deeper.png",
    "svg": "src/vixen_plus/svg/DEEPER LOGO WHITE.svg",
    "color": "#7b16ff",
    "tagline": "Intimate & Artful Erotica",
    "count": len(scenes_by_channel['deeper']),
    "thumb": "src/vixen_plus/images/deeper.jpg"
  },
  "milfy": {
    "id": "milfy",
    "name": "Milfy",
    "domain": "www.milfy.com",
    "pfp": "src/vixen_plus/logos/Milfy.png",
    "svg": "src/vixen_plus/svg/MILFY LOGO WHITE.svg",
    "color": "#ff2d78",
    "tagline": "Mature Beauties & Sensual Thrills",
    "count": len(scenes_by_channel['milfy']),
    "thumb": "src/vixen_plus/images/milfy.png"
  },
  "slayed": {
    "id": "slayed",
    "name": "Slayed",
    "domain": "www.slayed.com",
    "pfp": "src/vixen_plus/logos/Slayed.png",
    "svg": "src/vixen_plus/svg/SLAYED LOGO WHITE.svg",
    "color": "#00d2ff",
    "tagline": "Modern All-Girl Cinema",
    "count": len(scenes_by_channel['slayed']),
    "thumb": "src/vixen_plus/images/slayed.jpg"
  },
  "tushy": {
    "id": "tushy",
    "name": "Tushy",
    "domain": "www.tushy.com",
    "pfp": "src/vixen_plus/logos/Tushy.png",
    "svg": "src/vixen_plus/svg/TUSHY LOGO WHITE.svg",
    "color": "#ff5252",
    "tagline": "Premier Anal Art & Luxury",
    "count": len(scenes_by_channel['tushy']),
    "thumb": "src/vixen_plus/images/tushy.png"
  },
  "tushyraw": {
    "id": "tushyraw",
    "name": "Tushy Raw",
    "domain": "www.tushyraw.com",
    "pfp": "src/vixen_plus/logos/Tushy Raw.png",
    "svg": "src/vixen_plus/svg/TUSHYRAW WHITE.svg",
    "color": "#ff7700",
    "tagline": "Raw, Natural & Unfiltered",
    "count": len(scenes_by_channel['tushyraw']),
    "thumb": "src/vixen_plus/images/tushyraw.jpg"
  },
  "vixen": {
    "id": "vixen",
    "name": "Vixen",
    "domain": "www.vixen.com",
    "pfp": "src/vixen_plus/logos/Vixen.png",
    "svg": "src/vixen_plus/svg/VIXEN-logo-white.svg",
    "color": "#d4af37",
    "tagline": "Flagship Luxury & Glamour",
    "count": len(scenes_by_channel['vixen']),
    "thumb": "src/vixen_plus/images/vixen.jpg"
  },
  "wifey": {
    "id": "wifey",
    "name": "Wifey",
    "domain": "www.wifey.com",
    "pfp": "src/vixen_plus/logos/Wifey.png",
    "svg": "src/vixen_plus/svg/WIFEY LOGO WHITE.svg",
    "color": "#e040fb",
    "tagline": "Sensual Couples & Romantic Desires",
    "count": len(scenes_by_channel['wifey']),
    "thumb": "src/vixen_plus/images/wifey.jpg"
  }
}

web_scenes = {}
for ch, slist in scenes_by_channel.items():
    web_scenes[ch] = []
    for s in slist:
        web_scenes[ch].append({
            "id": s["vid_id"],
            "c": s["channel"],
            "t": s["title"],
            "slug": s["slug"],
            "d": s["date"],
            "p": s["performers"],
            "tr": s["trailer"],
            "hls": s["hls"],
            "th": s["thumbnail"],
            "dur": s["duration"],
            "pv": s["preview_vid_link"],
            "link": s["link"],
            "ph": s["photoset"]
        })

vixen_data_content = f"""/**
 * VN Flare — Vixen Plus Data Vault
 * Generated from Vixen Plus.xlsx + Colab Unified Photosets + vixen-network-scenes.json + preview_links.json
 * Reconciled Static Catalog: High-Res Posters, Stream Links, Preview Videos, Dates and Durations
 */
(function(window) {{
  'use strict';

  window.GV_VIXEN_CHANNELS = {json.dumps(channels_meta, indent=2)};

  window.GV_VIXEN_SCENES = {json.dumps(web_scenes, separators=(',', ':'))};

}})(typeof window !== 'undefined' ? window : this);
"""

vixen_data_path = os.path.join(WORKSPACE_ROOT, "src", "vixen_plus", "vixen_data.js")
with open(vixen_data_path, 'w', encoding='utf-8') as f:
    f.write(vixen_data_content)
print(f"Updated: {vixen_data_path} ({os.path.getsize(vixen_data_path) / (1024*1024):.2f} MB)")

# 3. Create backend fast lookup table for Cloudflare Pages (lib/previews_catalog.mjs)
preview_lookup = {}
for s in flat_sorted_scenes:
    vid = s['vid_id']
    if vid and vid != 'N/A':
        preview_lookup[vid] = [
            s['preview_vid_link'] or "",
            s['thumbnail'] or "",
            s['slug'] or "",
            s['channel'] or ""
        ]

preview_catalog_code = f"""// Auto-generated static asset registry for Cloudflare Pages & Web Worker
// Instant zero-latency resolver lookup for all {len(preview_lookup)} scenes
export const PREVIEWS = {json.dumps(preview_lookup, separators=(',', ':'))};

export const CHANNELS = Object.freeze({{
  blacked: 'www.blacked.com',
  blackedraw: 'www.blackedraw.com',
  deeper: 'www.deeper.com',
  milfy: 'www.milfy.com',
  slayed: 'www.slayed.com',
  tushy: 'www.tushy.com',
  tushyraw: 'www.tushyraw.com',
  wifey: 'www.wifey.com',
  vixen: 'www.vixen.com'
}});
"""

preview_catalog_path = os.path.join(WORKSPACE_ROOT, "lib", "previews_catalog.mjs")
with open(preview_catalog_path, 'w', encoding='utf-8') as f:
    f.write(preview_catalog_code)
print(f"Created: {preview_catalog_path} ({os.path.getsize(preview_catalog_path) / 1024:.1f} KB)")
