const fs = require('fs');
const https = require('https');
const path = require('path');

const streamsPath = path.join(__dirname, '..', 'streams.js');
const rawCode = fs.readFileSync(streamsPath, 'utf8');

// Parse channels
const fakeWindow = {};
eval(rawCode.replace('window.STREAM_CHANNELS =', 'fakeWindow.STREAM_CHANNELS ='));
const channels = fakeWindow.STREAM_CHANNELS;

console.log(`Starting token refresh for ${channels.length} channels...`);

function fetchToken(numId) {
  return new Promise((resolve) => {
    const req = https.get(`https://ntv.cx/channel/phoenix/${numId}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Referer': 'https://ntv.cx/channels'
      },
      timeout: 10000
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const idx = data.indexOf('data-page="app"');
        if (idx !== -1) {
          const jsonStart = data.indexOf('>', idx) + 1;
          const jsonEnd = data.indexOf('</script>', jsonStart);
          try {
            const parsed = JSON.parse(data.slice(jsonStart, jsonEnd));
            if (parsed?.props?.embedUrl) {
              return resolve({ success: true, embedUrl: 'https://ntv.cx' + parsed.props.embedUrl });
            }
          } catch (e) {}
        }
        resolve({ success: false, status: res.statusCode });
      });
    });

    req.on('error', (err) => resolve({ success: false, error: err.message }));
    req.on('timeout', () => { req.destroy(); resolve({ success: false, error: 'timeout' }); });
  });
}

async function run() {
  const CONCURRENCY = 12;
  let updatedCount = 0;
  let failedCount = 0;
  let index = 0;

  async function worker(workerId) {
    while (index < channels.length) {
      const i = index++;
      const ch = channels[i];
      if (!ch.numId) continue;

      const res = await fetchToken(ch.numId);
      if (res.success && res.embedUrl) {
        ch.embedUrl = res.embedUrl;
        updatedCount++;
      } else {
        failedCount++;
      }

      const total = updatedCount + failedCount;
      if (total % 50 === 0 || total === channels.length) {
        console.log(`Progress: ${total}/${channels.length} (${Math.round((total / channels.length) * 100)}%) - Updated: ${updatedCount}, Failed: ${failedCount}`);
      }
    }
  }

  const workers = [];
  for (let w = 0; w < CONCURRENCY; w++) {
    workers.push(worker(w));
  }

  await Promise.all(workers);

  console.log(`\nFetch complete! Updated: ${updatedCount}, Failed: ${failedCount}`);

  // Write updated channels back to streams.js
  const outputCode = `/**
 * VN Flare Phoenix Streams Module
 * Player-only embeds extracted directly from Phoenix (ntv.cx)
 * Total Channels: ${channels.length}
 * Last Updated: ${new Date().toISOString()}
 */
(function(window) {
  'use strict';

  window.STREAM_CHANNELS = ${JSON.stringify(channels, null, 2)};

})(typeof window !== 'undefined' ? window : this);
`;

  fs.writeFileSync(streamsPath, outputCode, 'utf8');
  console.log(`Successfully saved updated tokens to ${streamsPath}`);
}

run();
