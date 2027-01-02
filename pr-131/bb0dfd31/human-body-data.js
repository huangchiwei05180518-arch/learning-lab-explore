export const ORGANS = {
  heart: {
    name: '心臟', position: '胸腔中央偏左，位在左右兩肺之間。',
    summary: '右心把血液送往肺，左心把從肺回來的血液送往全身。',
    color: 0xc56c75, article: 'human-circulation.html#two-pumps', card: 'heart-valves'
  },
  lungs: {
    name: '肺', position: '左右各一，心臟位在兩肺之間。',
    summary: '血流經肺泡周圍時取得氧氣，並把二氧化碳交給肺泡。',
    color: 0xc08e92, article: 'human-circulation.html#lung-exchange', card: 'pulmonary-circuit'
  },
  'pulmonary-arteries': {
    name: '肺動脈', position: '從右心室出發，分向左右兩肺。',
    summary: '把含氧較低的血送到肺。用「離開心臟」判斷它是動脈。',
    color: 0x6e9aca, article: 'human-circulation.html#arteries-veins', card: 'pulmonary-circuit'
  },
  'pulmonary-veins': {
    name: '肺靜脈', position: '從左右肺通往左心房，在心臟較靠後的一側。',
    summary: '把剛在肺取得氧氣的血帶回左心房。',
    color: 0xe2948a, article: 'human-circulation.html#arteries-veins', card: 'pulmonary-circuit'
  },
  aorta: {
    name: '主動脈與分支', position: '起自左心室，向上彎成主動脈弓，再沿脊柱前方往下。',
    summary: '把血送向頭、手臂、軀幹與腿。圖中呈現幾條主要分支。',
    color: 0xd17b72, article: 'human-circulation.html#two-pumps', card: 'pulmonary-circuit'
  },
  'vena-cava': {
    name: '腔靜脈與回流血管', position: '上、下腔靜脈從上下兩個方向接進右心房。',
    summary: '收集各部位回流的血，送進右心房。',
    color: 0x728eb9, article: 'human-circulation.html#two-pumps', card: 'heart-valves'
  },
  esophagus: {
    name: '食道', position: '從咽下方沿胸腔往下，穿過橫膈接到胃。',
    summary: '管壁的肌肉依序收縮，把吞下的食團推向胃。',
    color: 0xdd9b92, article: 'human-digestion.html#swallow', card: 'gut-peristalsis'
  },
  stomach: {
    name: '胃', position: '在橫膈下方，主要位於左上腹。',
    summary: '暫存吞下的食物，也把食物攪拌成較稠的食糜，分批送進小腸。',
    color: 0xe4896e, article: 'human-digestion.html#stomach', card: 'gut-peristalsis'
  },
  'small-intestine': {
    name: '小腸', position: '從胃的出口開始，彎曲盤繞在腹腔。圖中顯示十二指腸與空腸。',
    summary: '完成大部分消化，也吸收大部分可利用的養分。',
    color: 0xf0ba8b, article: 'human-digestion.html#small-intestine', card: 'intestinal-villi'
  },
  'large-intestine': {
    name: '大腸', position: '圖中的結腸沿著小腸外側圍成一圈，包含升、橫、降與乙狀結腸。',
    summary: '回收剩餘的一部分水分和鹽分，內容物逐漸形成糞便。',
    color: 0xaa7766, article: 'human-digestion.html#large-intestine', card: 'intestinal-villi'
  }
};

export const SYSTEMS = {
  all: {
    name: '全身總覽',
    parts: ['heart', 'lungs', 'aorta', 'vena-cava', 'esophagus', 'stomach', 'small-intestine', 'large-intestine']
  },
  circulation: {
    name: '血液循環',
    model: 'model-circulation.glb',
    parts: ['heart', 'lungs', 'pulmonary-arteries', 'pulmonary-veins', 'aorta', 'vena-cava']
  },
  digestion: {
    name: '消化系統',
    model: 'model-digestion.glb',
    parts: ['esophagus', 'stomach', 'small-intestine', 'large-intestine']
  }
};

