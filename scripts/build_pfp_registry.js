const fs = require('fs');
const path = require('path');

const infoPath = path.join(__dirname, '..', 'src', 'vixen_plus', 'info', 'uploaded_pfp_links.json');
const outPath = path.join(__dirname, '..', 'src', 'vixen_plus', 'vixen_pfps.js');

const pfpData = JSON.parse(fs.readFileSync(infoPath, 'utf8'));

const map = {};
for (const ch of Object.keys(pfpData)) {
  for (const item of pfpData[ch]) {
    const parts = item.relative_path.split('/');
    if (parts.length >= 3 && parts[1] === 'performers') {
      const slug = parts[2];
      // Prefer pfp.webp, else pfp.jpeg, else pfp-950x650
      if (!map[slug] || item.filename === 'pfp.webp' || (!map[slug].endsWith('.webp') && item.filename === 'pfp.jpeg')) {
        map[slug] = item.url;
      }
    }
  }
}

const jsContent = `/**
 * VN Flare - Performer PFP Registry
 * Auto-generated from uploaded_pfp_links.json
 */
(function(window) {
  'use strict';
  window.GV_VIXEN_PFPS = ${JSON.stringify(map, null, 2)};
})(typeof window !== 'undefined' ? window : global);
`;

fs.writeFileSync(outPath, jsContent, 'utf8');
console.log(`Generated: ${outPath} with ${Object.keys(map).length} performers (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
