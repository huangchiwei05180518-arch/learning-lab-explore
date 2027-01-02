/* 生態場景的平面頁內容。規範：.agents/skills/knowledge-lab-content/SKILL.md 第十二節。
 * 每個場景：lead（一句話說這裡是什麼）、environment（2–3 個關鍵條件）、
 * highlights（3–5 個重點，各連到一張知識卡）、sources（環境條件的來源）。
 * 重點的來源取自它連到的知識卡，畫面上會自動合併列出。
 * art：'life:<id>' 用 assets/ecology-profile-life.svg 的生物圖示，'guide:<id>' 用 assets/scene-guide-art.svg。
 * 內容寫通用的原理；臺灣的物種只放在 example（實地例子）。 */
window.ecologySceneGuides = {
  'ecosystem-estuary': {
    lead: '河水和海水在這裡交會，潮水每天漲退，退潮後露出大片軟泥。',
    environment: [
      {label: '鹽度', text: '淡水和海水在這裡混合。鹽度會隨潮汐和天氣改變，一天之內就可能不同。', source: 'noaa-estuary'},
      {label: '潮汐', text: '漲潮時水淹過泥灘，退潮時泥灘和潮溝露出來，生物能活動的位置跟著改變。', source: 'noaa-estuary'},
      {label: '泥', text: '泥又細又泡著水，縫隙裡幾乎沒有氧氣，埋在泥裡的根很難呼吸。', card: 'roots'}
    ],
    highlights: [
      {card: 'roots', title: '呼吸根', art: 'guide:pneumatophore', example: '海茄苳',
        text: '有些紅樹林植物從地下的根長出向上的小根。露出泥面的部分吸進空氣，再送到埋在泥裡的根。'},
      {card: 'vivipary', title: '胎生苗', art: 'life:kandelia', example: '水筆仔', also: ['kandelia-obovata'],
        text: '種子還連在母株上就發芽，掉下來時已是一株幼苗，可以插進附近的泥裡，也能隨潮水漂到別處。'},
      {card: 'fiddler-crab', title: '招潮蟹', art: 'life:fiddler-crab',
        text: '退潮後出洞，用小螯把表層泥沙送進口中，濾出藻類和碎屑，吐出一顆顆小泥球。'},
      {card: 'mudskipper', title: '彈塗魚', art: 'life:mudskipper',
        text: '能離開水，用胸鰭撐起身體在濕泥上前進。牠要待在潮濕的地方，靠鰓腔裡含的水和濕潤的皮膚交換氣體。'},
      {card: 'black-faced-spoonbill', title: '跟著潮水覓食的水鳥', art: 'life:spoonbill', example: '黑面琵鷺、東方環頸鴴',
        also: ['kentish-plover'],
        text: '琵鷺把微張的喙伸進淺水左右掃動，碰到魚蝦就合起，靠的是觸覺；鴴快走幾步再停下，看見泥面的小動物才啄起。'}
    ],
    sources: {
      'noaa-estuary': {name: 'NOAA｜什麼是河口（鹽度與潮汐）', url: 'https://oceanservice.noaa.gov/education/tutorial_estuaries/est01_whatis.html'}
    }
  },
  'ecosystem-coast': {
    lead: '岩石海岸上，高潮線和低潮線之間的岩面，每天輪流被海水淹沒、又露出來。',
    environment: [
      {label: '潮汐', text: '越靠高處的岩面露出越久。生物常依耐乾的程度，由上到下分層生活。', card: 'intertidal-zone'},
      {label: '乾與熱', text: '退潮後，露出的岩面可能變乾、變熱，也可能被雨淋到淡水。', card: 'intertidal-zone'},
      {label: '浪', text: '漲潮時浪直接打上岩面，生物得固定住或抓牢岩石。', card: 'intertidal-zone'}
    ],
    highlights: [
      {card: 'tide-pool', title: '潮池', art: 'guide:tide-pool',
        text: '退潮後，岩石凹處留住海水。生物能繼續泡在水裡，但池水少又和外海隔開，日曬時水溫升高、溶氧下降。'},
      {card: 'barnacle', title: '藤壺', art: 'life:barnacle',
        text: '幼體找到岩面就分泌黏著物固定，從此不再移動。退潮時殼板合攏把水封在殼內，浸水時才伸出蔓足攔食。'},
      {card: 'limpet', title: '笠螺', art: 'life:limpet',
        text: '足像吸盤一樣貼住岩石。退潮時把殼壓緊岩面，減少水分流失；用帶細齒的齒舌刮食岩面的藻膜。'},
      {card: 'ulva', title: '石蓴', art: 'life:ulva',
        text: '鮮綠色的薄片綠藻，靠基部的固著器附在岩石上。它長得快，養分多的水域可能大量繁生。'}
    ],
    sources: {}
  },
  'ecosystem-freshwater': {
    lead: '山裡的溪水沿著坡往下流，急流和深潭輪流出現，水冷又流得快。',
    environment: [
      {label: '水流', text: '淺瀨水淺流急，深潭水深流緩，兩種溪段沿著溪交替出現。', source: 'usgs-pool-riffle'},
      {label: '氧氣', text: '冷水能溶進較多氧氣；流得快的山溪，水裡的溶氧通常也多。', source: 'usgs-oxygen'},
      {label: '溪床', text: '石塊和石縫擋住急流，水生昆蟲附在這裡，有的做護管，有的結網。', card: 'caddisfly-larva'}
    ],
    highlights: [
      {card: 'caddisfly-larva', title: '石蠶蛾幼蟲', art: 'life:caddis',
        text: '許多種類用絲把砂粒、小石黏成護管，藏住柔軟的腹部。牠們吃藻類和碎屑，也是魚和鳥的食物。'},
      {card: 'brown-dipper', title: '會潛水的鳴禽', art: 'life:dipper', example: '河烏',
        text: '潛進急流，用翅膀划水、用腳抓住石頭，在水底找水生昆蟲的幼蟲。'},
      {card: 'formosan-landlocked-salmon', title: '冷水溪流的魚', art: 'life:salmon', example: '櫻花鉤吻鮭，一生都在淡水度過的鮭魚',
        text: '有些魚只住在水溫低、溶氧高又清澈的溪段，秋天在礫石底的淺灘築巢產卵。'},
      {card: 'formosan-alder', title: '溪岸的先驅樹', art: 'life:alder', example: '臺灣赤楊',
        text: '根上有共生的根瘤，能把空氣中的氮轉成養分，所以在養分少的河灘和崩塌地也能先長起來。'}
    ],
    sources: {
      'usgs-pool-riffle': {name: 'USGS｜深潭、淺瀨與平瀨的水流和河床（PDF）', url: 'https://pubs.usgs.gov/of/1993/0408/report.pdf'},
      'usgs-oxygen': {name: 'USGS｜溶氧與水', url: 'https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water'}
    }
  }
};
