const fs = require('fs');
const path = require('path');

const vixenRoot = path.join(__dirname, '..', 'src', 'vixen_plus');
const infoRoot = path.join(vixenRoot, 'info');

console.log('Loading Vixen Plus master catalog...');
const allScenesData = JSON.parse(fs.readFileSync(path.join(infoRoot, 'vixen-network-all-scenes.json'), 'utf8'));

const mapByChAndId = new Map();
const mapByChAndDate = new Map();
for (const sc of allScenesData.scenes) {
  if (sc.vid_id) mapByChAndId.set(sc.channel + ':' + sc.vid_id, sc.photoset || []);
  if (sc.date) mapByChAndDate.set(sc.channel + ':' + sc.date, sc.photoset || []);
}

console.log('Loading Vixen Plus runtime catalog...');
global.window = global;
require(path.join(vixenRoot, 'vixen_data.js'));

const channelsMeta = window.GV_VIXEN_CHANNELS;
const scenesObj = window.GV_VIXEN_SCENES;

let totalPhBefore = 0;
let totalPhAfter = 0;
let updatedScenes = 0;

for (const ch of Object.keys(scenesObj)) {
  for (const s of scenesObj[ch]) {
    totalPhBefore += (s.ph ? s.ph.length : 0);
    const fullPh = mapByChAndId.get(s.c + ':' + s.id) || mapByChAndDate.get(s.c + ':' + s.d);
    if (fullPh && fullPh.length > 0) {
      s.ph = fullPh;
      updatedScenes++;
    }
    totalPhAfter += (s.ph ? s.ph.length : 0);
  }
}

console.log(`Updated ${updatedScenes} scenes.`);
console.log(`Total photos before: ${totalPhBefore}, after: ${totalPhAfter}`);

const output = `/**
 * VN Flare — Vixen Plus Data Vault
 * Generated from Vixen Plus.xlsx + Colab Unified Photosets + vixen-network-scenes.json + preview_links.json
 * Reconciled Static Catalog: High-Res Posters, Stream Links, Preview Videos, Dates, Durations & Full Photosets
 */
(function(window) {
  'use strict';

  window.GV_VIXEN_CHANNELS = ${JSON.stringify(channelsMeta, null, 2)};

  window.GV_VIXEN_SCENES = ${JSON.stringify(scenesObj)};

})(typeof window !== 'undefined' ? window : this);
`;

const vixenPath = path.join(vixenRoot, 'vixen_data.js');
fs.writeFileSync(vixenPath, output, 'utf8');
console.log(`Successfully wrote vixen_data.js (${(fs.statSync(vixenPath).size / 1024 / 1024).toFixed(2)} MB)`);
