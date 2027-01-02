export const WORLD = {width: 1920, height: 820};

export const OBSERVATION_GROUPS = {
  plant:'植物', bird:'鳥類', mammal:'哺乳類', fish:'魚類',
  amphibian:'兩生類', reptile:'爬蟲類', invertebrate:'無脊椎動物', algae:'藻類', fungus:'真菌'
};
export const REPRESENTATIVE_LIMIT = 6;

export function representativeObservations(observations) {
  return observations.filter(item => item.featured === true).slice(0, REPRESENTATIVE_LIMIT);
}

export function observationSearchText(value) {
  return String(value ?? '').normalize('NFKC').toLowerCase().replaceAll('台','臺').replace(/\s/g,'');
}

// Rectangles use [left, top, width, height] in the shared SVG. The catalogue
// supplies the scene names, descriptions and routes.
export const SCENES = [
  {
    id:'ecosystem-alpine', label:'高山', point:[221,168], area:[127,62,341,300], compact:true,
    summary:'沿著山稜看，裸岩的石縫和開闊坡面的箭竹叢，各提供不同的生長空間。拉近比較枝葉貼著石面伸展的圓柏和成片的箭竹。'
  },
  {
    id:'ecosystem-forest', label:'森林', point:[516,329], area:[308,248,429,249], compact:true,
    summary:'沿山坡看樹冠的形狀，從高處尖窄的冷杉，到針葉樹與闊葉樹交錯的林區，再到較低處的圓闊樹冠。點進林子，還能找樹幹和地面上的生物。',
  },
  {
    id:'ecosystem-freshwater', label:'溪流', point:[650,523], area:[476,386,324,218],
    summary:'左側急瀨的水繞過溪石，帶出白色水花。中段的深潭顏色較暗，靠岸的淺水還看得見卵石。沿岸找找右側石塊之間的縫隙。',
    progressKey:'freshwater-discoveries',
    next:[['ecosystem-estuary','往下游看河口'], ['ecosystem-lake','比較湖泊與池塘']]
  },
  {
    id:'ecosystem-lake', label:'湖泊與池塘', point:[300,574], area:[121,461,322,201],
    summary:'先沿水面找香蒲、花嘴鴨和薄翅蜻蜓，再看水下的臺灣水韭與水蠆。圖中並列了不同濕地的例子。',
    progressKey:'lake-discoveries',
    next:[['ecosystem-freshwater','比較溪流']]
  },
  {
    id:'ecosystem-dune', label:'草坡與沙丘', point:[849,432], area:[733,375,274,154],
    summary:'左邊草坡上的芒草成叢生長，小雲雀在短草間活動。往右看鬆沙，馬鞍藤的莖貼著地面伸展，裸沙另有蟻獅挖出的漏斗。',
    progressKey:'dune-discoveries',
    next:[['ecosystem-estuary','往河口濕地']]
  },
  {
    id:'ecosystem-estuary', label:'河口', point:[1058,594], area:[905,449,287,202], compact:true,
    summary:'河水在這裡遇上海水。退潮後，紅樹林前露出泥灘。沿著泥灘上較細的水道，可以看到潮溝怎麼接上河口的主水道。',
    progressKey:'estuary-discoveries',
    next:[['ecosystem-freshwater','回上游看溪流'], ['ecosystem-coast','沿岸去岩岸潮間帶']]
  },
  {
    id:'ecosystem-coast', label:'岩岸潮間帶', point:[1206,472], area:[1091,446,257,167],
    summary:'退潮後，較高的岩面露出來，顏色較淺。往下看深色的濕岩，凹處的潮池還留著海水。藤壺、石蓴和笠螺各在哪一側？',
    progressKey:'coast-discoveries',
    next:[['ecosystem-estuary','回到河口'], ['ecosystem-nearshore','往近岸淺海']]
  },
  {
    id:'ecosystem-nearshore', label:'近岸淺海', point:[1367,568], area:[1245,479,277,200],
    summary:'沿礁坡找團塊狀的石珊瑚和分枝的海雞冠，再看看礁縫外露出的長棘。抬頭看礁面上方，身上有深色縱帶的小魚在水中活動。',
    progressKey:'coast-discoveries',
    next:[['ecosystem-coast','回岩岸潮間帶'], ['ecosystem-ocean','往深海']]
  },
  {
    id:'ecosystem-ocean', label:'海面到深海', compactLabel:'深海', point:[1686,672], area:[1490,496,422,299], compact:true,
    summary:'從上層水光往下看，海雪沉入暗處，鮟鱇魚頭前還有一點微光。圖中的矽藻與橈腳類經過放大，海床熱泉是全球海域的局部案例。',
    progressKey:'ocean-discoveries',
    next:[['ecosystem-nearshore','回近岸淺海']]
  },
  {
    id:'ecosystem-ridge', parent:'ecosystem-alpine', point:[270,127], area:[190,88,189,190],
    summary:'先找岩面和碎石間的空隙，再看玉山圓柏如何貼著石頭伸展。岩鷚出現在露出的岩面，金翼白眉畫在有植被的地方。',
    progressKey:'alpine-discoveries',
    next:[['ecosystem-alpine','回高山'], ['ecosystem-grass','比較箭竹草坡']]
  },
  {
    id:'ecosystem-grass', parent:'ecosystem-alpine', point:[391,271], area:[304,184,165,154],
    summary:'坡上密密相連的是玉山箭竹。靠近邊緣，還能找出玉山杜鵑和低伏的玉山圓柏。看一看金翼白眉靠近哪一種植被。',
    progressKey:'alpine-discoveries',
    next:[['ecosystem-alpine','回高山'], ['ecosystem-ridge','比較岩稜'], ['ecosystem-conifer','往針葉林']]
  },
  {
    id:'ecosystem-conifer', parent:'ecosystem-forest', point:[414,354], area:[318,263,177,176],
    summary:'先看冷杉的尖塔形樹冠，再把目光移到林下。箭竹叢、伸出的枝條和落葉間的空隙，分別提供不同的活動位置。',
    progressKey:'alpine-discoveries',
    next:[['ecosystem-forest','回森林'], ['ecosystem-mixed','往混生林']]
  },
  {
    id:'ecosystem-mixed', parent:'ecosystem-forest', point:[523,303], area:[445,272,162,172],
    summary:'尖長的針葉樹冠穿插在寬圓的闊葉樹冠之間。拉近比一比紅檜的扁平小枝和臺灣紅榨槭的寬葉，再到枝條和林地找金翼白眉與帝雉。',
    progressKey:'alpine-discoveries',
    next:[['ecosystem-forest','回森林'], ['ecosystem-conifer','往針葉林'], ['ecosystem-broadleaf','往闊葉林']]
  },
  {
    id:'ecosystem-broadleaf', parent:'ecosystem-forest', point:[672,354], area:[535,281,200,208],
    summary:'從青剛櫟和樟樹的葉片看起，再沿枝條找赤腹松鼠和臺灣獼猴。樹幹上的山蘇花與林地上的藍腹鷴，也各有活動空間。',
    progressKey:'broadleaf-discoveries',
    next:[['ecosystem-forest','回森林'], ['ecosystem-mixed','比較混生林'], ['ecosystem-freshwater','往溪流']]
  }
];

