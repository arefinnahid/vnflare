/* VN Flare — content-as-code data layer
   Each game mirrors the spec's data model (section 6). */

window.GV_GAMES = [
  {
    slug: "red-dead-redemption-2",
    version: "Build 1491.50 + UE Unlocker + Bonus Content",
    title: "Red Dead Redemption 2: Ultimate Edition",
    platforms: ["PC", "PS4"],
    genres: ["Action", "Shooter", "Open world", "3D"],
    releaseYear: 2018,
    status: "completed",
    rating: 9.8,
    hoursPlayed: 215,
    startedAt: "2018-10-26",
    finishedAt: "2019-02-14",
    accentColor: "#c9302c",
    awards: ["Game of My Year 2018"],
    coverImage: "/api/src/steam/red_dead_redemption_2.jpg",
    bannerImage: "https://video.fastly.steamstatic.com/store_trailers/1174180/254763/b5d4c79496d88d3e08c5968d7bd18b20db5efaa1/1750634245/dash_av1.mpd?t=1574881363",
    tagline: "One last score. One last ride.",
    magnet: "magnet:?xt=urn:btih:18A89755E51616C9E8E904FF360E364DEB4B0922&dn=Red+Dead+Redemption+2%3A+Ultimate+Edition+%28Build+1491.50+%2B+UE+Unlocker%2C+MULTi13%29+%5BFitGirl+Repack%5D&tr=udp%3A%2F%2Fopentor.net%3A6969&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=http%3A%2F%2Ftracker.gbitt.info%3A80%2Fannounce&tr=http%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fexodus.desync.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.theoks.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.tamersunion.org%3A443%2Fannounce&tr=http%3A%2F%2Fopen.acgnxtracker.com%3A80%2Fannounce&tr=http%3A%2F%2Fopen.acgtracker.com%3A1096%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/red-dead-redemption-2.torrent",
    installSize: "68.8 GB (Original: 119.4 GB)",
    companies: "Rockstar North, Rockstar San Diego",
    languages: "RUS/ENG/MULTI13",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i5-2500K / AMD FX-6300", gpu: "Nvidia GTX 770 2GB / AMD R9 280", ram: "8 GB", storage: "150 GB" },
      recommended: { os: "Windows 10 64-bit", cpu: "Intel Core i7-4770K / AMD Ryzen 5 1500X", gpu: "Nvidia GTX 1060 6GB / AMD RX 480 4GB", ram: "12 GB", storage: "150 GB SSD" }
    },
    review: `Arthur Morgan's story is the single greatest narrative in gaming. Not because it's clever — because it's honest. A man realising too late that he spent his life wrong.\n\n> \"I gave you all I had.\" — and I believed every word.\n\nI've never cried at a game the way I cried riding back to camp with the music swelling. 215 hours, and I'd do it again.`,
    memories: [
      "Riding into Valentine for the first time as the sun set over the mountains.",
      "Arthur's last ride. That's it. That's the memory.",
      "Fishing with Jack and feeling something I can't explain."
    ],
    saves: [
      { id: "rdr2-save-001", label: "Chapter 6 — final missions", file: "SRDR3_ch6.bin", sizeKB: 52400, platform: "PC", uploadedAt: "2019-02-10", notes: "Pre-ending. Handle with emotion.", installGuide: "Copy to Documents/Rockstar Games/Red Dead Redemption 2/Profiles/", versions: [{ v: "v2", date: "2019-02-10", note: "Last camp" }, { v: "v1", date: "2019-01-15", note: "Chapter 4" }] }
    ],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/1174180/254764/7a9619def1d2b41fbb7aeab0ebd6a2b4ada81f0d/1750634248/dash_av1.mpd?t=1574881352",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/ss_66b553f4c209476d3e4ce25fa4714002cc914c4f.1920x1080.jpg?t=1759502961",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/ss_bac60bacbf5da8945103648c08d27d5e202444ca.1920x1080.jpg?t=1759502961",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/ss_668dafe477743f8b50b818d5bbfcec669e9ba93e.1920x1080.jpg?t=1759502961",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/ss_4ce07ae360b166f0f650e9a895a3b4b7bf15e34f.1920x1080.jpg?t=1759502961",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/ss_d1a8f5a69155c3186c65d1da90491fcfd43663d9.1920x1080.jpg?t=1759502961"
      ]
    }
  },
  {
    slug: "gta-v",
    version: "v1.0.3725.0/1.72 + Bonus Content",
    title: "Grand Theft Auto V / GTA 5 (Legacy)",
    platforms: ["PC", "PS5"],
    genres: ["Action", "Shooter", "Driving", "Open world", "First-person", "Third-person", "3D"],
    releaseYear: 2013,
    status: "completed",
    rating: 9.4,
    hoursPlayed: 340,
    startedAt: "2013-09-17",
    finishedAt: "2014-01-20",
    accentColor: "#96d35f",
    awards: ["Most Replayed"],
    coverImage: "/api/src/steam/gta_v.jpg",
    bannerImage: "https://media-rockstargames-com.akamaized.net/tina-uploads/tina-modules/gta-v/24ba6644deb404944cdbe64705285bbad80154a4.jpg",
    tagline: "Three protagonists. One city. Infinite chaos.",
    magnet: "magnet:?xt=urn:btih:8D003359419C09B9E7202044D7F8738A9CE496E1&dn=Grand+Theft+Auto+V+%28v1.0.3725.0%2F1.72+%2B+Bonus+Content%2C+MULTi13%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+51.2+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.qu.ax%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.fnix.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fevan.im%3A6969%2Fannounce&tr=udp%3A%2F%2Fmartin-gebhardt.eu%3A25%2Fannounce&tr=https%3A%2F%2Fshahidrazi.online%3A443%2Fannounce&tr=http%3A%2F%2Fwegkxfcivgx.ydns.eu%3A80%2Fannounce&tr=http%3A%2F%2Flucke.fenesisu.moe%3A6969%2Fannounce&tr=udp%3A%2F%2Fextracker.dahrkael.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.alaskantf.com%3A443%2Fannounce&tr=https%3A%2F%2Ftracker.qingwa.pro%3A443%2Fannounce&tr=udp%3A%2F%2Ftracker.playground.ru%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/Grand Theft Auto V Legacy.torrent",
    installSize: "from 51.2 GB [Selective Download] (Original: 122.2 GB)",
    companies: "Rockstar North / Rockstar Games",
    languages: "RUS/ENG/MULTI13",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i5-3470 / AMD X8 FX-8350", gpu: "Nvidia GTX 660 2GB / AMD HD 7870 2GB", ram: "8 GB", storage: "72 GB" },
      recommended: { os: "Windows 10 64-bit", cpu: "Intel Core i7-4790 / AMD Ryzen 5 1600", gpu: "Nvidia GTX 1060 6GB / AMD RX 5500 XT 8GB", ram: "16 GB", storage: "72 GB SSD" }
    },
    review: `Los Santos is the greatest open world ever built. It's been a decade and I still find new things. The heist missions are peak Rockstar — planning, execution, getaway.\n\nOnline consumed 200+ hours of my life. No regrets.`,
    memories: [
      "The first heist — Jewel Store Job — planning it perfectly.",
      "Trevor's introduction. Absolute cinema.",
      "Driving down Vinewood Boulevard at sunset with the radio on."
    ],
    saves: [
      { id: "gta-save-001", label: "100% completion", file: "SGTA50000", sizeKB: 3200, platform: "PC", uploadedAt: "2014-01-20", notes: "Full completion. All gold medals.", installGuide: "Copy to Documents/Rockstar Games/GTA V/Profiles/", versions: [{ v: "v1", date: "2014-01-20", note: "100% done" }] }
    ],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/3240220/478153532/b74a7322cbaece3aac7ef4f5a07d498d92d1633b/1765478654/dash_av1.mpd?t=1765479639",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/d61184a98c1cf2db2b08b2999c04b0519e3615bb/ss_d61184a98c1cf2db2b08b2999c04b0519e3615bb.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/8340fd391012e12be7e4c02e65801a2648a6b60e/ss_8340fd391012e12be7e4c02e65801a2648a6b60e.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/f2e70b5823510daa062293ff0b03821e1dee2d37/ss_f2e70b5823510daa062293ff0b03821e1dee2d37.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/6959cc5d64cce82cb68a27457cfa46fb4d50f897/ss_6959cc5d64cce82cb68a27457cfa46fb4d50f897.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/0231bf16835cd4f6d83523d76aa8d91cb2dfef9b/ss_0231bf16835cd4f6d83523d76aa8d91cb2dfef9b.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/60690d0fdbd022ab1527ba6d080d42c1812a0f39/ss_60690d0fdbd022ab1527ba6d080d42c1812a0f39.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/cf15774bb38c9b74f9e98c985228510c97df80b6/ss_cf15774bb38c9b74f9e98c985228510c97df80b6.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/808b550269f898e227dae2c64b5e026f90da85f9/ss_808b550269f898e227dae2c64b5e026f90da85f9.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/85ff4a9fad2064c201c00c27d8d28c28fa03c481/ss_85ff4a9fad2064c201c00c27d8d28c28fa03c481.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/7f432690bd6365e871a2463a5db9cc4e7ebe1151/ss_7f432690bd6365e871a2463a5db9cc4e7ebe1151.1920x1080.jpg?t=1781187782"
      ]
    }
  },
  {
    slug: "valorant", version: "v9.0", title: "Valorant", platforms: ["PC"],
    genres: ["Tactical Shooter", "FPS"], releaseYear: 2020, status: "playing",
    rating: 8.7, hoursPlayed: 890, startedAt: "2020-06-02", finishedAt: null,
    accentColor: "#ff4655", awards: [],
    coverImage: "/api/src/steam/valorant.jpg",
    bannerImage: "https://cmsassets.rgpub.io/sanity/files/dsfx7636/news_live/74d9d9fd8664d1c431b4b82d007f968eacb3e8b4.mp4?accountingTag=VAL",
    tagline: "Aim is temporary. Game sense is forever.",
    downloadUrl: "https://playvalorant.com/en-us/download/",
    installSize: "35 GB",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i3-4150", gpu: "Nvidia GTX 1050 Ti", ram: "4 GB", storage: "35 GB" },
      recommended: { os: "Windows 10 64-bit", cpu: "Intel Core i5-9400F", gpu: "Nvidia GTX 1070 8GB", ram: "8 GB", storage: "35 GB SSD" }
    },
    review: `890 hours and climbing. Jett main turned Omen main turned whatever-the-team-needs main. The gunplay is pristine — every kill feels earned.\n\nRanked is a lifestyle. Currently Immortal and trying not to think about Radiant.`,
    memories: [
      "First ace in competitive — hands shaking for ten minutes afterward.",
      "Learning smoke lineups at 2am like it's exam prep.",
      "The clutch 1v4 that nobody in my party believes actually happened."
    ],
    saves: []
  },
  {
    slug: "counter-strike-2", version: "v2.0", title: "Counter-Strike 2", platforms: ["PC"],
    genres: ["Tactical Shooter", "FPS"], releaseYear: 2023, status: "playing",
    rating: 8.5, hoursPlayed: 1240, startedAt: "2015-03-10", finishedAt: null,
    accentColor: "#de9b35", awards: ["Most Hours, Personal Awards"],
    coverImage: "/api/src/steam/counter_strike_2.png",
    bannerImage: "https://video.fastly.steamstatic.com/store_trailers/730/607847/d73c6346bc3bf5dbc6d66a8f721bab640fa3d37c/1748810721/dash_av1.mpd?t=1696005491",
    tagline: "The game that never dies. 1240 hours deep.",
    downloadUrl: "https://www.counter-strike.net/cs2",
    installSize: "32 GB",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i5-7500 / AMD Ryzen 5 1600", gpu: "Nvidia GTX 1050 Ti / AMD RX 480", ram: "8 GB", storage: "85 GB" },
      recommended: { os: "Windows 11 64-bit", cpu: "Intel Core i7-9700K / AMD Ryzen 7 2700X", gpu: "Nvidia RTX 2070 / AMD RX 6700 XT", ram: "16 GB", storage: "85 GB SSD" }
    },
    review: `From CS:GO to CS2 — the muscle memory carried over, the smoke physics didn't. Relearning everything in Source 2 was humbling.\n\nDust II is home. I know every pixel.`,
    memories: [
      "First global elite rank at 3am. Screamed so loud the neighbours knocked.",
      "The AWP ace on Inferno that got clipped and shared everywhere.",
      "Teaching my younger brother crosshair placement and watching him improve."
    ],
    saves: [],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/730/612468/aa5a28c78f12232e6b6839034550c28b162fad3e/1748810724/dash_av1.mpd?t=1696005467",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/9c8b8fd6ebb2c84a1c38541369e6c05db7f1fbe0/ss_9c8b8fd6ebb2c84a1c38541369e6c05db7f1fbe0.1920x1080.jpg?t=1791824795",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/4ef95eed5fcd98c576bf13e024bc6c845b622132/ss_4ef95eed5fcd98c576bf13e024bc6c845b622132.1920x1080.jpg?t=1791824795",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/ss_13bb35638c0267759276f511ee97064773b37a51.1920x1080.jpg?t=1791824795",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/ss_0f8cf82d019c614760fd20801f2bb4001da7ea77.1920x1080.jpg?t=1791824795",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/ss_ef82850f036dac5772cb07dbc2d1116ea13eb163.1920x1080.jpg?t=1791824795",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/ss_76f6730dbb911650ba1f41c8e5b4bac638b5beea.1920x1080.jpg?t=1791824795",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/ss_808cdd373d78c3cf3a78e7026ebb1a15895e0670.1920x1080.jpg?t=1791824795",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/ss_ef98db5d5a4d877531a5567df082b0fb62d75c80.1920x1080.jpg?t=1791824795",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/ss_2254a50f27951fb9028bc00b93a7f2ed7aac1e13.1920x1080.jpg?t=1791824795",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/ss_54b9c26b028c84d5f8a5316f31ae6203953ed84d.1920x1080.jpg?t=1791824795"
      ]
    }
  },
  {
    slug: "cyberpunk-2077",
    version: "v2.3 + All DLCs + Bonus Content + REDmod",
    title: "Cyberpunk 2077: Ultimate Edition",
    platforms: ["PC"],
    genres: ["Action", "RPG", "First-person", "Third-person", "3D", "Cyberpunk"],
    releaseYear: 2020,
    status: "completed",
    rating: 9.0,
    hoursPlayed: 127,
    startedAt: "2023-09-20",
    finishedAt: "2023-11-15",
    accentColor: "#fcee0a",
    awards: [],
    coverImage: "/api/src/steam/cyberpunk.jpeg",
    bannerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_9beef14102f164fa1163536d0fb3a51d0a2e4a3f.1920x1080.jpg?t=1784714077",
    tagline: "Night City. Second time around. Worth it.",
    magnet: "magnet:?xt=urn:btih:C9D3921BF7017490C74D546C3D0FD6F1E0694422&dn=Cyberpunk+2077%3A+Ultimate+Edition+%28v2.3+%2B+All+DLCs+%2B+Bonus+Content+%2B+REDmod%2C+MULTi19%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+55.7+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.theoks.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Fopen.stealth.si%3A80%2Fannounce&tr=https%3A%2F%2Ftracker.tamersunion.org%3A443%2Fannounce&tr=udp%3A%2F%2Fexplodie.org%3A6969%2Fannounce&tr=http%3A%2F%2Ftracker.bt4g.com%3A2095%2Fannounce&tr=udp%3A%2F%2Fbt2.archive.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fbt1.archive.org%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.filemail.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker1.bt.moack.co.kr%3A80%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/cyberpunk-2077.torrent",
    installSize: "from 55.7 GB [Selective Download] (Original: 152.8 GB)",
    companies: "CD Projekt RED, QLOC",
    languages: "RUS/ENG/MULTI19",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i7-6700K / AMD Ryzen 5 1600", gpu: "Nvidia GTX 1060 6GB / AMD RX 580 8GB", ram: "12 GB", storage: "70 GB SSD" },
      recommended: { os: "Windows 11 64-bit", cpu: "Intel Core i7-12700 / AMD Ryzen 7 7700", gpu: "Nvidia RTX 3080 10GB / AMD RX 6800 XT", ram: "16 GB", storage: "70 GB SSD" }
    },
    review: `Came back for 2.0 + Phantom Liberty and it's a different game. Night City finally feels alive.\n\nThe Phantom Liberty storyline with Songbird is genuinely one of the best spy thrillers in gaming. V's story deserved this version of the game.`,
    memories: [
      "Jackie. Just... Jackie.",
      "The Phantom Liberty ending — both paths are devastating.",
      "Driving through Japantown at night with the ray tracing on."
    ],
    saves: [
      { id: "cp-save-001", label: "Post-Phantom Liberty", file: "ManualSave-PL.dat", sizeKB: 12940, platform: "PC", uploadedAt: "2023-11-15", notes: "Both endings experienced. Songbird path saved.", installGuide: "Copy to Saved Games/CD Projekt Red/Cyberpunk 2077/", versions: [{ v: "v1", date: "2023-11-15", note: "Complete" }] }
    ],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/1091500/798578/0d0c54b81225b2b7760d1a99b6c5950cb85a1767/1750617872/dash_av1.mpd?t=1734434783",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_2f649b68d579bf87011487d29bc4ccbfdd97d34f.1920x1080.jpg?t=1784714077",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_af2804aa4bf35d4251043744412ce3b359a125ef.1920x1080.jpg?t=1784714077",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_7924f64b6e5d586a80418c9896a1c92881a7905b.1920x1080.jpg?t=1784714077",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_4eb068b1cf52c91b57157b84bed18a186ed7714b.1920x1080.jpg?t=1784714077",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_b529b0abc43f55fc23fe8058eddb6e37c9629a6a.1920x1080.jpg?t=1784714077",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_8640d9db74f7cad714f6ecfb0e1aceaa3f887e58.1920x1080.jpg?t=1784714077",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_4bda6f67580d94832ed2d5814e41ebe018ba1d9e.1920x1080.jpg?t=1784714077",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_e5a94665dbfa5a30931cff2f45cdc0ebea9fcebb.1920x1080.jpg?t=1784714077",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_429db1d013a0366417d650d84f1eff02d1a18c2d.1920x1080.jpg?t=1784714077",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_ae4465fa8a44dd330dbeb7992ba196c2f32cabb1.1920x1080.jpg?t=1784714077",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_f79fda81e6f3a37e0978054102102d71840f8b57.1920x1080.jpg?t=1784714077",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_bb1a60b8e5061caef7208369f42c5c9d574c9ac4.1920x1080.jpg?t=1784714077",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/ss_b20689e73e3ac19bcc5fad2c18d0353c769de144.1920x1080.jpg?t=1784714077"
      ]
    }
  },
  {
    slug: "elden-ring",
    version: "v1.12/v1.12.1 + 9 DLCs/Bonuses + Windows 7 Fix",
    title: "ELDEN RING: Shadow of the Erdtree Deluxe Edition",
    platforms: ["PC", "PS5"],
    genres: ["Action", "RPG", "Third-person", "3D"],
    releaseYear: 2022,
    status: "completed",
    rating: 9.5,
    hoursPlayed: 142,
    startedAt: "2022-02-25",
    finishedAt: "2022-04-10",
    accentColor: "#c9a44c",
    awards: ["Game of My Year 2022"],
    coverImage: "/api/src/steam/elden_ring.webp",
    bannerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2778580/ss_e8f6fb2cc557190ae280fac5dd3cb5cd38ea2980.1920x1080.jpg?t=1787586064",
    tagline: "A golden ruin, and a horse that could jump.",
    magnet: "magnet:?xt=urn:btih:4CC8E331E699748269F6AC1B98B802684F5AC97A&dn=ELDEN+RING%3A+Shadow+of+the+Erdtree+Deluxe+Edition+%28v1.12%2Fv1.12.1+%2B+9+DLCs%2FBonuses+%2B+Windows+7+Fix%2C+MULTi14%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+47.4+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=http%3A%2F%2Ftracker.gbitt.info%3A80%2Fannounce&tr=http%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fexodus.desync.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.theoks.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.tamersunion.org%3A443%2Fannounce&tr=http%3A%2F%2Fopen.acgnxtracker.com%3A80%2Fannounce&tr=http%3A%2F%2Fopen.acgtracker.com%3A1096%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/elden-ring.torrent",
    installSize: "from 47.4 GB [Selective Download] (Original: 66.4 GB)",
    companies: "FromSoftware Inc., BANDAI NAMCO Entertainment",
    languages: "RUS/ENG/MULTI14",
    specs: {
      minimum: { os: "Windows 10/11 64-bit", cpu: "Intel Core i5-8600K / AMD Ryzen 5 3600X", gpu: "Nvidia GTX 1070 8GB / AMD RX 5500 XT 8GB", ram: "12 GB", storage: "60 GB SSD" },
      recommended: { os: "Windows 11 64-bit", cpu: "Intel Core i7-8700K / AMD Ryzen 5 3600X", gpu: "Nvidia GTX 1080 8GB / AMD RX 5700 XT 8GB", ram: "16 GB", storage: "60 GB SSD" }
    },
    review: `Elden Ring is the rare game that made me forget I was playing a game. I remember cresting a hill somewhere north of Limgrave at 2am, seeing the Erdtree bleed light across the whole sky, and just... sitting there.\n\nMalenia took me 31 attempts. Waterfowl Dance still lives in my nervous system.`,
    memories: [
      "Killing my first Tree Sentinel out of pure spite at 3am.",
      "Ranni's questline ending — the coldest, most beautiful goodbye.",
      "Co-oping Radahn with a stranger named 'HorseGirl99'."
    ],
    saves: [
      { id: "er-save-001", label: "Pre-Malenia — Lv. 120", file: "ER0000_lv120.sl2", sizeKB: 28400, platform: "PC", uploadedAt: "2022-04-01", notes: "All talismans collected. Backup before Haligtree.", installGuide: "Copy to %APPDATA%/EldenRing/<steam-id>/ and rename to ER0000.sl2", versions: [{ v: "v3", date: "2022-04-01", note: "Post Mohgwyn farm" }, { v: "v2", date: "2022-03-22", note: "Entered Consecrated Snowfield" }, { v: "v1", date: "2022-03-11", note: "Lv. 98 first backup" }] }
    ],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/1245620/468149/7d588828f80907ca97efdcb1e6ef72b4ce2b1d0d/1750650511/dash_av1.mpd?t=1654109241",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/ss_943bf6fe62352757d9070c1d33e50b92fe8539f1.1920x1080.jpg?t=1784684281",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/ss_dcdac9e4b26ac0ee5248bfd2967d764fd00cdb42.1920x1080.jpg?t=1784684281",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/ss_3c41384a24d86dddd58a8f61db77f9dc0bfda8b5.1920x1080.jpg?t=1784684281",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/ss_e0316c76f8197405c1312d072b84331dd735d60b.1920x1080.jpg?t=1784684281",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/ss_ef61b771ee6b269b1f0cb484233e07a0bfb5f81b.1920x1080.jpg?t=1784684281",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/ss_510a02cf3045e841e180f2b77fb87545e0c8b59d.1920x1080.jpg?t=1784684281",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/ss_c494372930ca791bdc6221eca134f2270fb2cb9f.1920x1080.jpg?t=1784684281",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/ss_fa6b881ef7c30522012ab2b2b83001e79baee093.1920x1080.jpg?t=1784684281",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/ss_c2baf8aada6140beee79d701d14043899e91af47.1920x1080.jpg?t=1784684281"
      ]
    }
  },
  {
    slug: "baldurs-gate-3",
    version: "v4.1.1.6758295 (Patch 8, “The Final” Patch) + DLC/Bonus Content + Multiplayer",
    title: "Baldur’s Gate 3: Digital Deluxe Edition",
    platforms: ["PC"],
    genres: ["RPG", "Isometric", "3D", "Party-based", "Real-time", "Turn-based"],
    releaseYear: 2023,
    status: "playing",
    rating: 9.4,
    hoursPlayed: 187,
    startedAt: "2023-08-06",
    finishedAt: null,
    accentColor: "#7c5cff",
    awards: ["Game of My Year 2023"],
    coverImage: "/api/src/steam/baldurs_gate_3.jpg",
    bannerImage: "https://video.fastly.steamstatic.com/store_trailers/1086940/542118/27157a92e289b26416759be7b45bdfcf159dfd49/1750614949/dash_av1.mpd?t=1692294115",
    tagline: "Act 3 is a lifestyle, not a chapter.",
    magnet: "magnet:?xt=urn:btih:2B6969FF5A3703E5BADC64B443D981610946DFEC&dn=Baldur%26%23039%3Bs+Gate+3%3A+Digital+Deluxe+Edition+%28v4.1.1.6758295%2FPatch+8+%2B+DLC%2FBonus+Content+%2B+Multiplayer%2C+MULTi15%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+80.1+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.theoks.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Fopen.stealth.si%3A80%2Fannounce&tr=https%3A%2F%2Ftracker.tamersunion.org%3A443%2Fannounce&tr=udp%3A%2F%2Fexplodie.org%3A6969%2Fannounce&tr=http%3A%2F%2Ftracker.bt4g.com%3A2095%2Fannounce&tr=udp%3A%2F%2Fbt2.archive.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fbt1.archive.org%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.filemail.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker1.bt.moack.co.kr%3A80%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/baldurs-gate-3.torrent",
    installSize: "from 80.1 GB [Selective Download] (Original: 129.4 GB)",
    companies: "Larian Studios",
    languages: "RUS/ENG/MULTI15",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i7-8700K / AMD Ryzen 5 3600", gpu: "Nvidia GTX 1060 6GB / AMD RX 5500 XT 8GB", ram: "8 GB", storage: "150 GB SSD" },
      recommended: { os: "Windows 11 64-bit", cpu: "Intel Core i7-8700K / AMD Ryzen 5 3600", gpu: "Nvidia RTX 2060 Super / AMD RX 5700 XT", ram: "16 GB", storage: "150 GB SSD" }
    },
    review: `187 hours and I am still in Act 3 because I keep restarting to try a different flavour of terrible person.\n\nLarian built a game that says *yes* so often it feels like a bug.`,
    memories: [
      "Shoving the goblin priest off a ledge and skipping an entire questline by accident.",
      "The tadpole dream sequences making me genuinely uncomfortable.",
      "Losing an honour mode run to a single failed death save."
    ],
    saves: [
      { id: "bg3-save-001", label: "Honour mode — Act 3 gate", file: "Durge_Honour_Act3.lsv", sizeKB: 41800, platform: "PC", uploadedAt: "2024-01-08", notes: "Full party, all companions alive.", installGuide: "Copy to %LOCALAPPDATA%/Larian Studios/Baldur's Gate 3/PlayerProfiles/Public/Savegames/Story/", versions: [{ v: "v4", date: "2024-01-08", note: "Rivington arrival" }, { v: "v1", date: "2023-09-14", note: "Grove saved" }] }
    ],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/1086940/637951/59ca25b847b0e471638d1e2474acf71b068d57f0/1750615003/dash_av1.mpd?t=1702007645&selected_id=0",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/ss_c73bc54415178c07fef85f54ee26621728c77504.1920x1080.jpg?t=1777363040",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/ss_73d93bea842b93914d966622104dcb8c0f42972b.1920x1080.jpg?t=1777363040",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/ss_cf936d31061b58e98e0c646aee00e6030c410cda.1920x1080.jpg?t=1777363040",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/ss_b6a6ee6e046426d08ceea7a4506a1b5f44181543.1920x1080.jpg?t=1777363040",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/ss_6b8faba0f6831a406ce015648958da9612d14dbb.1920x1080.jpg?t=1777363040",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/ss_8fc5eba770b4a1639b31666908bdd2bbc1aa2ae4.1920x1080.jpg?t=1777363040",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/ss_31c13d137706fb4d9a4210513274a3ed9c3c7c96.1920x1080.jpg?t=1777363040",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/ss_0efa1a469a37beeb4fd0cb8e16dc99bd36357dc4.1920x1080.jpg?t=1777363040",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/ss_387896248b42a15239a9256844b3e4bff72fbc2a.1920x1080.jpg?t=1777363040",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/ss_44d30da9c3e4622b46f2978e89bda0515856eaf4.1920x1080.jpg?t=1777363040",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/ss_74d11c230ebb44ff9a69b4533a7333551d5bfc6c.1920x1080.jpg?t=1777363040"
      ]
    }
  },
  {
    slug: "call-of-duty-mw3",
    version: "v10.4 (Campaign) / v10.24 (Zombies/Multiplayer with Bots) + 2 Bonus Soundtracks",
    title: "Call of Duty: Modern Warfare III",
    platforms: ["PC", "PS5"],
    genres: ["Action", "Shooter", "First-person", "3D"],
    releaseYear: 2023,
    status: "completed",
    rating: 7.2,
    hoursPlayed: 65,
    startedAt: "2023-11-10",
    finishedAt: "2024-01-05",
    accentColor: "#4a9eff",
    awards: [],
    coverImage: "/api/src/steam/call_of_duty_mw3.jpg",
    bannerImage: "https://www.callofduty.com/content/dam/atvi/callofduty/cod-touchui/store/games/mw3/overview/Store_GamesPDP_Hero_Secondary03.png?imwidth=1080",
    tagline: "The multiplayer still hits different.",
    magnet: "magnet:?xt=urn:btih:8C3776DCFCE4856972404B228768B2038B39A681&dn=Call+of+Duty%3A+Modern+Warfare+III+%28v10.4+Campaign+%2F+v10.24+Zombies%2FMultiplayer+with+Bots+%2B+2+Bonus+Soundtracks%2C+MULTi15%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+38.7+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.theoks.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Fopen.stealth.si%3A80%2Fannounce&tr=https%3A%2F%2Ftracker.tamersunion.org%3A443%2Fannounce&tr=udp%3A%2F%2Fexplodie.org%3A6969%2Fannounce&tr=http%3A%2F%2Ftracker.bt4g.com%3A2095%2Fannounce&tr=udp%3A%2F%2Fbt2.archive.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fbt1.archive.org%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.filemail.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker1.bt.moack.co.kr%3A80%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/call-of-duty-mw3.torrent",
    installSize: "from 38.7 GB [Selective Download] (Original: 174.8 GB)",
    companies: "Toys for Bob, Infinity Ward, High Moon Studios, Activision, Treyarch, Sledgehammer Games, Activision Shanghai, Raven Software",
    languages: "RUS/ENG/MULTI15",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i5-6600K / AMD Ryzen 5 1400", gpu: "Nvidia GTX 1060 / AMD RX 580", ram: "8 GB", storage: "125 GB SSD" },
      recommended: { os: "Windows 11 64-bit", cpu: "Intel Core i7-8700K / AMD Ryzen 5 5600X", gpu: "Nvidia RTX 2070 / AMD RX 6700 XT", ram: "16 GB", storage: "125 GB SSD" }
    },
    review: `Campaign was forgettable. Multiplayer was not. The classic maps returning sent me straight back to 2011.\n\nZombies mode carried this entry.`,
    memories: [
      "First nuke in multiplayer. Peak gaming moment.",
      "The Terminal map returning — muscle memory kicked in instantly.",
      "Late night zombies sessions that went way too long."
    ],
    saves: [],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/3595270/656523119/da35c402738245f8a59efaa090334526e7e33ee7/1753143511/dash_av1.mpd?t=1753804824",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3595270/8694e5cb8262343c867d8f8edb70526b19b49cf8/ss_8694e5cb8262343c867d8f8edb70526b19b49cf8.1920x1080.jpg?t=1778886604",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3595270/757e49ee3ff2b6ebf60e479731d983cec47faa41/ss_757e49ee3ff2b6ebf60e479731d983cec47faa41.1920x1080.jpg?t=1778886604",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3595270/f713211188a2a872d638089b2d959a337639e91a/ss_f713211188a2a872d638089b2d959a337639e91a.1920x1080.jpg?t=1778886604",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3595270/ee37e2686b1a21ede5b74e853d046ba9bd087878/ss_ee37e2686b1a21ede5b74e853d046ba9bd087878.1920x1080.jpg?t=1778886604",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3595270/e23921966033db7075d68e33e233120756357093/ss_e23921966033db7075d68e33e233120756357093.1920x1080.jpg?t=1778886604",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3595270/f778362cc479898f1f54f5e4de4f88130cf2b140/ss_f778362cc479898f1f54f5e4de4f88130cf2b140.1920x1080.jpg?t=1778886604",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3595270/2a5b9db9430ee79aed122a309460e8c121d67765/ss_2a5b9db9430ee79aed122a309460e8c121d67765.1920x1080.jpg?t=1778886604",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3595270/1db97cd94c0f2c80016967904ccc43a72df79f98/ss_1db97cd94c0f2c80016967904ccc43a72df79f98.1920x1080.jpg?t=1778886604",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3595270/2d536bd00da327ced20e890eb900d6ad6053ba42/ss_2d536bd00da327ced20e890eb900d6ad6053ba42.1920x1080.jpg?t=1778886604",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3595270/c76407bd14ff3b516494e59298c66a19b88b9102/ss_c76407bd14ff3b516494e59298c66a19b88b9102.1920x1080.jpg?t=1778886604"
      ]
    }
  },
  {
    slug: "forza-horizon-6",
    version: "v440.853 + 23 DLCs + Multiplayer",
    title: "Forza Horizon 6",
    platforms: ["PC", "Xbox"],
    genres: ["Arcade", "Racing", "Open world", "First-person", "Third-person", "3D", "Cars"],
    releaseYear: 2025,
    status: "playing",
    rating: 8.8,
    hoursPlayed: 48,
    startedAt: "2025-05-15",
    finishedAt: null,
    accentColor: "#ff9f43",
    awards: [],
    coverImage: "/api/src/steam/forza_horizon_6.jpg",
    bannerImage: "https://video.fastly.steamstatic.com/store_trailers/2483190/1133501958/842a46e433376224f42832ce35c55f1f85bbe440/1778255437/dash_av1.mpd?t=1778259303",
    tagline: "Every road is the scenic route.",
    magnet: "magnet:?xt=urn:btih:A4E95E8C10CC6104C06662B0A2A3109AD3A4A995&dn=Forza+Horizon+6+%28v354.221+%2B+10+DLCs+%2B+Multiplayer%2C+MULTi23%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+89+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.qu.ax%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.fnix.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fevan.im%3A6969%2Fannounce&tr=udp%3A%2F%2Fmartin-gebhardt.eu%3A25%2Fannounce&tr=https%3A%2F%2Fshahidrazi.online%3A443%2Fannounce&tr=http%3A%2F%2Fwegkxfcivgx.ydns.eu%3A80%2Fannounce&tr=http%3A%2F%2Flucke.fenesisu.moe%3A6969%2Fannounce&tr=udp%3A%2F%2Fextracker.dahrkael.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.alaskantf.com%3A443%2Fannounce&tr=https%3A%2F%2Ftracker.qingwa.pro%3A443%2Fannounce&tr=udp%3A%2F%2Ftracker.playground.ru%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/forza-horizon-6.torrent",
    installSize: "from 81.6 GB [Selective Download] (Original: 136.9 GB)",
    companies: "Xbox Game Studios, Playground Games",
    languages: "RUS/ENG/MULTI23",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i5-8400 / AMD Ryzen 5 2600X", gpu: "Nvidia GTX 1070 Ti / AMD RX 590", ram: "12 GB", storage: "110 GB SSD" },
      recommended: { os: "Windows 11 64-bit", cpu: "Intel Core i5-12600K / AMD Ryzen 5 5600X", gpu: "Nvidia RTX 3070 / AMD RX 6700 XT", ram: "16 GB", storage: "110 GB SSD" }
    },
    review: `The most beautiful racing game ever made. Every biome is a postcard. The car roster is absurd — 800+ vehicles and they all feel different.\n\nPhoto mode alone justifies the purchase.`,
    memories: [
      "First time driving through the autumn forest at golden hour.",
      "Winning a drag race in a Peel P50 through pure chaos.",
      "The festival reveal cinematic — chills."
    ],
    saves: [],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/2483190/2058949366/d739456da33f95f5cc4b083fba09e203d39a2a1b/1779911769/dash_av1.mpd?t=1779912019",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2483190/706eb79418b2a74192de059693ddcbfaa803108a/ss_706eb79418b2a74192de059693ddcbfaa803108a.1920x1080.jpg?t=1784819352",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2483190/383ace7815eaa8f8f5128a58fd8ca7df911d3e14/ss_383ace7815eaa8f8f5128a58fd8ca7df911d3e14.1920x1080.jpg?t=1784819352",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2483190/d4b81f0cafcfba410371e53bd696fb5cc9b434c0/ss_d4b81f0cafcfba410371e53bd696fb5cc9b434c0.1920x1080.jpg?t=1784819352",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2483190/041b9a2854dc647bf54d7d8b36d2f4186ed72c13/ss_041b9a2854dc647bf54d7d8b36d2f4186ed72c13.1920x1080.jpg?t=1784819352",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2483190/945a08124625ffa26ec0077761fcbe19df07dad5/ss_945a08124625ffa26ec0077761fcbe19df07dad5.1920x1080.jpg?t=1784819352",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2483190/701382eb1431c978e0c7e2518f47aa02b3fe6583/ss_701382eb1431c978e0c7e2518f47aa02b3fe6583.1920x1080.jpg?t=1784819352",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2483190/ffea3efe4e67b24ceb6f9bd0919b1ebac344b61b/ss_ffea3efe4e67b24ceb6f9bd0919b1ebac344b61b.1920x1080.jpg?t=1784819352"
      ]
    }
  },
  {
    slug: "assassins-creed", version: "v1.62", title: "Assassin's Creed: Origins", platforms: ["PC", "PS5"],
    genres: ["Action Adventure", "Stealth"], releaseYear: 2017, status: "completed",
    rating: 8.3, hoursPlayed: 78, startedAt: "2023-10-05", finishedAt: "2023-12-20",
    accentColor: "#d94a7b", awards: [],
    coverImage: "/api/src/steam/assasins_creed.jpg",
    tagline: "Nothing is true. Everything is permitted.",
    magnet: "magnet:?xt=urn:btih:B05463F4FC3B1A0A398435228D338C97DCA679DF&dn=Assassin%26%23039%3Bs+Creed%3A+Origins+-+Gold+Edition+%28v1.62+%2B+All+DLCs+%2B+Bonus+OSTs%2C+MULTi15%29+%5BFitGirl+Hypervisor+Repack%2C+Selective+Download+-+from+28.4+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.qu.ax%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.fnix.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fevan.im%3A6969%2Fannounce&tr=udp%3A%2F%2Fmartin-gebhardt.eu%3A25%2Fannounce&tr=https%3A%2F%2Fshahidrazi.online%3A443%2Fannounce&tr=http%3A%2F%2Fwegkxfcivgx.ydns.eu%3A80%2Fannounce&tr=http%3A%2F%2Flucke.fenesisu.moe%3A6969%2Fannounce&tr=udp%3A%2F%2Fextracker.dahrkael.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.alaskantf.com%3A443%2Fannounce&tr=https%3A%2F%2Ftracker.qingwa.pro%3A443%2Fannounce&tr=udp%3A%2F%2Ftracker.playground.ru%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/assassins-creed.torrent",
    installSize: "40 GB",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i5-2500K / AMD FX-6350", gpu: "Nvidia GTX 760 / AMD R9 280X", ram: "8 GB", storage: "42 GB" },
      recommended: { os: "Windows 10 64-bit", cpu: "Intel Core i7-3770 / AMD FX-8350", gpu: "Nvidia GTX 1080 / AMD RX Vega 64", ram: "8 GB", storage: "42 GB SSD" }
    },
    review: `The parkour is back to being fun. The stealth is back to being viable. Ubisoft finally listened.\n\nThe historical setting is gorgeous and the side content actually respects your time.`,
    memories: [
      "The first synchronization point reveal — jaw dropped.",
      "A perfect stealth infiltration of the main fortress.",
      "The hidden blade feels lethal again."
    ],
    saves: [
      { id: "ac-save-001", label: "Post-story — 85% completion", file: "AC_SAVE_01.dat", sizeKB: 18200, platform: "PC", uploadedAt: "2023-12-20", notes: "Story complete, collectibles ongoing.", installGuide: "Copy to Ubisoft saves folder.", versions: [{ v: "v1", date: "2023-12-20", note: "Complete" }] }
    ],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/3159330/945119520/7643be217d9d4d581bcecbfc6b109d269d2ced96/1758297532/dash_av1.mpd?t=1770145728",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3159330/7257f31bb96b01f5b596ae5e0fa714319e43d64a/ss_7257f31bb96b01f5b596ae5e0fa714319e43d64a.1920x1080.jpg?t=1775589420",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3159330/86653e3e54574cb65155452fa6657b7214a8d877/ss_86653e3e54574cb65155452fa6657b7214a8d877.1920x1080.jpg?t=1775589420",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3159330/dbadf23ede7af4684012bab610ffb52f33fdb9e2/ss_dbadf23ede7af4684012bab610ffb52f33fdb9e2.1920x1080.jpg?t=1775589420",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3159330/c6b98b5978b0054173b38d5700dc3c9681d0513c/ss_c6b98b5978b0054173b38d5700dc3c9681d0513c.1920x1080.jpg?t=1775589420",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3159330/81bbd04dae05b0a52dc62818dc5219abeb849f8d/ss_81bbd04dae05b0a52dc62818dc5219abeb849f8d.1920x1080.jpg?t=1775589420",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3159330/e53dc9ec73e3de9b8e680472898de775f0dc1cae/ss_e53dc9ec73e3de9b8e680472898de775f0dc1cae.1920x1080.jpg?t=1775589420",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3159330/2e74c5442faa027ea699dcfa15be173b43a8d37a/ss_2e74c5442faa027ea699dcfa15be173b43a8d37a.1920x1080.jpg?t=1775589420",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3159330/e27b352af4e7c1fa74718671c52e865a41449182/ss_e27b352af4e7c1fa74718671c52e865a41449182.1920x1080.jpg?t=1775589420"
      ]
    }
  },
  {
    slug: "delta-force", version: "v1.0", title: "Delta Force", platforms: ["PC"],
    genres: ["Tactical Shooter", "FPS"], releaseYear: 2024, status: "playing",
    rating: 8.0, hoursPlayed: 32, startedAt: "2024-12-05", finishedAt: null,
    accentColor: "#42d6c9", awards: [],
    coverImage: "/api/src/steam/delta_force.png",
    bannerImage: "https://www.playdeltaforce.com/_astro/kvplay2.DkqetjK2.mp4",
    tagline: "Extraction done right.",
    downloadUrl: "https://www.playdeltaforce.com/en/",
    installSize: "48 GB",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i5-8400 / AMD Ryzen 5 2600", gpu: "Nvidia GTX 1060 6GB / AMD RX 5500 XT", ram: "16 GB", storage: "48 GB SSD" },
      recommended: { os: "Windows 10/11 64-bit", cpu: "Intel Core i7-9700K / AMD Ryzen 7 3700X", gpu: "Nvidia RTX 2070 / AMD RX 6700 XT", ram: "16 GB", storage: "48 GB SSD" }
    },
    review: `The extraction mode is genuinely tense. Every raid feels like a heist movie where you're both the crew and the mark.\n\nThe gunplay is surprisingly tight for a free-to-play title.`,
    memories: [
      "First successful extraction with a full inventory — heart pounding.",
      "Getting ambushed at extract and losing everything.",
      "The moment I realized the map design is actually brilliant."
    ],
    saves: [],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/2507950/683346032/15e9739289ffb44f40fdcaeab0cedb085d861d3c/1782456746/dash_av1.mpd?t=1782784884",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/7f494c124f7f95e09fd82c78de8efaf973d8e15b/ss_7f494c124f7f95e09fd82c78de8efaf973d8e15b.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/75a40dec204b7a4ddd3649ed6ce5ee6e731c84d4/ss_75a40dec204b7a4ddd3649ed6ce5ee6e731c84d4.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/2e1d189fe5f463264ac22525feabb04535e94c84/ss_2e1d189fe5f463264ac22525feabb04535e94c84.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/06d000cc5c7eb733388f04e4a1662babcd7e0208/ss_06d000cc5c7eb733388f04e4a1662babcd7e0208.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/a741fd10896ce4d44f812b93c68f9c01a5aa3e64/ss_a741fd10896ce4d44f812b93c68f9c01a5aa3e64.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/a5ec9f07c0f9bbfd4bfbbdb142834c94bcf27464/ss_a5ec9f07c0f9bbfd4bfbbdb142834c94bcf27464.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/d04ff4ce93461915dbe89fe705e70e21dfdb8ca8/ss_d04ff4ce93461915dbe89fe705e70e21dfdb8ca8.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/ss_88d7ff2529260f5782f0fb842ccc78cc09bfba59.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/ss_2a9fffcd74fb94896bd77a199cd4a7b5033eb8a0.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/ss_9bad18d36609072b2b9d50816e75cce81b6e4b0f.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/ss_6921b0b2af4a531ee67ec7c46260da4f572e6934.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/ss_234e46270b0363529a1c695ae0f2637969427000.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/ss_e25ef30c6cdff5c5ff48e4ac0e7856ec4ebbb10e.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/ss_138f7cfa9ed3144f21bb475dbb2ef4afdb2565f1.1920x1080.jpg?t=1786330120",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/ss_2cdeda82af7d7afe2b045cf4977447e2832793cd.1920x1080.jpg?t=1786330120"
      ]
    }
  },
  {
    slug: "resident-evil", version: "Build 22277314 + 3 DLCs/Bonuses", title: "Resident Evil Requiem: Deluxe Edition", platforms: ["PC", "PS5"],
    genres: ["Action", "Shooter", "Survival Horror", "3D"], releaseYear: 2023, status: "completed",
    rating: 9.1, hoursPlayed: 24, startedAt: "2023-03-24", finishedAt: "2023-04-02",
    accentColor: "#e64aff", awards: [],
    coverImage: "/api/src/steam/resident_evil_9.jpg",
    bannerImage: "https://www.residentevil.com/requiem/assets/images/character/character_grace_thumb2.webp",
    tagline: "Fear perfected. Again.",
    magnet: "magnet:?xt=urn:btih:D9A886A661BE4BE56A3CF4A2BBC997A4866FA7B4&dn=Resident+Evil+Requiem%3A+Deluxe+Edition+%28Build+22277314+%2B+3+DLCs%2FBonuses%2C+MULTi14%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+55+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.qu.ax%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.fnix.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fevan.im%3A6969%2Fannounce&tr=udp%3A%2F%2Fmartin-gebhardt.eu%3A25%2Fannounce&tr=https%3A%2F%2Fshahidrazi.online%3A443%2Fannounce&tr=http%3A%2F%2Fwegkxfcivgx.ydns.eu%3A80%2Fannounce&tr=http%3A%2F%2Flucke.fenesisu.moe%3A6969%2Fannounce&tr=udp%3A%2F%2Fextracker.dahrkael.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.alaskantf.com%3A443%2Fannounce&tr=https%3A%2F%2Ftracker.qingwa.pro%3A443%2Fannounce&tr=udp%3A%2F%2Ftracker.playground.ru%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/resident-evil.torrent",
    installSize: "55.1 GB (Original: 76.1 GB)",
    companies: "Capcom",
    languages: "RUS/ENG/MULTI14",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i7-8700 / AMD Ryzen 5 3600", gpu: "Nvidia GTX 1070 / AMD RX 5700", ram: "8 GB", storage: "60 GB SSD" },
      recommended: { os: "Windows 11 64-bit", cpu: "Intel Core i7-9700K / AMD Ryzen 5 5600X", gpu: "Nvidia RTX 2080 / AMD RX 6800 XT", ram: "16 GB", storage: "60 GB SSD" }
    },
    review: `The remake is a masterclass in pacing. Every room is a puzzle, every hallway is a threat.\n\nThe inventory management creates genuine tension. Six slots. Choose wisely.`,
    memories: [
      "The first encounter with a regenerator. Genuine terror.",
      "Solving the church puzzle with zero ammo remaining.",
      "The village fight — survival horror at its absolute peak."
    ],
    saves: [
      { id: "re-save-001", label: "Professional mode clear", file: "RE4_SAVE_PRO.bin", sizeKB: 4200, platform: "PC", uploadedAt: "2023-04-02", notes: "Professional mode, all treasures.", installGuide: "Copy to Steam saves folder.", versions: [{ v: "v1", date: "2023-04-02", note: "Professional clear" }] }
    ],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/3764200/1018322251/a8dba97a8b7e7b5c36567716d4ffa51a76fd6063/1771907896/dash_av1.mpd?t=1772168376",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3764200/08af4e9398b8e45152bfbedce3bc24d22e2c0990/ss_08af4e9398b8e45152bfbedce3bc24d22e2c0990.1920x1080.jpg?t=1779840172",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3764200/4921eb5fb45f6b7a3b62195e47c6d7b4175935a8/ss_4921eb5fb45f6b7a3b62195e47c6d7b4175935a8.1920x1080.jpg?t=1779840172",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3764200/bbe5c4e0ba4fc551d9389cf2411c2cefe413af1d/ss_bbe5c4e0ba4fc551d9389cf2411c2cefe413af1d.1920x1080.jpg?t=1779840172",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3764200/9422ad111dfd5fe1df34352946c6aa715c23f0f6/ss_9422ad111dfd5fe1df34352946c6aa715c23f0f6.1920x1080.jpg?t=1779840172",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3764200/a5ad021e191c2f3cfcb4fcdd7abe193c887b3500/ss_a5ad021e191c2f3cfcb4fcdd7abe193c887b3500.1920x1080.jpg?t=1779840172",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3764200/e4508c17151714d5d4f80cd31bdcacf0caf5559c/ss_e4508c17151714d5d4f80cd31bdcacf0caf5559c.1920x1080.jpg?t=1779840172",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3764200/b61e78a244aef7a12cf08f9dc7e7fc7ead6eeddb/ss_b61e78a244aef7a12cf08f9dc7e7fc7ead6eeddb.1920x1080.jpg?t=1779840172",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3764200/3f63fb0ce70f3e97799226b70ebea4d4794c53a1/ss_3f63fb0ce70f3e97799226b70ebea4d4794c53a1.1920x1080.jpg?t=1779840172",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3764200/9e35202b6c8262496e1c57275c51bcead7232249/ss_9e35202b6c8262496e1c57275c51bcead7232249.1920x1080.jpg?t=1779840172"
      ]
    }
  },
  {
    slug: "resident-evil-4",
    version: "v1.5.0.0 (Denuvoless) + 26 DLCs + 3 Bonus OSTs [Gold Edition]",
    title: "Resident Evil 4",
    platforms: ["PC", "PS5", "XSX"],
    genres: ["Action", "Shooter", "Survival", "Third-person", "3D", "Horror"],
    releaseYear: 2023,
    status: "completed",
    rating: 9.7,
    hoursPlayed: 45,
    startedAt: "2023-03-24",
    finishedAt: "2023-04-12",
    accentColor: "#a31d1d",
    awards: ["Game of the Year Nominee", "Masterpiece Remake"],
    coverImage: "/api/src/steam/resident_evil_4.png",
    bannerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_69810f4cd155912fdfdd21da70181df7d454c874.1920x1080.jpg?t=1772502922",
    tagline: "Survival is only the beginning.",
    magnet: "magnet:?xt=urn:btih:672FB5F6EDAC967120937A558F75521EC0183D21&dn=Resident+Evil+4%3A+Gold+Edition+%28v1.5.0.0%2FDenuvoless+%2B+26+DLCs+%2B+3+Bonus+OSTs%2C+MULTi14%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+46.4+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.qu.ax%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.fnix.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fevan.im%3A6969%2Fannounce&tr=udp%3A%2F%2Fmartin-gebhardt.eu%3A25%2Fannounce&tr=https%3A%2F%2Fshahidrazi.online%3A443%2Fannounce&tr=http%3A%2F%2Fwegkxfcivgx.ydns.eu%3A80%2Fannounce&tr=http%3A%2F%2Flucke.fenesisu.moe%3A6969%2Fannounce&tr=udp%3A%2F%2Fextracker.dahrkael.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.alaskantf.com%3A443%2Fannounce&tr=https%3A%2F%2Ftracker.qingwa.pro%3A443%2Fannounce&tr=udp%3A%2F%2Ftracker.playground.ru%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/Resident Evil 4.torrent",
    installSize: "from 46.4 GB [Selective Download] (Original: 68.7 GB)",
    companies: "CAPCOM",
    languages: "RUS/ENG/MULTI14",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "AMD Ryzen 3 1200 / Intel Core i5-7500", gpu: "AMD Radeon RX 560 4GB / NVIDIA GeForce GTX 1050 Ti 4GB", ram: "8 GB", storage: "70 GB SSD" },
      recommended: { os: "Windows 10 / 11 64-bit", cpu: "AMD Ryzen 5 3600 / Intel Core i7-8700", gpu: "AMD Radeon RX 5700 / NVIDIA GeForce GTX 1070", ram: "16 GB", storage: "70 GB SSD" }
    },
    review: `Resident Evil 4 is an undisputed masterpiece reimagined with breathless technical precision. The tension of managing scarce ammunition while parrying a chainsaw with Leon's combat knife is peak survival horror design.\n\nBetween the haunting European rural atmosphere, the frantic castle sieges, and the expanded Separate Ways DLC, Capcom delivered what might be the greatest video game remake ever made.`,
    memories: [
      "The sudden village bell tolling just as the mob cornered me in the two-story cabin.",
      "Deflecting Krauser's knife thrusts and parrying a chainsaw blow with a spark of steel.",
      "Hearing the ragged breathing of a Regenerador in the cold sterile lab before seeing it."
    ],
    saves: [
      { id: "re4-save-001", label: "Professional Mode S+ Clear — Infinite Rocket Launcher & Chicago Sweeper", file: "RE4_PRO_SPLUS.bin", sizeKB: 4800, platform: "PC", uploadedAt: "2023-04-12", notes: "Professional S+ clear with Cat Ears, Chicago Sweeper, and all treasures collected.", installGuide: "Extract to <Steam-folder>/userdata/<user-id>/2050650/remote/win64_save/", versions: [{ v: "v1.5.0.0", date: "2023-04-12", note: "Professional S+ Clear" }] }
    ],
    media: {
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_29ffb23060c862bcbe1d1434e83d41ab10484d8e.1920x1080.jpg?t=1772502922",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_ab807f8ad9e968a620777caf483cb6020367b9ee.1920x1080.jpg?t=1772502922",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_0442f7fb4327d79802c2db8ea8d23d228a28d896.1920x1080.jpg?t=1772502922",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_0596bac955340495562f3ff2538756ebd9a7f073.1920x1080.jpg?t=1772502922",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_0554b945aafc847d55f780f7968de00aafa968a3.1920x1080.jpg?t=1772502922",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_22d21ef8c4e54cc5f8418f9b233178bf7869ee01.1920x1080.jpg?t=1772502922",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_5a4297e594297a13f1f4c665966eb3d88d37b58d.1920x1080.jpg?t=1772502922",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_440756cbcb0231dd325991d38b85d3b60d976b95.1920x1080.jpg?t=1772502922",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_72888d13c9e3995f05a2886a51f0dc8791e28afa.1920x1080.jpg?t=1772502922",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_d90819dc43141eee26b69a6cab43be00164adcb0.1920x1080.jpg?t=1772502922",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_d8967ced32ccbbd94f852b3843a5b76febf3ef16.1920x1080.jpg?t=1772502922",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_82cef99075c8e19ec71d2aae8b0a19815695c5a7.1920x1080.jpg?t=1772502922",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/ss_2f026b10ab2facd11820737453512b3b88c5a863.1920x1080.jpg?t=1772502922"
      ]
    }
  },
  {
    slug: "ac-black-flag-resynced",
    version: "v1.0.6 + 10 DLCs/Bonuses",
    title: "Assassin’s Creed: Black Flag Resynced – Deluxe Edition",
    platforms: ["PC"],
    genres: ["Action Adventure", "Open World", "Stealth"],
    releaseYear: 2013,
    status: "completed",
    rating: 9.4,
    hoursPlayed: 86,
    startedAt: "2024-03-12",
    finishedAt: "2024-06-05",
    accentColor: "#2bb7b3",
    awards: ["Best Naval Combat", "Master Assassin"],
    coverImage: "/api/src/steam/Assassin's Creed Black Flag Resynced.avif",
    bannerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3751950/a6e0d464bb03046a148981c664f9f32dfcf39670/ss_a6e0d464bb03046a148981c664f9f32dfcf39670.1920x1080.jpg?t=1787915122",
    tagline: "A pirate trained by Assassins. The golden age of piracy reborn.",
    magnet: "magnet:?xt=urn:btih:8813C9CCA1FEC1F6E430961E86FBFCEEABDAB0CE&dn=Assassin%26%23039%3Bs+Creed%3A+Black+Flag+Resynced+-+Deluxe+Edition+%28v1.0.6+%2B+10+DLCs%2FBonuses%2C+MULTi13%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+34.6+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.qu.ax%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.fnix.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fevan.im%3A6969%2Fannounce&tr=udp%3A%2F%2Fmartin-gebhardt.eu%3A25%2Fannounce&tr=https%3A%2F%2Fshahidrazi.online%3A443%2Fannounce&tr=http%3A%2F%2Fwegkxfcivgx.ydns.eu%3A80%2Fannounce&tr=http%3A%2F%2Flucke.fenesisu.moe%3A6969%2Fannounce&tr=udp%3A%2F%2Fextracker.dahrkael.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.alaskantf.com%3A443%2Fannounce&tr=https%3A%2F%2Ftracker.qingwa.pro%3A443%2Fannounce&tr=udp%3A%2F%2Ftracker.playground.ru%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/Assassin's Creed Black Flag Resynced.torrent",
    installSize: "from 34.6 GB (Original: 51.4 GB)",
    companies: "Ubisoft Quebec, Ubisoft Entertainment",
    languages: "RUS/ENG/MULTI13",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core2Quad Q8400 / AMD Athlon II X4 620", gpu: "Nvidia GeForce GTX 260 / AMD Radeon HD 4870", ram: "4 GB", storage: "52 GB" },
      recommended: { os: "Windows 10/11 64-bit", cpu: "Intel Core i5 2400S / AMD Phenom II x4 940", gpu: "Nvidia GeForce GTX 470 / AMD Radeon HD 5850", ram: "8 GB", storage: "52 GB SSD" }
    },
    review: `Edward Kenway remains one of gaming's greatest anti-heroes — cocky, selfish, and desperate for glory until the brotherhood and tragedy reshape him into a legend.\n\nCommanding the Jackdaw through howling Caribbean squalls while your crew belts out sea shanties into the gale is an unmatched gaming rush. Resynced Deluxe Edition revamps the lighting, texture resolution, and frame timing while folding in all 10 DLC expansions including Freedom Cry.`,
    memories: [
      "Sinking the four legendary Man o' War ships and ruling the high seas.",
      "Listening to the crew sing 'Leave Her, Johnny' as the sun sets over Nassau.",
      "Boarding an enemy frigate in the middle of a swirling ocean waterspout."
    ],
    saves: [
      { id: "acbf-save-001", label: "100% Sync — Master of the Seas & Jackdaw Maxed", file: "Save001.sav", sizeKB: 14500, platform: "PC", uploadedAt: "2024-06-05", notes: "100% full synchronization. Jackdaw fully upgraded with golden cannons. All legendary ships defeated. All outfits unlocked.", installGuide: "Extract to AppData/Roaming/Ubisoft/BlackFlag/saves", versions: [{ v: "v1.0.6", date: "2024-06-05", note: "Deluxe Edition Complete" }] }
    ],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/3751950/1436365422/d22de6585f9be7420afae6827d2d5a096d6db50b/1787234258/dash_av1.mpd?t=1787236903",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3751950/5de8c44752bdbc724b905b76bc5023bbff57547f/ss_5de8c44752bdbc724b905b76bc5023bbff57547f.1920x1080.jpg?t=1787915122",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3751950/f084448247301f9b445e92ceb202eaa591cf65d1/ss_f084448247301f9b445e92ceb202eaa591cf65d1.1920x1080.jpg?t=1787915122",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3751950/a79f6dada7c7ca555c1be440793ee46813acf9ca/ss_a79f6dada7c7ca555c1be440793ee46813acf9ca.1920x1080.jpg?t=1787915122",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3751950/2fc01441720a7f301b3f0abced79b7d9159cb105/ss_2fc01441720a7f301b3f0abced79b7d9159cb105.1920x1080.jpg?t=1787915122",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3751950/726ad706a4f31a5325d44bb586010802a9d2a799/ss_726ad706a4f31a5325d44bb586010802a9d2a799.1920x1080.jpg?t=1787915122",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3751950/9553ccbfadad58974d31817949373ce1ac0d8fbf/ss_9553ccbfadad58974d31817949373ce1ac0d8fbf.1920x1080.jpg?t=1787915122",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3751950/fdb76ad33ab570b0768f0d3c0ce4f879ceb467d5/ss_fdb76ad33ab570b0768f0d3c0ce4f879ceb467d5.1920x1080.jpg?t=1787915122",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3751950/3a0de67fdb133b4b21c53cc23a813b766f0c612c/ss_3a0de67fdb133b4b21c53cc23a813b766f0c612c.1920x1080.jpg?t=1787915122",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3751950/36e3aa0f93c31cae968381adfc6b5d4cd1754910/ss_36e3aa0f93c31cae968381adfc6b5d4cd1754910.1920x1080.jpg?t=1787915122",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3751950/7c8c184c52836726a8c6a9bafd515e36ac46cc09/ss_7c8c184c52836726a8c6a9bafd515e36ac46cc09.1920x1080.jpg?t=1787915122",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3751950/130d0e2086df492205b16fd8c68ecb6a8c1df37a/ss_130d0e2086df492205b16fd8c68ecb6a8c1df37a.1920x1080.jpg?t=1787915122"
      ]
    }
  },
  {
    slug: "ea-sports-fc-27",
    version: "v1.0.1 / v1.0.140.52122 [Monkey Repack]",
    title: "EA SPORTS FC 27",
    platforms: ["PC"],
    genres: ["Sports", "Soccer", "3D"],
    releaseYear: 2026,
    status: "playing",
    rating: 8.9,
    hoursPlayed: 42,
    startedAt: "2026-09-28",
    finishedAt: null,
    accentColor: "#05f292",
    awards: ["Next-Gen HyperMotion", "Ultimate Team Champion"],
    coverImage: "/api/src/steam/FC 27.jpg",
    bannerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4080220/f3e109f380b7de00f561cb47db15e0eca7432b9e/ss_f3e109f380b7de00f561cb47db15e0eca7432b9e.1920x1080.jpg?t=1790973254",
    tagline: "The World's Game powered by Football Intelligence.",
    magnet: "magnet:?xt=urn:btih:18C79270C5EC6427E72FD4D1BF19012F0ED0DF9E&dn=EA+SPORTS+FC+27+%28v1.0.1%2Fv1.0.140.52122%2C+MULTi21%29+%5BFitGirl+Hypervisor+Monkey+Repack%2C+Selective+Download+-+from+53.7+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.qu.ax%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.fnix.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fevan.im%3A6969%2Fannounce&tr=udp%3A%2F%2Fmartin-gebhardt.eu%3A25%2Fannounce&tr=https%3A%2F%2Fshahidrazi.online%3A443%2Fannounce&tr=http%3A%2F%2Fwegkxfcivgx.ydns.eu%3A80%2Fannounce&tr=http%3A%2F%2Flucke.fenesisu.moe%3A6969%2Fannounce&tr=udp%3A%2F%2Fextracker.dahrkael.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.alaskantf.com%3A443%2Fannounce&tr=https%3A%2F%2Ftracker.qingwa.pro%3A443%2Fannounce&tr=udp%3A%2F%2Ftracker.playground.ru%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/EA SPORTS FC 27.torrent",
    installSize: "from 53.7 GB (Original: 77.9 GB)",
    companies: "EA Romania, Electronic Arts, EA Vancouver",
    languages: "RUS/ENG/MULTI21",
    specs: {
      minimum: { os: "Windows 10/11 64-bit", cpu: "Intel Core i5-6600K / AMD Ryzen 5 1600", gpu: "Nvidia GeForce GTX 1050 Ti / AMD Radeon RX 570", ram: "8 GB", storage: "80 GB SSD" },
      recommended: { os: "Windows 11 64-bit", cpu: "Intel Core i7-8700K / AMD Ryzen 7 2700X", gpu: "Nvidia GeForce RTX 2070 / AMD Radeon RX 6700 XT", ram: "16 GB", storage: "80 GB NVMe SSD" }
    },
    review: `EA SPORTS FC 27 takes ball physics, tactical positioning, and tactical fluidity to another level. The updated HyperMotion engine makes first touches and shielding feel remarkably authentic, while Career Mode and revamped Ultimate Team tactics offer unmatched depth.\n\nWhether carving through midfield passing lanes in pouring rain or striking a curling top-corner volley at the 90th minute, it delivers pure matchday adrenaline.`,
    memories: [
      "Scoring an injury-time bicycle kick winner in the Champions League final.",
      "Building an invincible underdog squad through youth academy scouting in Career Mode.",
      "Threading a pin-point through ball with Trivela technique to break through a low block."
    ],
    saves: [
      { id: "fc27-save-001", label: "Career Mode — Treble Winning Season & Maxed Youth", file: "Career01.sav", sizeKB: 8200, platform: "PC", uploadedAt: "2026-10-10", notes: "Season 2026-2027 treble winners with 90+ rated youth squad and pristine transfer budget.", installGuide: "Extract to Documents/FC 27/settings", versions: [{ v: "v1.0.1", date: "2026-10-10", note: "Career Squad Update" }] }
    ],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/4080220/1900282602/3682a522ac27a81f43ccbd532a56c76a1d3f2425/1790352546/dash_av1.mpd?t=1790353906",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4080220/5adfa6a72f1ba6f269580d106ef6d6a760aa5119/ss_5adfa6a72f1ba6f269580d106ef6d6a760aa5119.1920x1080.jpg?t=1790973254",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4080220/a6dc5c0e33a2c9b174120be6f7caa26fc9aa8288/ss_a6dc5c0e33a2c9b174120be6f7caa26fc9aa8288.1920x1080.jpg?t=1790973254",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4080220/1a9117db4e8d864dbcee4c377aa12d832f6660c8/ss_1a9117db4e8d864dbcee4c377aa12d832f6660c8.1920x1080.jpg?t=1790973254",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4080220/8b060e82405b4c33c0fae74113d09a21d001e95a/ss_8b060e82405b4c33c0fae74113d09a21d001e95a.1920x1080.jpg?t=1790973254",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4080220/f390f1ffc3aad9710f5824b30868278e97213d38/ss_f390f1ffc3aad9710f5824b30868278e97213d38.1920x1080.jpg?t=1790973254",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4080220/ccd88260677c782de8123f8f8b82b4ac1ad69963/ss_ccd88260677c782de8123f8f8b82b4ac1ad69963.1920x1080.jpg?t=1790973254",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4080220/355cc351a503a81c19ab33deaf6f3b8c223e4453/ss_355cc351a503a81c19ab33deaf6f3b8c223e4453.1920x1080.jpg?t=1790973254",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4080220/f3e109f380b7de00f561cb47db15e0eca7432b9e/ss_f3e109f380b7de00f561cb47db15e0eca7432b9e.1920x1080.jpg?t=1790973254",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4080220/59fc6fd21c2a692b27bf585a95c62dfcf708e5d1/ss_59fc6fd21c2a692b27bf585a95c62dfcf708e5d1.1920x1080.jpg?t=1790973254",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4080220/6947a982f3e91132ef4c3b6c7738e995c7d9e13b/ss_6947a982f3e91132ef4c3b6c7738e995c7d9e13b.1920x1080.jpg?t=1790973254"
      ]
    }
  },
  {
    slug: "the-last-of-us-part-1",
    version: "v1.1.3 + 2 DLCs + Bonus Content",
    title: "The Last of Us: Part I – Digital Deluxe Edition",
    platforms: ["PC", "PS5"],
    genres: ["Action", "Shooter", "Stealth", "Horror"],
    releaseYear: 2023,
    status: "completed",
    rating: 9.6,
    hoursPlayed: 32,
    startedAt: "2023-04-10",
    finishedAt: "2023-04-28",
    accentColor: "#57a049",
    awards: ["Masterpiece Narrative", "Best Performance"],
    coverImage: "/api/src/steam/The Last of Us.jpg",
    bannerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_32792cba98a3e8e807d1fdcd835202f46e2999c2.1920x1080.jpg?t=1750959031",
    tagline: "Endure and survive. Experience the emotional storytelling and unforgettable characters.",
    magnet: "magnet:?xt=urn:btih:6A4747DD9819515BD3D480D03771D3FD017EDCE1&dn=The+Last+of+Us%3A+Part+I+-+Digital+Deluxe+Edition+%28v1.1.3+%2B+2+DLCs+%2B+Bonus+Content%2C+MULTi24%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+38.8+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=http%3A%2F%2Ftracker.gbitt.info%3A80%2Fannounce&tr=http%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fexodus.desync.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.theoks.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.tamersunion.org%3A443%2Fannounce&tr=http%3A%2F%2Fopen.acgnxtracker.com%3A80%2Fannounce&tr=http%3A%2F%2Fopen.acgtracker.com%3A1096%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/The Last of Us - Part I.torrent",
    installSize: "from 38.8 GB (Original: 79.2 GB)",
    companies: "Naughty Dog, Sony Interactive Entertainment",
    languages: "RUS/ENG/MULTI24",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "AMD Ryzen 5 1500X / Intel Core i7-4770K", gpu: "AMD Radeon RX 470 / NVIDIA GeForce GTX 970 / GTX 1050 Ti", ram: "16 GB", storage: "100 GB SSD" },
      recommended: { os: "Windows 10/11 64-bit", cpu: "AMD Ryzen 5 3600X / Intel Core i7-8700", gpu: "AMD Radeon RX 6600 XT / NVIDIA GeForce RTX 2070 SUPER", ram: "16 GB", storage: "100 GB SSD" }
    },
    review: `A harrowing, emotionally shattering road trip through an America reclaimed by nature and fractured by infection.\n\nFrom the breath-catching stealth encounters in pitch-dark spore corridors to the quiet moments with giraffes over Salt Lake City, Part I on PC delivers definitive visual fidelity and intense, grounded survival combat.`,
    memories: [
      "Navigating the flooded hotel basement with a sputtering generator and stalkers in the dark.",
      "Watching Ellie witness the giraffes in the ruins of Salt Lake City.",
      "The hospital sprint — love, desperation, and moral reckoning."
    ],
    saves: [
      { id: "tlou-save-001", label: "Grounded Mode Clear — 100% Collectibles & Upgrades", file: "TLOU1_SAVE01.bin", sizeKB: 6800, platform: "PC", uploadedAt: "2023-04-28", notes: "Grounded difficulty completed. All Firefly pendants, comic books, artifacts, and weapon upgrades maxed.", installGuide: "Copy to Saved Games/The Last of Us Part I/users/saves", versions: [{ v: "v1.1.3", date: "2023-04-28", note: "Grounded Complete" }] }
    ],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/1888930/550396/09468ce88d62c431fbbbbbc89c3a0c1b84e50ca8/1750740074/dash_av1.mpd?t=1680015399",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_3f1805ecddafacee7f61f87cb8e4624435a83ee3.1920x1080.jpg?t=1750959031",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_89fffc2857dcae29dee2a09f1be33d745610e19d.1920x1080.jpg?t=1750959031",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_8cd55ab975b2e47f4d4d9a0da4ae6948040ef807.1920x1080.jpg?t=1750959031",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_f4829000d3677a9b5b2f234482a7deff12b31ac9.1920x1080.jpg?t=1750959031",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_3bed642215856b863799884f6f11671a1ef014d4.1920x1080.jpg?t=1750959031",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_a80060b89b2c81121c2d7a3fc2a3b13ddc18a0a6.1920x1080.jpg?t=1750959031",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_412d9b0e95b40f3111b5b7d830c4bf6354ed42a6.1920x1080.jpg?t=1750959031",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_98b476104b239764ba2a3280b1a9e09a24701041.1920x1080.jpg?t=1750959031",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_c2853eee7ca824c42e008e83f3f45ad42d9e8547.1920x1080.jpg?t=1750959031",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_abc373417afe2172ddf7b6d91442a14366a46975.1920x1080.jpg?t=1750959031",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_0330e4473e70f6c0850f38204d712d5aa66e6223.1920x1080.jpg?t=1750959031",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888930/ss_ec1a71230d4fb477282fa7f25688af37b702ce49.1920x1080.jpg?t=1750959031"
      ]
    }
  },
  {
    slug: "marvels-spider-man-2",
    version: "v1.130.1.0/v1.131.0.0 + 2 DLCs + Unlocker + Bonus Soundtrack",
    title: "Marvel’s Spider-Man 2: Digital Deluxe Edition",
    platforms: ["PC", "PS5"],
    genres: ["Action", "Open World", "Superhero", "Adventure"],
    releaseYear: 2024,
    status: "completed",
    rating: 9.5,
    hoursPlayed: 38,
    startedAt: "2024-02-15",
    finishedAt: "2024-03-02",
    accentColor: "#d12525",
    awards: ["Game of the Year Nominee", "Best Traversal & Web-Swinging"],
    coverImage: "/api/src/steam/Spider Man 2.jpg",
    bannerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2651280/ss_c6a0adf568d91d49a5c0f7f5e4df7e1cef71ee28.1920x1080.jpg?t=1763569811",
    tagline: "Be greater. Together. Peter Parker and Miles Morales return for an exhilarating chapter.",
    magnet: "magnet:?xt=urn:btih:9B6604CC80F7701721C0C23BF416748D78CCA06E&dn=Marvel%26%23039%3Bs+Spider-Man+2%3A+Digital+Deluxe+Edition+%28v1.130.1.0%2Fv1.131.0.0+%2B+2+DLCs+%2B+Unlocker+%2B+Bonus+Soundtrack%2C+MULTi26%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+64.5+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.theoks.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Fopen.stealth.si%3A80%2Fannounce&tr=https%3A%2F%2Ftracker.tamersunion.org%3A443%2Fannounce&tr=udp%3A%2F%2Fexplodie.org%3A6969%2Fannounce&tr=http%3A%2F%2Ftracker.bt4g.com%3A2095%2Fannounce&tr=udp%3A%2F%2Fbt2.archive.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fbt1.archive.org%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.filemail.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker1.bt.moack.co.kr%3A80%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/Marvel's Spider-Man 2.torrent",
    installSize: "from 64.5 GB (Original: 110 GB)",
    companies: "Insomniac Games, Nixxes Software, PlayStation Publishing",
    languages: "RUS/ENG/MULTI26",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i3-8100 / AMD Ryzen 3 1300X", gpu: "Nvidia GeForce GTX 960 / AMD Radeon RX 470", ram: "16 GB", storage: "115 GB SSD" },
      recommended: { os: "Windows 10/11 64-bit", cpu: "Intel Core i5-4670 / AMD Ryzen 5 1600", gpu: "Nvidia GeForce GTX 1060 (6 GB) / AMD Radeon RX 580", ram: "16 GB", storage: "115 GB SSD" }
    },
    review: `Swinging across Manhattan, Queens, and Brooklyn with the web wings at breakneck speed is pure kinetic joy. Switching seamlessly between Peter and Miles, mastering the symbiote tendrils, and confronting Kraven and Venom delivers blockbuster superhero storytelling at its highest peak.`,
    memories: [
      "Soaring over the East River using the web wings through wind tunnels.",
      "The ferocious, terrifying museum encounter unleashing the full symbiote power.",
      "Miles and Peter teaming up against Sandman crashing through financial district skyscrapers."
    ],
    saves: [
      { id: "sm2-save-001", label: "100% District Completion — All Suits & Upgrades Maxed", file: "slot1-s.save", sizeKB: 5400, platform: "PC", uploadedAt: "2024-03-02", notes: "100% full district completion, all 68 suits unlocked, all gadgets and symbiote abilities fully upgraded.", installGuide: "Extract to Documents/Marvel's Spider-Man 2/users/saves", versions: [{ v: "v1.130.1.0", date: "2024-03-02", note: "100% Ultimate Clear" }] }
    ],
    media: {
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2651280/ss_e4b67059ddedaeebd91fce113745f3eb99736f56.1920x1080.jpg?t=1763569811",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2651280/ss_b4be948946130b7e140be82f24f1f9ccefae9117.1920x1080.jpg?t=1763569811",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2651280/ss_f4140ba12158b812d9c1adc86c484d8e84b92e92.1920x1080.jpg?t=1763569811",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2651280/ss_7ef8bc176702470fdc73f62f8e537c3912e70444.1920x1080.jpg?t=1763569811",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2651280/ss_474a7ffe98998719c22025cc99da1f45dfca025e.1920x1080.jpg?t=1763569811",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2651280/ss_aa8346cf207a1e114c5f9e7f6c3086c5dc9c3050.1920x1080.jpg?t=1763569811",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2651280/ss_b34716a6d4505bfe32f83530e46aac5a5728f441.1920x1080.jpg?t=1763569811",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2651280/ss_2fb76f7e76dbddf87715d18ae1bcb5cd1dda5747.1920x1080.jpg?t=1763569811",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2651280/ss_74e612eb0ae275bd6e7f69d407dda8b03d83629f.1920x1080.jpg?t=1763569811",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2651280/ss_03d59d4e4a6638b1e0200bc3dde2a0b0d1a43ada.1920x1080.jpg?t=1763569811",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2651280/ss_cde4862328227ea8cfb2981c92b6411b705ed0f4.1920x1080.jpg?t=1763569811"
      ]
    }
  },
  {
    slug: "ea-sports-fc-26",
    version: "v1.6.6/v1.0.139.20381 + Offline DLCs + The World’s Game [Monkey Repack]",
    title: "EA SPORTS FC 26",
    platforms: ["PC"],
    genres: ["Sports", "Soccer", "3D"],
    releaseYear: 2025,
    status: "completed",
    rating: 8.8,
    hoursPlayed: 58,
    startedAt: "2025-09-26",
    finishedAt: "2025-12-14",
    accentColor: "#08d888",
    awards: ["Tactical HyperMotion", "Manager Mode Overhaul"],
    coverImage: "/api/src/steam/FC 26.jpg",
    bannerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3405690/2048e95987d01af065fdcb67c380e7a0e53df069/ss_2048e95987d01af065fdcb67c380e7a0e53df069.1920x1080.jpg?t=1789751159",
    tagline: "Feel closer to the game with next-generation tactical control and realistic movement.",
    magnet: "magnet:?xt=urn:btih:D58D5C6521BAD0556ED296E477790EF807CE0C7A&dn=EA+SPORTS+FC+26+%28v1.6.6%2Fv1.0.139.20381+%2B+Offline+DLCs+%2B+The+World%26%23039%3Bs+Game%2C+MULTi21%29+%5BFitGirl+Hypervisor+Monkey+Repack%2C+Selective+Download+-+from+50.5+GB%5D&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.qu.ax%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.fnix.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fevan.im%3A6969%2Fannounce&tr=udp%3A%2F%2Fmartin-gebhardt.eu%3A25%2Fannounce&tr=https%3A%2F%2Fshahidrazi.online%3A443%2Fannounce&tr=http%3A%2F%2Fwegkxfcivgx.ydns.eu%3A80%2Fannounce&tr=http%3A%2F%2Flucke.fenesisu.moe%3A6969%2Fannounce&tr=udp%3A%2F%2Fextracker.dahrkael.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.alaskantf.com%3A443%2Fannounce&tr=https%3A%2F%2Ftracker.qingwa.pro%3A443%2Fannounce&tr=udp%3A%2F%2Ftracker.playground.ru%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.skynetcloud.site%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/EA SPORTS FC 26.torrent",
    installSize: "from 50.5 GB [Selective Download] (Original: 75.9 GB)",
    companies: "EA Canada, Electronic Arts, EA Romania",
    languages: "RUS/ENG/MULTI21",
    specs: {
      minimum: { os: "Windows 10/11 64-bit", cpu: "Intel Core i5-6600K / AMD Ryzen 5 1600", gpu: "Nvidia GeForce GTX 1050 Ti / AMD Radeon RX 570", ram: "8 GB", storage: "100 GB SSD" },
      recommended: { os: "Windows 11 64-bit", cpu: "Intel Core i7-8700K / AMD Ryzen 7 2700X", gpu: "Nvidia GeForce RTX 2070 / AMD Radeon RX 6700 XT", ram: "16 GB", storage: "100 GB NVMe SSD" }
    },
    review: `EA SPORTS FC 26 introduced comprehensive tactical roles and team cohesion mechanics that reshaped match flow. The pacing rewarded deliberate buildup play, precise weight of pass, and disciplined defensive shape.\n\nFrom the electric stadium atmosphere to rainy cup ties under stadium lights, the presentation and ball physics hit a fantastic stride.`,
    memories: [
      "Curling a 30-yard free kick off the underside of the crossbar in the derby.",
      "A tense penalty shootout comeback after extra time in the European Cup.",
      "Executing a rapid counterattack with pinpoint one-touch passing from our own box."
    ],
    saves: [],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/3405690/1156250297/95701ba99ca84ffd9d55933b248f2c367ae30e6e/1780656623/dash_av1.mpd?t=1780657407",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3405690/1d3064a6f7b0f8e1c00fa8a70307a67e95c090ea/ss_1d3064a6f7b0f8e1c00fa8a70307a67e95c090ea.1920x1080.jpg?t=1789751159",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3405690/b61caa1b54537a4e5ba6ca186ed661a0d03debee/ss_b61caa1b54537a4e5ba6ca186ed661a0d03debee.1920x1080.jpg?t=1789751159",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3405690/5038fb5ee65b4469793f2f477a91d3c4f9af144b/ss_5038fb5ee65b4469793f2f477a91d3c4f9af144b.1920x1080.jpg?t=1789751159",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3405690/725a1067d83dba8514b5ecae4f39d59b4bd73bb2/ss_725a1067d83dba8514b5ecae4f39d59b4bd73bb2.1920x1080.jpg?t=1789751159",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3405690/d01fbbd32769bd7cd70215dedd22e4ffb7bc42bc/ss_d01fbbd32769bd7cd70215dedd22e4ffb7bc42bc.1920x1080.jpg?t=1789751159",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3405690/b2bcda2e36966161937db451509f9922901b6145/ss_b2bcda2e36966161937db451509f9922901b6145.1920x1080.jpg?t=1789751159",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3405690/bb68762a90b41d0f9f66d570a8cf11c73aa5f598/ss_bb68762a90b41d0f9f66d570a8cf11c73aa5f598.1920x1080.jpg?t=1789751159",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3405690/efeed8175e64c95a1a24d9f4b27bffab9a9101c3/ss_efeed8175e64c95a1a24d9f4b27bffab9a9101c3.1920x1080.jpg?t=1789751159",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3405690/e746dd5cc1e4c2b36bcc66d6b0780a02e7c55cea/ss_e746dd5cc1e4c2b36bcc66d6b0780a02e7c55cea.1920x1080.jpg?t=1789751159",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3405690/a6bccb1a48725a97a2b3ce77435d50996e12e7f9/ss_a6bccb1a48725a97a2b3ce77435d50996e12e7f9.1920x1080.jpg?t=1789751159"
      ]
    }
  },
  {
    slug: "grand-theft-auto-v-enhanced",
    version: "Build 1013.20/Online 1.72",
    title: "Grand Theft Auto V Enhanced",
    platforms: ["PC", "PS5"],
    genres: ["Action", "Shooter", "Driving", "Open world", "First-person", "Third-person", "3D"],
    releaseYear: 2024,
    status: "replaying",
    rating: 9.6,
    hoursPlayed: 410,
    startedAt: "2024-03-15",
    finishedAt: null,
    accentColor: "#96d35f",
    awards: ["Enhanced Visuals", "Ray Traced Reflections", "Peak Open World"],
    coverImage: "/api/src/steam/grand-theft-auto-v-enhanced.png",
    bannerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/d61184a98c1cf2db2b08b2999c04b0519e3615bb/ss_d61184a98c1cf2db2b08b2999c04b0519e3615bb.1920x1080.jpg?t=1781187782",
    tagline: "Experience Los Santos and Blaine County in greater detail than ever before.",
    magnet: "magnet:?xt=urn:btih:D532E6CE6FD959AB276384357796CF59EB018A62&dn=Grand+Theft+Auto+V+Enhanced+%28Build+1013.20%2FOnline+1.72%2C+MULTi13%29+%5BFitGirl+Repack%5D&tr=udp%3A%2F%2Fopentor.net%3A6969&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.qu.ax%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.fnix.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fevan.im%3A6969%2Fannounce&tr=udp%3A%2F%2Fmartin-gebhardt.eu%3A25%2Fannounce&tr=https%3A%2F%2Fshahidrazi.online%3A443%2Fannounce&tr=http%3A%2F%2Fwegkxfcivgx.ydns.eu%3A80%2Fannounce&tr=http%3A%2F%2Flucke.fenesisu.moe%3A6969%2Fannounce&tr=udp%3A%2F%2Fextracker.dahrkael.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.alaskantf.com%3A443%2Fannounce&tr=https%3A%2F%2Ftracker.qingwa.pro%3A443%2Fannounce&tr=udp%3A%2F%2Ftracker.playground.ru%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/Grand Theft Auto V Enhanced.torrent",
    installSize: "39.5 GB (Original: 95.1 GB)",
    companies: "Rockstar Family, Rockstar Games",
    languages: "RUS/ENG/MULTI13",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i5-6600K / AMD Ryzen 5 1600", gpu: "Nvidia GTX 1060 6GB / AMD RX 580 8GB", ram: "12 GB", storage: "105 GB SSD" },
      recommended: { os: "Windows 11 64-bit", cpu: "Intel Core i7-8700K / AMD Ryzen 7 3700X", gpu: "Nvidia RTX 3070 8GB / AMD RX 6800 16GB", ram: "16 GB", storage: "105 GB NVMe SSD" }
    },
    review: `The Enhanced edition revitalizes Los Santos with modern lighting, ray-traced shadows and reflections, improved draw distances, and rock-solid high frame rates.\n\nCruising down Del Perro Freeway at night with neon lights reflecting across wet asphalt makes the city feel vibrant and freshly reimagined.`,
    memories: [
      "Flying a stunt plane beneath every single Los Santos bridge at golden hour.",
      "The Paleto Score with the minigun and heavy ballistic armor tearing through the bank.",
      "Revisiting the Big Score heist with full ray-traced lighting and maxed fidelity."
    ],
    saves: [],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/3240220/478153532/b74a7322cbaece3aac7ef4f5a07d498d92d1633b/1765478654/dash_av1.mpd?t=1765479639",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/d61184a98c1cf2db2b08b2999c04b0519e3615bb/ss_d61184a98c1cf2db2b08b2999c04b0519e3615bb.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/8340fd391012e12be7e4c02e65801a2648a6b60e/ss_8340fd391012e12be7e4c02e65801a2648a6b60e.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/60690d0fdbd022ab1527ba6d080d42c1812a0f39/ss_60690d0fdbd022ab1527ba6d080d42c1812a0f39.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/cf15774bb38c9b74f9e98c985228510c97df80b6/ss_cf15774bb38c9b74f9e98c985228510c97df80b6.1920x1080.jpg?t=1781187782",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/808b550269f898e227dae2c64b5e026f90da85f9/ss_808b550269f898e227dae2c64b5e026f90da85f9.1920x1080.jpg?t=1781187782"
      ]
    }
  },
  {
    slug: "call-of-duty-black-ops-3",
    version: "v100.0.0.0 + All DLCs",
    title: "Call of Duty: Black Ops III",
    platforms: ["PC", "PS4"],
    genres: ["Action", "Shooter", "First-person", "3D"],
    releaseYear: 2015,
    status: "completed",
    rating: 8.7,
    hoursPlayed: 145,
    startedAt: "2015-11-06",
    finishedAt: "2016-04-12",
    accentColor: "#ff7b00",
    awards: ["Best Zombies Chronicles", "Fluid Momentum Traversal"],
    coverImage: "/api/src/steam/Call of Duty Black Ops 3.png",
    bannerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/311210/ss_61b6c855912c4542162252584b73dec0f9962f38.1920x1080.jpg?t=1780963650",
    tagline: "Welcome to 2065. A new breed of Black Ops soldier emerges.",
    magnet: "magnet:?xt=urn:btih:F55D00F390A641D5C6A2E763A733116B638696F4",
    torrent: "./torrents/Call of Duty Black Ops 3.torrent",
    installSize: "from 42.4 GB [Selective Download] (Original: 180.3 GB)",
    companies: "Treyarch / Activision",
    languages: "RUS/ENG/MULTI10",
    specs: {
      minimum: { os: "Windows 7 64-Bit / Windows 8 64-Bit / Windows 10 64-Bit", cpu: "Intel Core i3-530 2.93 GHz / AMD Phenom II X4 810 2.60 GHz", gpu: "Nvidia GeForce GTX 470 1GB / ATi Radeon HD 6970 1GB", ram: "6 GB", storage: "60 GB" },
      recommended: { os: "Windows 10 64-Bit", cpu: "Intel Core i5-4690 / AMD FX-8350", gpu: "Nvidia GeForce GTX 970 4GB / AMD Radeon R9 290 4GB", ram: "8 GB", storage: "100 GB SSD" }
    },
    review: `Black Ops 3 perfected chained momentum with thruster jumps, wall runs, and power slides. In multiplayer, gunplay was blisteringly fast and specialists added tactical variety.\n\nAnd Shadows of Evil along with Zombies Chronicles made this the definitive, all-time greatest Call of Duty Zombies package ever released.`,
    memories: [
      "Surviving round 45 on Shadows of Evil unlocking the Pack-a-Punch with the full squad.",
      "Chaining a wall-run around Combine to snap a quad feed with the Locust sniper.",
      "The cinematic intro of Der Eisendrache and upgrading the wrath of the ancients bows."
    ],
    saves: [],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/311210/286691/6de70006660e82726636a6994b3acbd5085e20b3/1750506121/dash_av1.mpd?t=1589836574",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/311210/ss_ca7376d838d5714f916936f0070824c27c4c5641.1920x1080.jpg?t=1780963650",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/311210/ss_150874824f4fff0915e63ea2ade5410e576a2b70.1920x1080.jpg?t=1780963650",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/311210/ss_4b270e7a32d3a93a8119e7bcc3d8dcaa784f84f1.1920x1080.jpg?t=1780963650",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/311210/ss_c4f8101a3529e2e430641af1e061926b1f57e4e7.1920x1080.jpg?t=1780963650",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/311210/ss_5f7f870196c956da97f37b066310e963643a63a8.1920x1080.jpg?t=1780963650",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/311210/ss_dfcf315c0c02ae7b62b47306c4b9ae774c2b14d0.1920x1080.jpg?t=1780963650",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/311210/ss_1e4a1d817d5b6b456bec8f71f5cb99e6a306e759.1920x1080.jpg?t=1780963650",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/311210/ss_01c9cbde469b82ab719fb30c491f5e1102894607.1920x1080.jpg?t=1780963650",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/311210/ss_fd59cd3b0af53cef7f9a726f3dbfc92625452f9e.1920x1080.jpg?t=1780963650"
      ]
    }
  },
  {
    slug: "call-of-duty-black-ops-6",
    version: "v11.1.21663693 (Campaign Only) + 4 Bonus Soundtracks",
    title: "Call of Duty: Black Ops 6",
    platforms: ["PC", "PS5"],
    genres: ["Action", "Shooter", "First-person", "3D"],
    releaseYear: 2024,
    status: "playing",
    rating: 9.1,
    hoursPlayed: 32,
    startedAt: "2024-10-25",
    finishedAt: null,
    accentColor: "#e86b1c",
    awards: ["Best Espionage Campaign", "Omnimovement Innovation"],
    coverImage: "/api/src/steam/Call of Duty Black Ops 6.jpg",
    bannerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4384550/0d3fffebfd9343ff4233a87967a6f63cc81757a5/ss_0d3fffebfd9343ff4233a87967a6f63cc81757a5.1920x1080.jpg?t=1783699904",
    tagline: "Forced to go rogue. Hunted from within. This is Black Ops 6.",
    magnet: "magnet:?xt=urn:btih:A5CFB2408965EA7D1C21321045A6643D4CEDC11D&dn=Call+of+Duty%3A+Black+Ops+6+%28v11.1%2FCampaign+Only+%2B+4+Bonus+OSTs%2C+MULTi14%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+39.3+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.theoks.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Fopen.stealth.si%3A80%2Fannounce&tr=https%3A%2F%2Ftracker.tamersunion.org%3A443%2Fannounce&tr=udp%3A%2F%2Fexplodie.org%3A6969%2Fannounce&tr=http%3A%2F%2Ftracker.bt4g.com%3A2095%2Fannounce&tr=udp%3A%2F%2Fbt2.archive.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fbt1.archive.org%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.filemail.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker1.bt.moack.co.kr%3A80%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/CoD - Black Ops 6.torrent",
    installSize: "from 39.3 GB [Selective Download] (Original: 64 GB)",
    companies: "Activision, Raven Software, Treyarch",
    languages: "RUS/ENG/MULTI14",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i5-6600 / AMD Ryzen 5 1400", gpu: "Nvidia GeForce GTX 960 / GTX 1650 / AMD Radeon RX 470", ram: "8 GB", storage: "102 GB SSD" },
      recommended: { os: "Windows 10/11 64-bit", cpu: "Intel Core i7-6700K / AMD Ryzen 5 1600X", gpu: "Nvidia GeForce GTX 1080Ti / RTX 3060 / AMD Radeon RX 6600XT", ram: "12 GB", storage: "102 GB SSD" }
    },
    review: `Raven Software delivered one of the finest, most inventive Call of Duty campaigns in over a decade. Set during the early 1990s Gulf War era, it mixes tense espionage infiltration, psychological thriller setpieces, and high-stakes casino heists.\n\nThe groundbreaking Omnimovement system lets you sprint, slide, and dive in any direction seamlessly, giving combat an unmatched cinematic flow.`,
    memories: [
      "Sprinting and diving backward through a shattered window while returning fire.",
      "The safehouse KGB surveillance puzzles uncovering deep sleeper agent secrets.",
      "Infiltrating the high-security political gala undetected disguised as press."
    ],
    saves: [],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/4384550/1883516274/8e8820d09100b158f51271b3bbb05f3d8938f024/1781731843/dash_av1.mpd?t=1783440887",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4384550/cbde45c18646285d0262ef8704c5e151fec7d5ee/ss_cbde45c18646285d0262ef8704c5e151fec7d5ee.1920x1080.jpg?t=1783699904",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4384550/b93aa26ac3303757428e6e314afbdeb860e99417/ss_b93aa26ac3303757428e6e314afbdeb860e99417.1920x1080.jpg?t=1783699904",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4384550/e3f85646e7722a62d04a71e3a68d12ecc7a2314b/ss_e3f85646e7722a62d04a71e3a68d12ecc7a2314b.1920x1080.jpg?t=1783699904",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4384550/ac03caa8430a111c836669ad53651613069a0c67/ss_ac03caa8430a111c836669ad53651613069a0c67.1920x1080.jpg?t=1783699904",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4384550/a3e15ee7398954be1d6bccb7dfad700f9df7c4eb/ss_a3e15ee7398954be1d6bccb7dfad700f9df7c4eb.1920x1080.jpg?t=1783699904",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4384550/9a585213599749bfd1f955486aa2c30e07f025d8/ss_9a585213599749bfd1f955486aa2c30e07f025d8.1920x1080.jpg?t=1783699904",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4384550/bc1cd40252bd77191d6cb0bc9d94fc4ddb1ceb7d/ss_bc1cd40252bd77191d6cb0bc9d94fc4ddb1ceb7d.1920x1080.jpg?t=1783699904",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4384550/dc52c342b79266e5ad8b3c79499aba64074426ac/ss_dc52c342b79266e5ad8b3c79499aba64074426ac.1920x1080.jpg?t=1783699904"
      ]
    }
  },
  {
    slug: "call-of-duty-mw4",
    version: "v13.1.29465156 (Campaign Only)",
    title: "Call of Duty: Modern Warfare 4",
    platforms: ["PC", "PS5"],
    genres: ["Action", "Shooter", "First-person", "3D"],
    releaseYear: 2026,
    status: "playing",
    rating: 9.3,
    hoursPlayed: 28,
    startedAt: "2026-10-12",
    finishedAt: null,
    accentColor: "#20bf6b",
    awards: ["Next-Gen Tactical Realism", "Blockbuster Warfare"],
    coverImage: "/api/src/steam/Call of Duty Modern Warfare 4.jpg",
    bannerImage: "https://video.fastly.steamstatic.com/store_trailers/4435490/733731565/66d0da992479b27408e643ea881d2435040d63aa/1792076757/dash_av1.mpd?t=1792082111",
    tagline: "Task Force 141 returns for their ultimate test across global flashpoints.",
    magnet: "magnet:?xt=urn:btih:CAC2FE30EA193107DAFDBBFC932C965F496C7F31&dn=Call+of+Duty%3A+Modern+Warfare+4+%28v13.1.29465156+-+Campaign+Only%2C+MULTi14%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+56.7+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.qu.ax%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.fnix.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fevan.im%3A6969%2Fannounce&tr=udp%3A%2F%2Fmartin-gebhardt.eu%3A25%2Fannounce&tr=https%3A%2F%2Fshahidrazi.online%3A443%2Fannounce&tr=http%3A%2F%2Fwegkxfcivgx.ydns.eu%3A80%2Fannounce&tr=http%3A%2F%2Flucke.fenesisu.moe%3A6969%2Fannounce&tr=udp%3A%2F%2Fextracker.dahrkael.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.alaskantf.com%3A443%2Fannounce&tr=https%3A%2F%2Ftracker.qingwa.pro%3A443%2Fannounce&tr=udp%3A%2F%2Ftracker.playground.ru%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/Call of Duty - MW4.torrent",
    installSize: "from 56.7 GB [Selective Download] (Original: 87.7 GB)",
    companies: "Infinity Ward, Activision",
    languages: "RUS/ENG/MULTI14",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i5-7600K / AMD Ryzen 5 1600X", gpu: "Nvidia GeForce GTX 1060 6GB / AMD Radeon RX 580", ram: "12 GB", storage: "95 GB SSD" },
      recommended: { os: "Windows 11 64-bit", cpu: "Intel Core i7-10700K / AMD Ryzen 7 5700X", gpu: "Nvidia GeForce RTX 3070 8GB / AMD Radeon RX 6750 XT", ram: "16 GB", storage: "95 GB NVMe SSD" }
    },
    review: `Modern Warfare 4 takes the cinematic grit of modern tactical combat and elevates it to photo-realistic fidelity. Breaching operations through rain-soaked urban compounds feel breathlessly tense, while large-scale combined-arms missions deliver breathtaking spectacle.\n\nThe audio design, weapon handling physics, and night-vision mechanics are absolute masterclasses in immersion.`,
    memories: [
      "A silent stealth night-raid through misty Scandinavian fjords under infrared.",
      "The pulse-pounding rooftop escape under heavy rotary cannon suppressive fire.",
      "Reuniting with Captain Price and Ghost in the iconic subterranean bunker standoff."
    ],
    saves: [],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/4435490/1354597266/56b380ddc50d57ca525f857b8d5fddf058b40258/1791568598/dash_av1.mpd?t=1792111300",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4435490/ee5f6b6aebe4dc9e86b49c4e309d361b132df308/ss_ee5f6b6aebe4dc9e86b49c4e309d361b132df308.1920x1080.jpg?t=1792214069",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4435490/ca97243a998802a38c7cddf195cee327c5760353/ss_ca97243a998802a38c7cddf195cee327c5760353.1920x1080.jpg?t=1792214069",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4435490/6b8f4040a1e923f036e04d9eb21ecb0f866be57e/ss_6b8f4040a1e923f036e04d9eb21ecb0f866be57e.1920x1080.jpg?t=1792214069",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4435490/619503d5c40001a5e72717bedccbbca027084d94/ss_619503d5c40001a5e72717bedccbbca027084d94.1920x1080.jpg?t=1792214069",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4435490/88dbb0eae312359216204ce3ab34b2f476177efd/ss_88dbb0eae312359216204ce3ab34b2f476177efd.1920x1080.jpg?t=1792214069",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4435490/90880487f8532ac5f183ac95f721965048056250/ss_90880487f8532ac5f183ac95f721965048056250.1920x1080.jpg?t=1792214069",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4435490/69ebde0b83f6d45a259494397402df7a9f5fa50a/ss_69ebde0b83f6d45a259494397402df7a9f5fa50a.1920x1080.jpg?t=1792214069"
      ]
    }
  },
  {
    slug: "forza-horizon-5",
    version: "v1.656.386.0 + 58 DLCs + 100% Unlock Save + Multiplayer",
    title: "Forza Horizon 5: Premium Edition",
    platforms: ["PC", "Xbox"],
    genres: ["Arcade", "Racing", "Open world", "First-person", "Third-person", "Cars", "3D"],
    releaseYear: 2021,
    status: "completed",
    rating: 9.5,
    hoursPlayed: 185,
    startedAt: "2021-11-09",
    finishedAt: "2022-06-20",
    accentColor: "#ff4757",
    awards: ["Best Driving Experience", "Vibrant Mexico Open World", "Audio Excellence"],
    coverImage: "/api/src/steam/Forza Horizon 5.jpg",
    bannerImage: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_16be1ecc46e7c0a3aa68e646af904c66ea8e1c81.1920x1080.jpg?t=1788546569",
    tagline: "Your ultimate Horizon adventure awaits across the vibrant landscapes of Mexico.",
    magnet: "magnet:?xt=urn:btih:20BF4E706A2401F5643AB9F3A030F4DA8B13873B&dn=Forza+Horizon+5%3A+Premium+Edition+%28v1.656.386.0+%2B+58+DLCs+%2B+100%25+Unlock+Save+%2B+Multiplayer%2C+MULTi16%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+73.5+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=http%3A%2F%2Ftracker.gbitt.info%3A80%2Fannounce&tr=http%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.ccp.ovh%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fexodus.desync.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.theoks.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.tamersunion.org%3A443%2Fannounce&tr=http%3A%2F%2Fopen.acgnxtracker.com%3A80%2Fannounce&tr=http%3A%2F%2Fopen.acgtracker.com%3A1096%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/Forza Horizon 5.torrent",
    installSize: "from 73.5 GB [Selective Download] (Original: 174.5 GB)",
    companies: "Playground Games, Xbox Game Studios",
    languages: "RUS/ENG/MULTI16",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i5-4460 / AMD Ryzen 3 1200", gpu: "Nvidia GTX 970 / AMD Radeon RX 470", ram: "8 GB", storage: "110 GB" },
      recommended: { os: "Windows 10/11 64-bit", cpu: "Intel Core i7-10700K / AMD Ryzen 7 3800XT", gpu: "Nvidia RTX 3080 / AMD Radeon RX 6800 XT", ram: "16 GB", storage: "110 GB SSD" }
    },
    review: `Forza Horizon 5 is an absolute celebration of car culture set across the most diverse, stunning playground in the series. From conquering the snowy peaks of Gran Caldera to drifting through living sandstorms and tearing through ancient Mayan ruins in dense jungle.\n\nWith hundreds of masterfully tuned vehicles and razor-sharp handling, it remains the gold standard of open-world arcade driving.`,
    memories: [
      "Descending the switchbacks of Gran Caldera in a tuned Porsche 911 GT3 RS during sunrise.",
      "The opening drop from a cargo plane into the eye of a desert sandstorm.",
      "Flying across the ancient jungle airstrip hitting 250+ mph in a Koenigsegg Jesko."
    ],
    saves: [],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/1551360/442268/66eddb8cdf196bf7c8d9bb8e8895bd7f60133cc1/1750700745/dash_av1.mpd?t=1647525311",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_cf56e25a0290556ba83229eb0ab370d10be0407c.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_00f0090174380eeaf8753bd3d1028b6772c3aebf.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_b65236b365315ebb6da6114ce42cd74b59cab3c8.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_0a13a7ccd38e7c3e6a5f1720050732833b53b6a8.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_3654a5988db68f9b47740f9f6a9299682c365599.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_0bc32360d32b21abdf889422385cd753862dd73e.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_1da0673f82eccc3c9d222237dec40e36bf10eef3.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_78e4f63e05d50e59b9966ba8da9a53dbf84fd8f4.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_c8390c1e88ba5e660a58e8e435ebc77dcda5c91d.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_3c16188972c826942f47991d91b0f6dc17e01fc9.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_49297af1ddef7779e644c2deb1df611a5f5cd344.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_733100a0e305025cfea4797c14cb55a9e2673521.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_4f2da231c28c5cb6a1ed4f62aaad6f51ca4a5c05.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_af9712cbc5121307926cb3e7dfc7228d45940557.1920x1080.jpg?t=1788546569",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/ss_d26239d188301bb6f2475c6d323ae007195b7542.1920x1080.jpg?t=1788546569"
      ]
    }
  },
  {
    slug: "resident-evil-7",
    version: "v1.0.0.7 + 16 DLCs/Bonuses",
    title: "Resident Evil 7: Biohazard – Gold Edition",
    platforms: ["PC", "PS4", "PS5", "Xbox One", "Xbox Series X/S"],
    genres: ["Action", "First-person", "3D", "Horror"],
    releaseYear: 2017,
    status: "completed",
    rating: 9.3,
    hoursPlayed: 32,
    startedAt: "2017-01-24",
    finishedAt: "2017-02-08",
    accentColor: "#b45309",
    awards: ["Best VR Experience 2017", "Survival Horror Rebirth"],
    coverImage: "/api/src/steam/Resient Evil 7.jpg",
    bannerImage: "https://www.residentevil.com/7/_asset/images/about-overview.webp",
    tagline: "Fear comes home.",
    magnet: "magnet:?xt=urn:btih:9B8C301D86818F07ACCED1305AAD8C4308335B42&dn=Resident+Evil+7%3A+Biohazard+-+Gold+Edition+%28v1.0.0.7+%2B+16+DLCs%2FBonuses%2C+MULTi14%29+%5BFitGirl+Repack%2C+Selective+Download+-+from+24.4+GB%5D&tr=udp%3A%2F%2Fopentor.net%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.qu.ax%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.fnix.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fevan.im%3A6969%2Fannounce&tr=udp%3A%2F%2Fmartin-gebhardt.eu%3A25%2Fannounce&tr=https%3A%2F%2Fshahidrazi.online%3A443%2Fannounce&tr=http%3A%2F%2Fwegkxfcivgx.ydns.eu%3A80%2Fannounce&tr=http%3A%2F%2Flucke.fenesisu.moe%3A6969%2Fannounce&tr=udp%3A%2F%2Fextracker.dahrkael.net%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.alaskantf.com%3A443%2Fannounce&tr=https%3A%2F%2Ftracker.qingwa.pro%3A443%2Fannounce&tr=udp%3A%2F%2Ftracker.playground.ru%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=udp%3A%2F%2Fopentracker.i2p.rocks%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fcoppersurfer.tk%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zer0day.to%3A1337%2Fannounce",
    torrent: "./torrents/Resident Evil 7 - Biohazard.torrent",
    installSize: "from 24.4 GB [Selective Download] (Original: 62.5 GB)",
    companies: "Capcom",
    languages: "RUS/ENG/MULTI14",
    specs: {
      minimum: { os: "Windows 10 64-bit", cpu: "Intel Core i5-4460 3.2GHz / AMD FX-6300", gpu: "NVIDIA GeForce GTX 760 / AMD Radeon R7 260x (2GB VRAM)", ram: "8 GB", storage: "65 GB" },
      recommended: { os: "Windows 10 / 11 64-bit", cpu: "Intel Core i7-3770 3.4GHz / AMD FX-9590", gpu: "NVIDIA GeForce GTX 1060 (3GB VRAM) / AMD Radeon RX 480 (4GB VRAM)", ram: "16 GB", storage: "65 GB SSD" }
    },
    review: `Resident Evil 7 is a terrifying, claustrophobic rebirth of pure survival horror. Transporting the series into an intimate first-person perspective inside the decrepit Baker plantation in Dulvey, Louisiana, it trades bloated action for suffocating dread, frantic resource scrounging, and unforgettable villainous performances.\n\nFrom Jack Baker smashing through drywall with a makeshift axe to Marguerite's insectoid horrors and Lucas's sadistic escape-room puzzles, the game never lets you breathe. With all 16 DLCs included in the Gold Edition — from End of Zoe to Not a Hero — this is the definitive survival horror experience of the modern era.`,
    memories: [
      "The sickening family dinner scene with the Bakers that instantly cemented the nightmare.",
      "Creeping through the pitch-black basement while listening to the wet squelching of the Molded.",
      "The thrilling garage boss fight with Jack Baker and hotwiring a sedan indoors."
    ],
    saves: [],
    media: {
      video: "https://video.fastly.steamstatic.com/store_trailers/418370/62363/d290cb3e64ed6116ff533a89d621c04ccd8872cf/1750527947/dash_av1.mpd?t=1485771799",
      images: [
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/418370/ss_d07fd9fca3644350782356667ce78d436c574680.1920x1080.jpg?t=1778464947",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/418370/ss_93663d90ead22ac9481b7c75eaea57509cdf41cb.1920x1080.jpg?t=1778464947",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/418370/ss_4ba2efde83e86ad41dd962b6802c45029efbe75d.1920x1080.jpg?t=1778464947",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/418370/ss_48bece562e150aa557b7debda63af059ef5ca1be.1920x1080.jpg?t=1778464947",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/418370/ss_4f42f8bb0c4eda5b0911a25a18b4812cb25d8e34.1920x1080.jpg?t=1778464947",
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/418370/ss_26cee827684c0b0ba39764add124c764979022d3.1920x1080.jpg?t=1778464947"
      ]
    }
  }
];