export const BLOOD_ROUTE = [
  {
    label: '到肺',
    title: '右心送血到肺',
    text: '右心房收到全身回來的血。血流進右心室，再經肺動脈被送到肺。',
    color: 0x92c7ff, organ: 'pulmonary-arteries', view: 'chest',
    // This route follows one right-lung branch and one leg branch to show direction.
    points: [[-.019,1.307,.033],[.015,1.274,.054],[.026,1.316,.05],[.027,1.344,.04],[.021,1.347,.014],[-.017,1.34,-.002],[-.044,1.345,-.019],[-.074,1.352,-.028],[-.088,1.352,-.024]]
  }, {
    label: '回左心',
    title: '肺裡的血回到左心',
    text: '血在肺泡周圍的微血管取得氧氣，沿肺靜脈回到左心房，再進入左心室。',
    color: 0xffa395, organ: 'pulmonary-veins', view: 'chest',
    points: [[-.088,1.352,-.024],[-.066,1.335,-.018],[-.039,1.32,-.008],[-.016,1.311,-.007],[.016,1.301,.002],[.037,1.285,.022],[.054,1.262,.047]]
  }, {
    label: '到全身',
    title: '左心送血到全身',
    text: '左心室把血送進主動脈。圖上沿著一條通往腿部的分支，代表血走向組織。',
    color: 0xffa395, organ: 'aorta', view: 'full',
    points: [[.054,1.262,.047],[.017,1.315,.023],[.017,1.359,.025],[.012,1.384,.008],[.014,1.359,-.029],[.011,1.288,-.033],[.006,1.204,-.007],[.007,1.127,.017],[.006,1.039,.026],[.022,.983,.012],[.046,.917,.035],[.057,.818,.025],[.065,.699,.005],[.054,.603,-.014]]
  }, {
    label: '回右心',
    title: '全身的血回到右心',
    text: '血在組織的微血管交出氧氣後，沿靜脈回流。圖上沿下腔靜脈回到右心房，接回出發點。',
    color: 0x92c7ff, organ: 'vena-cava', view: 'full',
    points: [[.054,.603,-.014],[.05,.666,-.002],[.049,.806,.025],[.037,.896,.04],[.02,.982,.017],[.005,1.019,.023],[-.008,1.057,.023],[-.012,1.173,.016],[-.013,1.242,.017],[-.019,1.307,.033]]
  }
];

export const BODY_GUIDES = {
  circulation: {
    title: '跟著血液走一圈',
    steps: BLOOD_ROUTE,
    durations: [4500, 4500, 5300, 5300],
    instructions: '箭頭標示這一步的血流方向。播放時，亮點會沿著血管移動。',
    note: '示意路線經過一側肺和一條通往腿部的分支。'
  },
  digestion: {
    title: '跟著食物走一趟',
    instructions: '亮起的是這一步的器官。可以旋轉模型，看看它和前後兩段的位置。',
    steps: [
      {
        organ: 'esophagus',
        title: '食道把食團推向胃',
        text: '吞下一口吐司後，食團進入食道。管壁的肌肉一段接一段收縮，把食團往胃推。'
      }, {
        organ: 'stomach',
        title: '胃把食物攪成食糜',
        text: '胃把食物和胃液混在一起，攪成半流質的食糜，再分批送進小腸。'
      }, {
        organ: 'small-intestine',
        title: '小腸繼續消化並吸收養分',
        text: '吐司裡的澱粉逐步被分解成葡萄糖。葡萄糖穿過小腸壁，進入血液。'
      }, {
        organ: 'large-intestine',
        title: '大腸回收部分水分',
        text: '剩下的內容物進入大腸。大腸吸收其中一部分水分和鹽分，內容物逐漸成形。'
      }
    ]
  }
};