export const MOUNTAIN_TO_SEA = [
  {scene:'ecosystem-grass', prompt:'先找成片的箭竹，再看靠岩石生長的玉山圓柏。兩種植物的枝葉各往哪裡伸？'},
  {scene:'ecosystem-freshwater', prompt:'找有白色水花的急瀨和較平靜的深潭。魚和石蠶蛾各在哪裡？'},
  {scene:'ecosystem-estuary', prompt:'順著潮溝找露出的泥灘。哪些生物沿著水邊活動？'},
  {scene:'ecosystem-coast', prompt:'在露出的岩面和潮池找生物。水退了，哪裡還留著水？'},
  {scene:'ecosystem-nearshore', prompt:'先找礁面上的兩種珊瑚和礁縫邊的長棘，再抬頭找在水中活動的魚群。'},
  {scene:'ecosystem-ocean', prompt:'從海面看到海床。矽藻、鮟鱇魚和熱泉管蟲各出現在哪一層？'}
];

// Positions are fractions of the scene rectangle. A placement references a
// shared card and may use a different label for the animal or plant itself.
// "point" retains the observation ID used by the legacy scene and article routes.
// Set featured:true to give a placement priority, or featured:false to keep it in the full list.
export const OBSERVATIONS = [
  {id:'ridge-juniper', scene:'ecosystem-ridge', point:'juniper', card:'taiwan-juniper', label:'玉山圓柏', cue:'左側石面上低伏的枝葉', art:'juniper', at:[.206,.647], size:[52,35], zoom:2.7, above:true, featured:true},
  {id:'ridge-rhodo', scene:'ecosystem-ridge', point:'rhodo', card:'yushan-rhododendron', label:'玉山杜鵑', cue:'右側石縫的低矮灌叢', art:'rhodo', at:[.762,.526], size:[45,35], zoom:2.7, above:true, featured:true},
  {id:'ridge-accentor', scene:'ecosystem-ridge', point:'accentor', card:'alpine-accentor', label:'岩鷚', cue:'靠近山脊的露岩', art:'accentor', at:[.508,.279], size:[39,29], zoom:2.7, above:true, featured:true},
  {id:'ridge-gold', scene:'ecosystem-ridge', point:'gold', card:'bird', label:'金翼白眉', cue:'坡下有植物遮蔽處', art:'gold-wing', at:[.561,.8], size:[40,31], zoom:2.7, featured:true},
  {id:'grass-bamboo', scene:'ecosystem-grass', point:'bamboo', card:'bamboo', label:'玉山箭竹', cue:'左側成片的竹葉', art:'mountain-bamboo', at:[.291,.35], size:[48,44], zoom:2.7, above:true, featured:true},
  {id:'grass-gold', scene:'ecosystem-grass', point:'gold', card:'bird', label:'金翼白眉', cue:'開闊坡面邊緣', art:'gold-wing', at:[.29,.662], size:[39,29], zoom:2.7, featured:true},
  {id:'grass-rhodo', scene:'ecosystem-grass', point:'rhodo', card:'yushan-rhododendron', label:'玉山杜鵑', cue:'草叢間的花與闊葉', art:'rhodo', at:[.685,.735], size:[41,33], zoom:2.7, featured:true},
  {id:'grass-juniper', scene:'ecosystem-grass', point:'juniper', card:'taiwan-juniper', label:'玉山圓柏', cue:'上緣靠岩石的枝條', art:'juniper', at:[.685,.383], size:[46,30], zoom:2.7, above:true, featured:true},
  {id:'conifer-fir', scene:'ecosystem-conifer', point:'fir', card:'taiwan-fir', label:'臺灣冷杉', cue:'枝條上的針葉與直立毬果', art:'fir-sprig', at:[.228,.315], size:[51,46], zoom:2.7, above:true, featured:true},
  {id:'conifer-bamboo', scene:'ecosystem-conifer', point:'bamboo', card:'bamboo', label:'玉山箭竹', cue:'冷杉樹冠下的竹叢', art:'mountain-bamboo', at:[.275,.656], size:[43,36], zoom:2.7, featured:true},
  {id:'conifer-pheasant', scene:'ecosystem-conifer', point:'pheasant', card:'mikado-pheasant', label:'帝雉', cue:'右側林下的開口', art:'mikado', at:[.762,.74], size:[52,32], zoom:2.7, featured:true},
  {id:'conifer-gold', scene:'ecosystem-conifer', point:'gold', card:'bird', label:'金翼白眉', cue:'林緣伸出的枝條', art:'gold-wing', at:[.695,.403], size:[39,29], zoom:2.7, above:true, featured:true},
  {id:'mixed-cypress', scene:'ecosystem-mixed', point:'cypress', card:'red-cypress', label:'紅檜', cue:'左側扁平小枝的鱗片葉', art:'cypress-sprig', at:[.23,.301], size:[51,43], zoom:2.7, above:true, featured:true},
  {id:'mixed-maple', scene:'ecosystem-mixed', point:'maple', card:'taiwan-maple', label:'臺灣紅榨槭', cue:'右側有淺裂口的寬葉', art:'maple-leaf', at:[.7,.301], size:[45,44], zoom:2.7, above:true, featured:true},
  {id:'mixed-pheasant', scene:'ecosystem-mixed', point:'pheasant', card:'mikado-pheasant', label:'帝雉', cue:'左側林地的落葉間', art:'mikado', at:[.23,.762], size:[52,32], zoom:2.7, featured:true},
  {id:'mixed-gold', scene:'ecosystem-mixed', point:'gold', card:'bird', label:'金翼白眉', cue:'林緣的低枝', art:'gold-wing', at:[.73,.726], size:[38,29], zoom:2.7, featured:true},
  {id:'broadleaf-oak', scene:'ecosystem-broadleaf', point:'oak', card:'ring-cupped-oak', label:'青剛櫟', cue:'左上樹冠的葉與橡實', art:'oak', at:[.176,.212], size:[42,39], zoom:2.7, above:true, featured:true},
  {id:'broadleaf-squirrel', scene:'ecosystem-broadleaf', point:'squirrel', card:'pallas-squirrel', label:'赤腹松鼠', cue:'樹冠間較高的橫枝', art:'squirrel', at:[.655,.207], size:[45,42], zoom:2.7, above:true, featured:true},
  {id:'broadleaf-camphor', scene:'ecosystem-broadleaf', point:'camphor', card:'camphor-tree', label:'樟樹', cue:'左側枝葉基部的三條脈', art:'camphor-leaf', at:[.196,.534], size:[41,38], zoom:2.7, above:true, featured:true},
  {id:'broadleaf-macaque', scene:'ecosystem-broadleaf', point:'macaque', card:'formosan-macaque', label:'臺灣獼猴', cue:'右側較粗的枝條', art:'macaque', at:[.715,.543], size:[48,42], zoom:2.7, above:true, featured:true},
  {id:'broadleaf-fern', scene:'ecosystem-broadleaf', point:'fern', card:'bird-nest-fern-antiquum', label:'山蘇花', cue:'低處樹幹上的長帶狀葉', art:'fern', at:[.29,.837], size:[47,43], zoom:2.7, above:true, featured:true},
  {id:'broadleaf-swinhoe', scene:'ecosystem-broadleaf', point:'swinhoe', card:'swinhoes-pheasant', label:'藍腹鷴', cue:'右側林地上的落葉', art:'swinhoe', at:[.765,.88], size:[54,37], zoom:2.7, above:true, featured:true},
  {id:'stream-alder', scene:'ecosystem-freshwater', point:'alder', card:'formosan-alder', label:'臺灣赤楊', cue:'溪岸的樹', art:'alder', at:[.112,.207], size:[48,52], zoom:2.7, above:true, featured:true},
  {id:'stream-dipper', scene:'ecosystem-freshwater', point:'dipper', card:'brown-dipper', label:'河烏', cue:'急瀨旁的溪石', art:'dipper', at:[.286,.331], size:[32,24], zoom:2.7, above:true, featured:true},
  {id:'stream-salmon', scene:'ecosystem-freshwater', point:'salmon', card:'formosan-landlocked-salmon', label:'櫻花鉤吻鮭', cue:'深潭裡', art:'salmon', at:[.475,.568], size:[50,26], zoom:2.7, above:true, featured:true},
  {id:'stream-caddis', scene:'ecosystem-freshwater', point:'caddis', card:'caddisfly-larva', label:'石蠶蛾幼蟲', cue:'右側石縫旁，管口露出的頭與足', art:'caddis', at:[.745,.642], size:[54,22], zoom:2.7, featured:true},
  {id:'lake-cattail', scene:'ecosystem-lake', point:'cattail', card:'cattail', label:'香蒲', cue:'左岸露出水面的長葉', art:'cattail', at:[.149,.328], size:[50,48], zoom:2.7, above:true, featured:true},
  {id:'lake-duck', scene:'ecosystem-lake', point:'duck', card:'eastern-spot-billed-duck', label:'花嘴鴨', cue:'湖中央的水面', art:'spot-billed-duck', at:[.497,.333], size:[57,35], zoom:2.7, above:true, featured:true},
  {id:'lake-dragonfly', scene:'ecosystem-lake', point:'dragonfly', card:'wandering-glider', label:'薄翅蜻蜓', cue:'右岸近景的細枝', art:'dragonfly', at:[.823,.428], size:[59,42], zoom:2.7, above:true, featured:true},
  {id:'lake-quillwort', scene:'ecosystem-lake', point:'quillwort', card:'taiwan-quillwort', label:'臺灣水韭', cue:'水線下、底泥上的細葉叢', art:'taiwan-quillwort', at:[.316,.662], size:[49,48], zoom:2.7, featured:true},
  {id:'lake-dragonfly-nymph', scene:'ecosystem-lake', point:'dragonfly-nymph', card:'dragonfly-nymph', label:'蜻蜓水蠆', cue:'右側水下的六足若蟲（放大）', art:'dragonfly-nymph', at:[.695,.673], size:[51,34], zoom:2.7, featured:true},
  {id:'lake-moorhen', scene:'ecosystem-lake', point:'moorhen', card:'common-moorhen', label:'紅冠水雞', cue:'左岸長葉旁的水面', art:'moorhen', at:[.244,.475], size:[37,27], zoom:2.7, featured:true},
  {id:'lake-pond-lily', scene:'ecosystem-lake', point:'pond-lily', card:'taiwan-pond-lily', label:'臺灣萍蓬草', cue:'中央近岸平貼水面的葉', art:'pond-lily', at:[.533,.477], size:[52,28], zoom:2.7, featured:false},
  {id:'lake-little-egret', scene:'ecosystem-lake', point:'little-egret', card:'little-egret', label:'小白鷺', cue:'右岸接近水面的淺處', art:'little-egret', at:[.784,.354], size:[39,51], zoom:2.7, featured:false},
  {id:'dune-miscanthus', scene:'ecosystem-dune', point:'miscanthus', card:'miscanthus', label:'芒草', cue:'左邊的開闊草坡', art:'miscanthus', at:[.189,.357], size:[54,56], zoom:2.7, above:true, featured:true},
  {id:'dune-lark', scene:'ecosystem-dune', point:'lark', card:'oriental-skylark', label:'小雲雀', cue:'草坡的低草之間', art:'skylark', at:[.346,.604], size:[40,35], zoom:2.7, above:true, featured:true},
  {id:'dune-vine', scene:'ecosystem-dune', point:'vine', card:'beach-morning-glory', label:'馬鞍藤', cue:'貼著沙面伸展的莖', art:'beach-vine', at:[.635,.649], size:[64,36], zoom:2.7, above:true, featured:true},
  {id:'dune-antlion', scene:'ecosystem-dune', point:'antlion', card:'antlion', label:'蟻獅', cue:'鬆沙上的蟻蛉幼蟲（放大）', art:'antlion-larva', at:[.9,.76], size:[43,28], zoom:2.7, above:true, featured:true},
  {id:'estuary-kandelia', scene:'ecosystem-estuary', point:'mangrove', card:'kandelia-obovata', label:'水筆仔', cue:'紅樹林枝頭成對的葉片', art:'kandelia', at:[.21,.327], size:[48,53], zoom:2.7, above:true, featured:true},
  {id:'estuary-crab', scene:'ecosystem-estuary', point:'crab', card:'fiddler-crab', label:'招潮蟹', cue:'泥灘上的洞口附近', art:'fiddler-crab', at:[.394,.728], size:[41,28], zoom:2.7, featured:true},
  {id:'estuary-mudskipper', scene:'ecosystem-estuary', point:'mudskipper', card:'mudskipper', label:'彈塗魚', cue:'潮溝旁的濕泥', art:'mudskipper', at:[.648,.693], size:[46,25], zoom:2.7, above:true, featured:true},
  {id:'estuary-spoonbill', scene:'ecosystem-estuary', point:'spoonbill', card:'black-faced-spoonbill', label:'黑面琵鷺', cue:'退潮後留下的淺水', art:'spoonbill', at:[.794,.465], size:[41,41], zoom:2.7, above:true, featured:true},
  {id:'estuary-little-egret', scene:'ecosystem-estuary', point:'little-egret', card:'little-egret', label:'小白鷺', cue:'潮溝中貼近泥灘的淺水', art:'little-egret', at:[.751,.607], size:[38,50], zoom:2.7, featured:false},
  {id:'estuary-kentish-plover', scene:'ecosystem-estuary', point:'kentish-plover', card:'kentish-plover', label:'東方環頸鴴', cue:'中央潮溝前方露出的泥面', art:'kentish-plover', at:[.525,.877], size:[32,24], zoom:2.7, above:true, featured:true},
  {id:'coast-barnacle', scene:'ecosystem-coast', point:'barnacle', card:'barnacle', label:'藤壺', cue:'露出岩面的殼口', art:'barnacle', at:[.374,.395], size:[36,24], zoom:2.7, above:true, featured:true},
  {id:'coast-ulva', scene:'ecosystem-coast', point:'ulva', card:'ulva', label:'石蓴', cue:'潮池裡的綠色薄片', art:'ulva', at:[.505,.544], size:[34,25], zoom:2.7, featured:true},
  {id:'coast-limpet', scene:'ecosystem-coast', point:'limpet', card:'limpet', label:'笠螺', cue:'潮池外側的濕岩', art:'limpet', at:[.689,.605], size:[31,21], zoom:2.7, above:true, featured:true},
  {id:'nearshore-stony-coral', scene:'ecosystem-nearshore', point:'stony-coral', card:'reef-building-coral', label:'石珊瑚', cue:'左側礁面的圓形團塊', art:'massive-coral', at:[.152,.475], size:[44,29], zoom:2.7, featured:true},
  {id:'nearshore-coral', scene:'ecosystem-nearshore', point:'coral', card:'soft-coral', label:'海雞冠', cue:'中央礁面上的紅色分枝', art:'soft-coral', at:[.412,.63], size:[62,56], zoom:2.7, above:true, featured:true},
  {id:'nearshore-diadema', scene:'ecosystem-nearshore', point:'diadema', card:'diadema-sea-urchin', label:'刺冠海膽', cue:'礁坡凹處露出的黑棘', art:'diadema-urchin', at:[.55,.825], size:[42,34], zoom:2.7, featured:true},
  {id:'nearshore-sergeant', scene:'ecosystem-nearshore', point:'sergeant', card:'indo-pacific-sergeant', label:'條紋豆娘魚', cue:'礁面上方的帶紋魚群', art:'sergeant-school', at:[.719,.318], size:[69,43], zoom:2.7, above:true, featured:true},
  // The ocean camera fits the full water column, so its pins appear at a lower zoom.
  {id:'ocean-diatom', scene:'ecosystem-ocean', point:'diatom', card:'diatoms', label:'矽藻', cue:'有光的上層（放大）', art:'diatom', at:[.27,.152], size:[67,54], zoom:2.35, featured:true},
  {id:'ocean-copepod', scene:'ecosystem-ocean', point:'copepod', card:'copepods', label:'橈腳類', cue:'有光的上層（放大）', art:'copepod', at:[.706,.167], size:[67,54], zoom:2.35, featured:true},
  {id:'ocean-anglerfish', scene:'ecosystem-ocean', point:'angler', card:'deep-sea-anglerfish', label:'深海鮟鱇魚', cue:'幽暗的深海水層', art:'anglerfish', at:[.28,.584], size:[83,53], zoom:2.35, featured:true},
  {id:'ocean-tubeworm', scene:'ecosystem-ocean', point:'worm', card:'giant-tubeworm', label:'熱泉管蟲', cue:'局部熱泉旁的海床', art:'tubeworm', at:[.756,.84], size:[74,65], zoom:2.35, above:true, featured:true}
];

export const sceneById = new Map(SCENES.map(scene => [scene.id, scene]));

export function observationPoint(observation) {
  const [x, y, width, height] = sceneById.get(observation.scene).area;
  return [x + width * observation.at[0], y + height * observation.at[1]];
}