window.GV_PROFILE = {
  handle: "Vixen",
  bio: `I started on a hand-me-down PS1 with a scratched Crash Bandicoot disc and a memory card that lied about how much space it had. Twenty-odd years later I keep this vault because save files are the closest thing games have to photographs — proof that a specific version of me stood in a specific place and made choices.`,
  favouriteGenres: ["Tactical Shooter", "Open World", "Action RPG", "Souls-like"],
  philosophy: "Finish fewer games, remember more of them.",
  rig: [
    ["CPU", "Ryzen 7 7800X3D"],
    ["GPU", "RTX 4070 Ti"],
    ["RAM", "32 GB DDR5-6000"],
    ["Display", "27\" 1440p 165Hz OLED"],
    ["Audio", "Sennheiser HD 6XX + Schiit stack"],
    ["Pads", "DualSense Edge · 8BitDo Ultimate"],
    ["Storage", "4 TB NVMe (perpetually 91% full)"]
  ],
  timeline: [
    { year: "1999", label: "PlayStation 1", note: "Crash Bandicoot, a scratched disc, and a lifelong problem." },
    { year: "2002", label: "Game Boy Advance", note: "Metroid Fusion under a blanket with a worm light." },
    { year: "2005", label: "PlayStation 2", note: "Shadow of the Colossus. Learned games could be sad." },
    { year: "2009", label: "First PC build", note: "A beige tower, a bad PSU, and Half-Life 2." },
    { year: "2014", label: "Steam era", note: "The backlog is born. It has never shrunk." },
    { year: "2017", label: "Nintendo Switch", note: "Breath of the Wild on a train. Missed my stop." },
    { year: "2020", label: "PlayStation 5", note: "Returnal, haptics, and disbelief." },
    { year: "2024", label: "The Vault", note: "Started archiving every save file I own." }
  ],
  socials: [
    ["Steam", "steamcommunity.com/id/arefinnahid07"],
    ["Backloggd", "backloggd.com/u/vixen"],
    ["Email", "arefinnahid00@gmail.com"]
  ]
};

window.GV_STATUS = {
  completed: { label: "Completed", color: "var(--accent-2)" },
  playing: { label: "Currently Playing", color: "var(--warning)" },
  replaying: { label: "Replaying", color: "var(--accent)" },
  dropped: { label: "Dropped", color: "var(--danger)" },
  backlog: { label: "Backlog", color: "var(--text-muted)" }
};

window.GV_PRIVATE_GAMES = {
  salt: "7Md+xMqJVaVwM8ev2GpHyw==",
  iv: "W1BIn708zmcmjTqa",
  payload: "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"
};
