/* 生態場景頁的內容。規範：.agents/skills/knowledge-lab-content/SKILL.md 第十二節。
 * 每個場景：
 *   lead         一句話說這裡是什麼地方。
 *   environment  3 個短標籤（chip，6 字左右）；text 是完整說法（滑鼠移上去看得到），
 *                card 或 source 是支撐它的來源。標籤有 card 時，點了打開那張知識卡。
 *   highlights   3 個重點：title 短名、line 一句話（20 字左右）、card 點了打開的知識卡；
 *                point 是剖面上的觀察點（畫出編號），at 是場景插圖上的位置（插圖座標）。
 *   art          （選填）這個場景自己的原創插圖，取代剖面的拉近畫面。
 *   sources      環境標籤用的來源；重點的來源自動取自它的知識卡。
 * 內容寫通用的原理；臺灣的物種只放在 example（實地例子）。 */
window.ecologySceneGuides = {
  'ecosystem-estuary': {
    lead: '河水和海水在這裡交會，潮水每天漲退，退潮後露出大片軟泥。',
    art: {src: 'assets/scenes/estuary.svg?v=2', viewBox: [0, 150, 1344, 470],
      note: '原創剖面示意，非比例；小動物放大畫出。'},
    environment: [
      {chip: '鹽度會變', text: '淡水和海水在這裡混合，鹽度隨潮汐和天氣改變，一天之內就可能不同。', source: 'noaa-estuary'},
      {chip: '每天漲退', text: '漲潮時水淹過泥灘，退潮時泥灘和潮溝露出來。', source: 'noaa-estuary'},
      {chip: '軟泥缺氧', text: '泥又細又泡著水，縫隙裡幾乎沒有氧氣，根要靠伸出泥面的呼吸根取得空氣。', card: 'roots'}
    ],
    highlights: [
      {card: 'vivipary', title: '胎生苗', line: '種子在樹上就發芽，掉下來已是幼苗。', example: '水筆仔', point: 'estuary-kandelia', at: [470, 330]},
      {card: 'fiddler-crab', title: '招潮蟹', line: '退潮後出洞，把泥送進口中濾出藻類。', point: 'estuary-crab', at: [656, 366]},
      {card: 'black-faced-spoonbill', title: '水鳥', line: '跟著潮水進退，在淺水和泥面找食物。', example: '黑面琵鷺', point: 'estuary-spoonbill', at: [1096, 250]}
    ],
    sources: {
      'noaa-estuary': {name: 'NOAA｜什麼是河口（鹽度與潮汐）', url: 'https://oceanservice.noaa.gov/education/tutorial_estuaries/est01_whatis.html'}
    }
  },
  'ecosystem-coast': {
    lead: '高潮線和低潮線之間的岩面，每天輪流被海水淹沒、又露出來。',
    art: {src: 'assets/scenes/coast.svg?v=1', viewBox: [0, 0, 1344, 470],
      note: '原創剖面示意，非比例；小動物放大畫出。'},
    environment: [
      {chip: '越高露越久', text: '越靠高處的岩面露出越久，生物常依耐乾的程度由上到下分層。', card: 'intertidal-zone'},
      {chip: '退潮又乾又熱', text: '退潮後露出的岩面可能變乾、變熱，也可能被雨淋到淡水。', card: 'intertidal-zone'},
      {chip: '漲潮浪打', text: '漲潮時浪直接打上岩面，生物得固定住或抓牢岩石。', card: 'intertidal-zone'}
    ],
    highlights: [
      {card: 'barnacle', title: '藤壺', line: '黏在岩面不動，退潮時合起殼板封住水。', point: 'coast-barnacle', at: [450, 200]},
      {card: 'tide-pool', title: '潮池', line: '凹處留住海水，但日曬時水溫升高、氧氣變少。', point: 'coast-ulva', at: [702, 222]},
      {card: 'limpet', title: '笠螺', line: '足像吸盤貼緊岩石，刮食岩面的藻膜。', point: 'coast-limpet', at: [880, 222]}
    ],
    sources: {}
  },
  'ecosystem-freshwater': {
    lead: '山裡的溪水沿坡往下流，急流和深潭輪流出現，水冷又流得快。',
    art: {src: 'assets/scenes/freshwater.svg?v=1', viewBox: [0, 0, 1344, 470],
      note: '原創剖面示意，非比例；小動物放大畫出。'},
    environment: [
      {chip: '急流和深潭', text: '淺瀨水淺流急，深潭水深流緩，兩種溪段沿著溪交替出現。', source: 'usgs-pool-riffle'},
      {chip: '冷水氧氣多', text: '冷水能溶進較多氧氣；流得快的山溪，水裡的溶氧通常也多。', source: 'usgs-oxygen'},
      {chip: '石縫能躲', text: '石塊和石縫擋住急流，水生昆蟲附在這裡，有的做護管，有的結網。', card: 'caddisfly-larva'}
    ],
    highlights: [
      {card: 'caddisfly-larva', title: '石蠶蛾幼蟲', line: '用絲把砂粒黏成護管，藏住柔軟的腹部。', point: 'stream-caddis', at: [1078, 78]},
      {card: 'brown-dipper', title: '會潛水的鳥', line: '潛進急流，抓著石頭在水底找幼蟲。', example: '河烏', point: 'stream-dipper', at: [236, 256]},
      {card: 'formosan-landlocked-salmon', title: '冷水魚', line: '只住在水冷、氧氣多又清澈的溪段。', example: '櫻花鉤吻鮭', point: 'stream-salmon', at: [820, 334]}
    ],
    sources: {
      'usgs-pool-riffle': {name: 'USGS｜深潭、淺瀨與平瀨的水流和河床（PDF）', url: 'https://pubs.usgs.gov/of/1993/0408/report.pdf'},
      'usgs-oxygen': {name: 'USGS｜溶氧與水', url: 'https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water'}
    }
  },
  'ecosystem-lake': {
    lead: '水幾乎不流動的淡水水域，從岸邊淺水到較深的水，長的植物都不一樣。',
    art: {src: 'assets/scenes/lake.svg?v=1', viewBox: [0, 0, 1344, 470],
      note: '原創剖面示意，非比例；小動物放大畫出。'},
    environment: [
      {chip: '水深分層', text: '岸邊淺水、水面和水底，分別長著挺出水面、浮在水面和整株沉在水裡的植物。', card: 'cattail'},
      {chip: '水位會起伏', text: '淺水濕地的水位隨季節起伏，葉有時泡在水下，有時露出水面。', card: 'taiwan-quillwort'},
      {chip: '混濁擋光', text: '水越混濁，光越難穿透，沉在水裡的植物能用的光就越少。', card: 'turbidity'}
    ],
    highlights: [
      {card: 'cattail', title: '挺水植物', line: '根埋在泥裡，長葉挺出水面。', example: '香蒲', point: 'lake-cattail', at: [312, 190]},
      {card: 'taiwan-quillwort', title: '沉水植物', line: '整株沉在水裡，水位低時葉會露出。', example: '臺灣水韭', point: 'lake-quillwort', at: [470, 262]},
      {card: 'dragonfly-nymph', title: '蜻蜓水蠆', line: '在水裡長大，下唇能迅速伸出抓獵物。', point: 'lake-dragonfly-nymph', at: [870, 322]}
    ],
    sources: {}
  },
  'ecosystem-dune': {
    lead: '開闊的草坡和海岸鬆沙都沒有樹遮擋，植物得抓住會被沖刷、被掩埋的地面。',
    art: {src: 'assets/scenes/dune.svg?v=1', viewBox: [0, 0, 1344, 470],
      note: '原創剖面示意，非比例；小動物放大畫出。'},
    environment: [
      {chip: '雨會沖土', text: '雨水會沖走表層的土，細根密布的草才能把土粒抓住。', card: 'fibrous-roots'},
      {chip: '沙會掩埋', text: '沙粒不黏在一起，沙地上的植物可能被沙掩埋，也得在沙裡扎根。', card: 'beach-morning-glory'},
      {chip: '又鹹又乾', text: '海邊的沙地又鹹又乾，長在這裡的植物要耐鹽、耐旱。', card: 'beach-morning-glory'}
    ],
    highlights: [
      {card: 'fibrous-roots', title: '鬚根', line: '一叢細根密布在表土，把土粒抓住。', example: '芒草', point: 'dune-miscanthus', at: [150, 290]},
      {card: 'stolon', title: '匍匐莖', line: '莖貼著沙面爬，節上長根，被埋了還能長。', example: '馬鞍藤', point: 'dune-vine', at: [930, 196]},
      {card: 'antlion', title: '蟻獅', line: '在鬆沙挖漏斗坑，等小蟲滑下來。', point: 'dune-antlion', at: [540, 318]}
    ],
    sources: {}
  },
  'ecosystem-nearshore': {
    lead: '靠近海岸的清澈淺海，珊瑚的骨骼一層層堆成礁，礁縫裡住滿了動物。',
    art: {src: 'assets/scenes/nearshore.svg?v=1', viewBox: [0, 0, 1344, 470],
      note: '原創剖面示意，非比例；小動物放大畫出。'},
    environment: [
      {chip: '要有光', text: '造礁珊瑚體內的共生藻要靠光製造食物，所以海水要清，光才照得進去。', source: 'noaa-coral-water'},
      {chip: '要夠暖', text: '造礁珊瑚不耐冷，水溫低於約 18°C 就難以生長，多數在 23～29°C 長得最好。', source: 'noaa-coral-water'},
      {chip: '礁有縫隙', text: '骨骼堆成的礁有許多縫隙，成了魚、蝦和海膽的藏身處。', card: 'reef-building-coral'}
    ],
    highlights: [
      {card: 'reef-building-coral', title: '造礁石珊瑚', line: '分泌碳酸鈣骨骼，一層層累積成礁。', point: 'nearshore-stony-coral', at: [600, 200]},
      {card: 'diadema-sea-urchin', title: '海膽', line: '白天躲在礁縫露出長棘，夜裡出來刮藻。', example: '刺冠海膽', point: 'nearshore-diadema', at: [720, 372]},
      {card: 'indo-pacific-sergeant', title: '礁魚', line: '在礁面上方成群吃浮游動物和藻類。', example: '條紋豆娘魚', point: 'nearshore-sergeant', at: [1114, 244]}
    ],
    sources: {
      'noaa-coral-water': {name: 'NOAA｜珊瑚生活在什麼樣的水裡', url: 'https://oceanservice.noaa.gov/facts/coralwaters.html'}
    }
  },
  'ecosystem-ocean': {
    lead: '從有陽光的海面一路往下到漆黑的海床，水越深，光越少、水越冷。',
    art: {src: 'assets/scenes/ocean.svg?v=1', viewBox: [0, 0, 1344, 470],
      note: '原創剖面示意，深度大幅壓縮；小動物放大畫出。'},
    environment: [
      {chip: '200 公尺下很暗', text: '光很少能照到 200 公尺以下，再往下就無法行光合作用；超過 1,000 公尺完全沒有光。', source: 'noaa-light'},
      {chip: '深海約 4°C', text: '深海平均只有約 4°C，水壓約是地面大氣壓力的 40 到 110 多倍。', source: 'noaa-deep'},
      {chip: '食物從上沉下', text: '陽光照不到的深海很少能自己製造食物，多半靠上層沉下來的有機物。', card: 'marine-snow'}
    ],
    highlights: [
      {card: 'diatoms', title: '矽藻', line: '在有光的上層行光合作用，是食物的起點。', point: 'ocean-diatom', at: [930, 96]},
      {card: 'deep-sea-anglerfish', title: '發光的誘餌', line: '頭前的細菌會發光，把獵物引到嘴邊。', example: '深海鮟鱇魚', point: 'ocean-anglerfish', at: [540, 372]},
      {card: 'giant-tubeworm', title: '熱泉管蟲', line: '體內細菌用熱泉的硫化氫製造養分。', point: 'ocean-tubeworm', at: [1160, 330]}
    ],
    sources: {
      'noaa-light': {name: 'NOAA｜光在海裡能照多深', url: 'https://oceanservice.noaa.gov/facts/light_travel.html'},
      'noaa-deep': {name: 'NOAA Ocean Exploration｜什麼是深海', url: 'https://oceanexplorer.noaa.gov/ocean-fact/deep-ocean/'}
    }
  },
  'ecosystem-broadleaf': {
    lead: '以闊葉樹為主的森林，樹冠、樹幹和落葉層各是一種生活空間。',
    art: {src: 'assets/scenes/broadleaf.svg?v=1', viewBox: [0, 0, 1344, 470],
      note: '原創剖面示意，非比例；小動物放大畫出。'},
    environment: [
      {chip: '山坡較低處', text: '沿山坡往上氣溫下降，能適應的樹種跟著改變；闊葉林多在較低、較溫暖的一段。', card: 'forest-vegetation-belt'},
      {chip: '潮濕多霧', text: '長在樹幹上的植物，水分來自雨水、霧氣和空氣中的濕氣。', card: 'epiphyte'},
      {chip: '坡向不同', text: '同一個高度，朝南和朝北的坡曬到的陽光不同，森林也可能不同。', card: 'slope-aspect'}
    ],
    highlights: [
      {card: 'cupule', title: '殼斗', line: '托住橡實的杯狀構造，橡實是動物的食物。', example: '青剛櫟', point: 'broadleaf-oak', at: [960, 110]},
      {card: 'epiphyte', title: '附生植物', line: '長在樹幹上，只借樹支撐，不吸樹的養分。', example: '山蘇花', point: 'broadleaf-fern', at: [560, 210]},
      {card: 'swinhoes-pheasant', title: '林下的雉類', line: '翻動落葉層找蚯蚓等小動物。', example: '藍腹鷴', point: 'broadleaf-swinhoe', at: [860, 296]}
    ],
    sources: {}
  },
  'ecosystem-mixed': {
    lead: '針葉樹和闊葉樹一起長的森林，同一片林子裡有兩種很不同的葉形。',
    art: {src: 'assets/scenes/mixed.svg?v=1', viewBox: [0, 0, 1344, 470],
      note: '原創剖面示意，非比例；小動物放大畫出。'},
    environment: [
      {chip: '兩類樹都多', text: '針葉樹和闊葉樹都占相當份量，才叫針闊葉混生林；要看整片林子，不能只看一棵樹。', card: 'forest-type'},
      {chip: '雲霧與坡向', text: '雲霧、坡向和地形會讓森林的組成不同。', card: 'forest-vegetation-belt'},
      {chip: '不是固定高度', text: '同一段海拔也可能出現不同林型，混生林不是固定夾在兩條帶之間的一層。', card: 'forest-type'}
    ],
    highlights: [
      {card: 'red-cypress', title: '鱗片狀的葉', line: '葉像小鱗片緊貼在扁平的小枝上。', example: '紅檜', point: 'mixed-cypress', at: [900, 110]},
      {card: 'taiwan-maple', title: '會變色的寬葉', line: '落葉的槭樹，秋冬轉紅或黃。', example: '臺灣紅榨槭', point: 'mixed-maple', at: [480, 240]},
      {card: 'mikado-pheasant', title: '林下的雉類', line: '在林下地面找嫩芽、果實和小蟲。', example: '帝雉', point: 'mixed-pheasant', at: [560, 300]}
    ],
    sources: {}
  },
  'ecosystem-conifer': {
    lead: '以針葉樹為主的森林，樹冠尖窄像高塔；在臺灣是山上最高處的一段森林。',
    art: {src: 'assets/scenes/conifer.svg?v=1', viewBox: [0, 0, 1344, 470],
      note: '原創剖面示意，非比例；小動物放大畫出。'},
    environment: [
      {chip: '又冷又高', text: '越往高處氣溫越低，生長季也越短。', card: 'treeline'},
      {chip: '林下多竹', text: '樹冠下常密生矮竹，一叢就能擴展成一大片。', card: 'bamboo'},
      {chip: '種子靠風', text: '毬果成熟時鱗片散開，許多針葉樹的種子帶翅，能隨風飄遠。', card: 'seed-cone'}
    ],
    highlights: [
      {card: 'seed-cone', title: '直立的毬果', line: '毬果朝上長，成熟後鱗片散落放出種子。', example: '臺灣冷杉', point: 'conifer-fir', at: [450, 110]},
      {card: 'rhizome', title: '地下莖', line: '竹子靠土裡的莖擴展，凍死了還能再長。', example: '玉山箭竹', point: 'conifer-bamboo', at: [880, 360]},
      {card: 'mikado-pheasant', title: '林下的雉類', line: '在林下地面找嫩芽、果實和小蟲。', example: '帝雉', point: 'conifer-pheasant', at: [880, 262]}
    ],
    sources: {}
  },
  'ecosystem-grass': {
    lead: '森林上方又冷又多風的開闊坡面，樹長不起來，地面由矮竹和灌叢覆蓋。',
    art: {src: 'assets/scenes/grass.svg?v=1', viewBox: [0, 0, 1344, 470],
      note: '原創剖面示意，非比例；小動物放大畫出。'},
    environment: [
      {chip: '過了林線', text: '越往高處，氣溫越低、風越強、生長季越短，樹木長不高也長不密。', card: 'treeline'},
      {chip: '寒風強光', text: '開闊的坡面沒有樹遮擋，植物直接面對寒風和強光。', card: 'yushan-rhododendron'},
      {chip: '生長季短', text: '高處生長季短，森林先變成矮樹和灌叢，再換成草坡。', card: 'treeline'}
    ],
    highlights: [
      {card: 'bamboo', title: '成片的矮竹', line: '地下莖橫向延伸，一叢擴成一大片。', example: '玉山箭竹', point: 'grass-bamboo', at: [700, 210]},
      {card: 'yushan-rhododendron', title: '耐風的灌木', line: '厚而硬的葉，在寒風強光中少失水。', example: '玉山杜鵑', point: 'grass-rhodo', at: [1060, 110]},
      {card: 'bird', title: '灌叢邊的鳥', line: '在灌叢邊的地面翻找昆蟲和果實。', example: '金翼白眉', point: 'grass-gold', at: [760, 160]}
    ],
    sources: {}
  },
  'ecosystem-ridge': {
    lead: '山頂附近裸露的岩石和碎石坡，風最強、土最薄，植物只能矮矮地貼著石頭長。',
    art: {src: 'assets/scenes/ridge.svg?v=1', viewBox: [0, 0, 1344, 470],
      note: '原創剖面示意，非比例；小動物放大畫出。'},
    environment: [
      {chip: '風最強', text: '風強又寒冷，矮而密的樹形比較能抵擋強風。', card: 'taiwan-juniper'},
      {chip: '土很薄', text: '岩縫和碎石間的土很薄，能扎根的植物很少。', card: 'taiwan-juniper'},
      {chip: '寒風強光', text: '寒風和強光下，植物要減少水分散失。', card: 'yushan-rhododendron'}
    ],
    highlights: [
      {card: 'taiwan-juniper', title: '貼地的針葉樹', line: '枝條沿地面伸展，矮而密能擋強風。', example: '玉山圓柏', point: 'ridge-juniper', at: [740, 100]},
      {card: 'yushan-rhododendron', title: '岩縫裡的灌木', line: '厚葉能減少水分散失。', example: '玉山杜鵑', point: 'ridge-rhodo', at: [540, 240]},
      {card: 'alpine-accentor', title: '岩石間的鳥', line: '在岩石間跳著覓食，夏天吃蟲。', example: '岩鷚', point: 'ridge-accentor', at: [1150, 190]}
    ],
    sources: {}
  }
};
