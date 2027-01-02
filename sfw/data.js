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
