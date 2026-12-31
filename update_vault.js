const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
if (args.length < 1) {
  console.log('Usage: node update_vault.js <password>');
  process.exit(1);
}

const password = args[0];
const dataFile = path.join(__dirname, 'data.js');

if (!fs.existsSync(dataFile)) {
  console.error(`File not found: ${dataFile}`);
  process.exit(1);
}

const code = fs.readFileSync(dataFile, 'utf8');

// Regex to extract the GV_PRIVATE_GAMES object
const regex = /window\.GV_PRIVATE_GAMES\s*=\s*\{\s*salt:\s*"([^"]+)",\s*iv:\s*"([^"]+)",\s*payload:\s*"([^"]+)"\s*\};/;
const match = code.match(regex);

if (!match) {
  console.error('Could not find window.GV_PRIVATE_GAMES in data.js');
  process.exit(1);
}

const salt = match[1];
const iv = match[2];
const payload = match[3];

const payloadBuf = Buffer.from(payload, 'base64');
const encryptedBuf = payloadBuf.subarray(0, payloadBuf.length - 16);
const authTag = payloadBuf.subarray(payloadBuf.length - 16);

crypto.pbkdf2(password, Buffer.from(salt, 'base64'), 100000, 32, 'sha256', (err, key) => {
  if (err) {
    console.error('PBKDF2 Error:', err);
    process.exit(1);
  }

  try {
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64'));
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encryptedBuf), decipher.final()]);
    const jsonString = decrypted.toString('utf8');
    const vaultData = JSON.parse(jsonString);

    let games = [];
    let streams = [];
    if (Array.isArray(vaultData)) {
      games = vaultData;
    } else if (vaultData && typeof vaultData === 'object') {
      games = vaultData.games || [];
      streams = vaultData.streams || [];
    }

    console.log(`Successfully decrypted vault! Found ${games.length} game(s) & ${streams.length} stream(s).`);

    function getImages(dir) {
      const full = path.join(__dirname, dir);
      if (!fs.existsSync(full)) return [];
      return fs.readdirSync(full)
        .filter(f => /\.(png|jpe?g|webp|gif)$/i.test(f))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
        .map(f => path.join(dir, f).replace(/\\/g, '/').replace(/^.*?src\//, 'src/'));
    }

    const secretDefinitions = [
      {
        slug: "desert-stalker",
        title: "Desert Stalker",
        version: "v0.21.4",
        platforms: ["PC", "Android", "Mac"],
        genres: ["Visual Novel", "Post-Apocalyptic", "Survival", "Sci-Fi"],
        releaseYear: 2024,
        status: "playing",
        rating: 9.2,
        hoursPlayed: 24,
        startedAt: "2024-01-01",
        finishedAt: null,
        accentColor: "#c5885c",
        awards: ["Top Post-Apocalyptic VN", "Expansive Lore"],
        coverImage: "src/renpy/desert_stalker/cover.jpg",
        bannerImage: "src/renpy/desert_stalker/banner.png",
        tagline: "Survive the unforgiving dunes. Uncover the world that was.",
        review: "A sprawling post-apocalyptic visual novel with breathtaking art, complex faction diplomacy, and deep lore.",
        memories: ["Surviving the initial sandstorm.", "Entering the underground settlement."],
        downloadUrl: "https://cdn.pixeldrain.eu.cc/x9mga7yu",
        media: {
          video: "src/renpy/desert_stalker/stream/stream.m3u8",
          images: getImages('src/renpy/desert_stalker/images'),
          wallpapers: getImages('src/renpy/desert_stalker/Wallpapers')
        },
        saves: [
          {
            id: "ds-save-01",
            label: "Latest Save (v0.21.4)",
            file: "Desert Stalker - v0.21.4.rar",
            path: "src/renpy/desert_stalker/saves/Desert Stalker - v0.21.4.rar",
            sizeKB: 23208,
            platform: "PC",
            uploadedAt: "2024-01-01",
            notes: "Desert Stalker v0.21.4 complete save progress.",
            installGuide: "Extract into the game/saves directory.",
            versions: [{ v: "v0.21.4", date: "2024-01-01", note: "v0.21.4 progress" }]
          }
        ]
      },
      {
        slug: "desirium",
        title: "Desirium",
        version: "v0.13",
        platforms: ["PC", "Android", "Mac"],
        genres: ["Visual Novel", "Mystery", "Psychological", "Romance"],
        releaseYear: 2024,
        status: "playing",
        rating: 9.1,
        hoursPlayed: 16,
        startedAt: "2024-02-15",
        finishedAt: null,
        accentColor: "#e056fd",
        awards: ["Atmospheric Visuals", "Compelling Mystery"],
        coverImage: "src/renpy/desirium/cover.png",
        bannerImage: "src/renpy/desirium/banner.webp",
        tagline: "Desires awaken beneath the surface of everyday life.",
        review: "A dark, stylish psychological visual novel filled with intrigue, tension, and striking renders.",
        memories: ["The first encounter in the shadows."],
        downloadUrl: "https://cdn.pixeldrain.eu.cc/UAdgXedu",
        media: {
          video: "src/renpy/desirium/stream/stream.m3u8",
          images: getImages('src/renpy/desirium/images'),
          wallpapers: []
        },
        saves: [
          {
            id: "desirium-save-01",
            label: "Latest Save (v0.13)",
            file: "Desirium-v0.13.rar",
            path: "src/renpy/desirium/saves/Desirium-v0.13.rar",
            sizeKB: 10180,
            platform: "PC",
            uploadedAt: "2024-02-15",
            notes: "Desirium v0.13 progress.",
            installGuide: "Extract into the game/saves directory.",
            versions: [{ v: "v0.13", date: "2024-02-15", note: "v0.13 release" }]
          }
        ]
      },
      {
        slug: "eternum",
        title: "Eternum",
        version: "v0.9.5",
        platforms: ["PC", "Android", "Mac", "Linux"],
        genres: ["Visual Novel", "Mystery", "Sci-Fi", "Romance"],
        releaseYear: 2022,
        status: "playing",
        rating: 9.8,
        hoursPlayed: 50,
        startedAt: "2023-01-10",
        finishedAt: null,
        accentColor: "#9c27b0",
        awards: ["Best Story", "Player Choice", "Visual Masterpiece"],
        coverImage: "src/renpy/eternum/eternum.png",
        bannerImage: "src/renpy/eternum/banner.png",
        tagline: "Welcome to Eternum. Where reality is whatever you dare dream.",
        review: "A true masterpiece of visual storytelling. Packed with humor, heart, stunning renders, and an unforgettable ensemble cast.",
        memories: ["The first dive into the grid.", "The masquerade party.", "The confrontation at the tower."],
        downloadUrl: "https://cdn.pixeldrain.eu.cc/AeZ2iYCG",
        media: {
          video: "src/renpy/eternum/stream/stream.m3u8",
          images: getImages('src/renpy/eternum/images'),
          wallpapers: getImages('src/renpy/eternum/wallpapers')
        },
        saves: [
          {
            id: "eternum-save-01",
            label: "Latest Save (v0.9.5)",
            file: "Eternum-v9.5.rar",
            path: "src/renpy/eternum/saves/Eternum-v9.5.rar",
            sizeKB: 7706,
            platform: "PC",
            uploadedAt: "2024-01-01",
            notes: "Eternum v0.9.5 save progress.",
            installGuide: "Extract into the game/saves directory.",
            versions: [{ v: "v0.9.5", date: "2024-01-01", note: "v0.9.5 release" }]
          }
        ]
      },
      {
        slug: "getting-intimate",
        title: "Getting Intimate",
        version: "Ch.3 P.B rev2",
        platforms: ["PC", "Android", "Mac"],
        genres: ["Visual Novel", "Romance", "Slice of Life"],
        releaseYear: 2024,
        status: "playing",
        rating: 8.6,
        hoursPlayed: 12,
        startedAt: "2024-03-01",
        finishedAt: null,
        accentColor: "#e84393",
        awards: ["Intimate Character Arcs"],
        coverImage: "src/renpy/getting_intimate/cover.jpeg",
        bannerImage: "src/renpy/getting_intimate/banner.jpg",
        tagline: "A delicate story about closeness, vulnerability, and trust.",
        review: "A beautifully illustrated romantic visual novel focusing on realistic relationship dynamics and authentic personal growth.",
        memories: ["The quiet evening conversation on the balcony."],
        downloadUrl: "https://cdn.pixeldrain.eu.cc/oMvbvTWC",
        media: {
          images: getImages('src/renpy/getting_intimate/images'),
          wallpapers: []
        },
        saves: [
          {
            id: "gi-save-01",
            label: "Latest Save (Ch.3 P.B rev2)",
            file: "Getting Intimate - Ch.3 P.B rev2.rar",
            path: "src/renpy/getting_intimate/saves/Getting Intimate - Ch.3 P.B rev2.rar",
            sizeKB: 1542,
            platform: "PC",
            uploadedAt: "2024-03-01",
            notes: "Current progress Chapter 3 Part B rev2.",
            installGuide: "Extract into the game/saves directory.",
            versions: [{ v: "Ch.3 P.B rev2", date: "2024-03-01", note: "Ch.3 P.B rev2" }]
          }
        ]
      },
      {
        slug: "inanna-revenge",
        title: "Inanna's Revenge",
        version: "v0.4.4",
        platforms: ["PC", "Android", "Mac"],
        genres: ["Visual Novel", "Action", "Supernatural", "Romance"],
        releaseYear: 2024,
        status: "playing",
        rating: 9.0,
        hoursPlayed: 15,
        startedAt: "2024-04-10",
        finishedAt: null,
        accentColor: "#eb4d4b",
        awards: ["Stunning Combat Art", "High-Octane Pace"],
        coverImage: "src/renpy/inanna_revenge/cover.png",
        bannerImage: "src/renpy/inanna_revenge/banner.jpg",
        tagline: "A vengeance bound by ancient power and unyielding resolve.",
        review: "High-octane action meets supernatural narrative with vibrant render work, sharp choreography, and thrilling stakes.",
        memories: ["The awakening of the ancient guardian."],
        downloadUrl: "https://cdn.pixeldrain.eu.cc/q32iDWEF",
        media: {
          images: getImages('src/renpy/inanna_revenge/images'),
          wallpapers: []
        },
        saves: [
          {
            id: "ir-save-01",
            label: "Latest Save (v0.4.4)",
            file: "Inanna Revenge - v0.4.4.rar",
            path: "src/renpy/inanna_revenge/saves/Inanna Revenge - v0.4.4.rar",
            sizeKB: 10164,
            platform: "PC",
            uploadedAt: "2024-04-10",
            notes: "Inanna Revenge v0.4.4 progress.",
            installGuide: "Extract into the game/saves directory.",
            versions: [{ v: "v0.4.4", date: "2024-04-10", note: "v0.4.4 release" }]
          }
        ]
      },
      {
        slug: "summers-gone",
        title: "Summer's Gone",
        version: "S02 Ch.1-3 Final",
        platforms: ["PC", "Android", "Mac", "Linux"],
        genres: ["Visual Novel", "Drama", "Romance", "Slice of Life", "Mystery"],
        releaseYear: 2021,
        status: "completed",
        rating: 9.6,
        hoursPlayed: 38,
        startedAt: "2021-06-20",
        finishedAt: "2023-08-15",
        accentColor: "#e67e22",
        awards: ["Best Drama", "Top Visuals", "Masterpiece Narrative"],
        coverImage: "src/renpy/summers_gone/cover.png",
        bannerImage: "src/renpy/summers_gone/banner.jpg",
        tagline: "A poignant coming-of-age story shaped by love, grief, and moving forward.",
        review: "One of the most emotionally gripping and beautifully written visual novels in the Ren'Py scene. The character development, realistic dialogues, and gorgeous renders make it unforgettable.",
        memories: ["The lake conversation.", "Moving past grief.", "Finding resolution."],
        downloadUrl: "https://vik1ngfile.site/f/WZuhqqRIH5",
        shareUrl: "https://vik1ngfile.site/f/WZuhqqRIH5",
        downloads: [
          { label: "Season 2", url: "https://vik1ngfile.site/f/WZuhqqRIH5" },
          { label: "Season 1", url: "https://cdn.pixeldrain.eu.cc/WoXe1hNE" }
        ],
        media: {
          video: "https://video.fastly.steamstatic.com/store_trailers/2240150/692859/ebf9232ebb7d9e0b5204df7a079a6abd542e9076/1750809601/dash_av1.mpd?t=1714184235",
          images: getImages('src/renpy/summers_gone/images'),
          wallpapers: getImages('src/renpy/summers_gone/DLC')
        },
        saves: [
          {
            id: "sg-save-01",
            label: "Season 2 — Chapters 1-3 Final",
            file: "SummersGone - S02 - Chapter 1 - 3 Final.rar",
            path: "src/renpy/summers_gone/saves/SummersGone - S02 - Chapter 1 - 3 Final.rar",
            sizeKB: 8217,
            platform: "PC",
            uploadedAt: "2023-08-15",
            notes: "Season 2 Chapters 1-3 Final progress.",
            installGuide: "Extract into the game/saves directory.",
            versions: [{ v: "S02 Ch.1-3", date: "2023-08-15", note: "Final" }]
          },
          {
            id: "sg-save-02",
            label: "Steam Season 1",
            file: "SummersGone_Steam - S01.rar",
            path: "src/renpy/summers_gone/saves/SummersGone_Steam - S01.rar",
            sizeKB: 1757,
            platform: "PC",
            uploadedAt: "2022-04-10",
            notes: "Season 1 save progress.",
            installGuide: "Extract into the game/saves directory.",
            versions: [{ v: "S01", date: "2022-04-10", note: "Steam S01" }]
          }
        ]
      },
      {
        slug: "the-seven-realms",
        title: "The Seven Realms",
        version: "R4",
        platforms: ["PC", "Android", "Mac"],
        genres: ["Visual Novel", "Fantasy", "Adventure", "Romance"],
        releaseYear: 2023,
        status: "playing",
        rating: 9.5,
        hoursPlayed: 40,
        startedAt: "2023-11-01",
        finishedAt: null,
        accentColor: "#f0932b",
        awards: ["Expansive Worldbuilding", "Top Fantasy VN"],
        coverImage: "src/renpy/the_seven_realms/cover.png",
        bannerImage: "src/renpy/the_seven_realms/banner.png",
        tagline: "Cross realms, master the arcane, claim your destiny.",
        review: "An epic fantasy visual novel with rich lore, deep magic systems, beautiful character designs, and cinematic moments.",
        memories: ["Stepping across the realm threshold.", "The grand tournament."],
        downloadUrl: "https://cdn.pixeldrain.eu.cc/2NxYKv1i",
        media: {
          video: "src/renpy/the_seven_realms/stream/stream.m3u8",
          images: getImages('src/renpy/the_seven_realms/images'),
          wallpapers: getImages('src/renpy/the_seven_realms/wallpapers')
        },
        saves: [
          {
            id: "tsr-save-01",
            label: "Realm 4 (R4)",
            file: "The Seven Realm R4.rar",
            path: "src/renpy/the_seven_realms/saves/The Seven Realm R4.rar",
            sizeKB: 8005,
            platform: "PC",
            uploadedAt: "2024-01-01",
            notes: "Realm 4 latest progress.",
            installGuide: "Extract into the game/saves directory.",
            versions: [{ v: "R4", date: "2024-01-01", note: "Realm 4" }]
          },
          {
            id: "tsr-save-02",
            label: "Realm 1 + Realm 2",
            file: "The Seven Realm R1+R2.rar",
            path: "src/renpy/the_seven_realms/saves/The Seven Realm R1+R2.rar",
            sizeKB: 9608,
            platform: "PC",
            uploadedAt: "2023-11-01",
            notes: "R1+R2 progress.",
            installGuide: "Extract into the game/saves directory.",
            versions: [{ v: "R1+R2", date: "2023-11-01", note: "Realm 1+2" }]
          }
        ]
      },
      {
        slug: "where-it-all-began",
        title: "Where It All Began",
        version: "S1 Ch.4 Fix 1",
        platforms: ["PC", "Android", "Mac", "Linux"],
        genres: ["Visual Novel", "Romance", "Mystery", "Slice of Life", "Drama"],
        releaseYear: 2024,
        status: "completed",
        rating: 9.5,
        hoursPlayed: 32,
        startedAt: "2024-05-01",
        finishedAt: "2024-07-20",
        accentColor: "#3498db",
        awards: ["Best Atmosphere", "Player Choice"],
        coverImage: "src/renpy/where_it_all_began/cover.png",
        bannerImage: "src/renpy/where_it_all_began/banner.jpg",
        tagline: "A return to roots, uncovering forgotten secrets and reconnecting with past bonds.",
        review: "A beautifully animated and written story with deep character arcs, engaging mystery, and top-tier visuals. Every choice feels meaningful.",
        memories: ["Returning home.", "Uncovering the truth."],
        downloadUrl: "https://vik1ngfile.site/f/6oMuQp8IPL",
        shareUrl: "https://vik1ngfile.site/f/6oMuQp8IPL",
        media: {
          video: "https://video.fastly.steamstatic.com/store_trailers/2965230/1400616236/b6fc8976b402a30fac12ba49426d82d3407dee43/1750953756/dash_av1.mpd?t=1749074517",
          images: getImages('src/renpy/where_it_all_began/images'),
          wallpapers: []
        },
        saves: [
          {
            id: "wiab-save-01",
            label: "Season 1 Chapter 4 Fix 1",
            file: "WiAB - S1 Ch.4 Fix 1 Steam.rar",
            path: "src/renpy/where_it_all_began/saves/WiAB - S1 Ch.4 Fix 1 Steam.rar",
            sizeKB: 2014,
            platform: "PC",
            uploadedAt: "2024-07-20",
            notes: "Season 1 Chapter 4 Fix 1 progress.",
            installGuide: "Extract into the game/saves directory.",
            versions: [{ v: "S1 Ch.4 Fix 1", date: "2024-07-20", note: "Steam fix" }]
          }
        ]
      }
    ];

    secretDefinitions.forEach(newGame => {
      const idx = games.findIndex(g => g.slug === newGame.slug);
      if (idx !== -1) {
        games[idx] = newGame;
      } else {
        games.push(newGame);
      }
    });

    const newData = JSON.stringify({
      games: games,
      streams: []
    });

    // Re-encrypt
    const newSalt = crypto.randomBytes(16);
    const newIv = crypto.randomBytes(12);

    crypto.pbkdf2(password, newSalt, 100000, 32, 'sha256', (err2, newKey) => {
      if (err2) throw err2;

      const cipher = crypto.createCipheriv('aes-256-gcm', newKey, newIv);
      const newEncryptedBuf = Buffer.concat([cipher.update(newData, 'utf8'), cipher.final()]);
      const newAuthTag = cipher.getAuthTag();
      const newPayloadBuf = Buffer.concat([newEncryptedBuf, newAuthTag]);
      const newPayload = newPayloadBuf.toString('base64');

      const replacement = `window.GV_PRIVATE_GAMES = {\n  salt: "${newSalt.toString('base64')}",\n  iv: "${newIv.toString('base64')}",\n  payload: "${newPayload}"\n};`;

      const updatedCode = code.replace(regex, replacement);
      fs.writeFileSync(dataFile, updatedCode, 'utf8');

      console.log('Successfully re-encrypted and updated data.js with all 8 secret games!');
    });

  } catch (e) {
    console.error('Failed to decrypt vault. Wrong password?', e.message);
    process.exit(1);
  }
});
