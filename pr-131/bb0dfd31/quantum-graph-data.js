const quantumGraph = {
  start: 'interference',
  // prerequisites:start 由 tools/build-concept-cards.py 從 data/concept-pages.json 產生，不要直接改。
  // Directed instructional dependencies, not the undirected exploration links below.
  prerequisites: {
    "interference": {"phase": "兩條不可區分路徑的相對相位決定振幅增強或抵消。", "born-rule": "先加振幅，再用大小平方把合成振幅換成偵測機率。"},
    "amplitude": {},
    "phase": {"amplitude": "先認得複數振幅，再比較它們的相對相位。"},
    "wave-function": {"amplitude": "位置波函數給的是不同位置的機率振幅。"},
    "measurement": {"interference": "先理解沒有路徑標記時如何形成條紋，才能比較加入標記後的變化。"},
    "de-broglie-wavelength": {},
    "electron-diffraction": {"de-broglie-wavelength": "電子動量決定波長，波長影響晶體繞射的角度。", "interference": "晶體不同位置散射的波要能相干相加，才會在特定方向出現峰值。"},
    "superposition": {"amplitude": "要分清楚疊加的是帶複數係數的振幅，不是直接相加機率。"},
    "born-rule": {"amplitude": "先知道測量結果對應的振幅，再取其絕對值平方。"},
    "probability-density": {"wave-function": "在位置表示中，對波函數取絕對值平方才得到位置機率密度。"},
    "normalization": {"probability-density": "先知道區間下的面積是機率，才看得出全域面積為何必須是 1。"},
    "expectation-value": {"probability-density": "計算平均位置時，用位置機率密度做加權。"},
    "uncertainty": {"wave-function": "同一個量子態有位置與動量兩種表示；比較的是同一態的兩個分布。", "expectation-value": "Δx 和 Δp 都是標準差，必須以各自的期望值為中心計算。"},
    "schrodinger-equation": {"wave-function": "先認得方程中描述的狀態 ψ。", "hamiltonian": "先認得方程右側的能量算符 Ĥ，才能知道什麼決定時間演化。"},
    "hamiltonian": {},
    "stationary-state": {"schrodinger-equation": "從定態方程找能量本徵態，再由含時方程讀出整體相位因子。"},
    "energy-levels": {"stationary-state": "先區分一個定態的能量與任意疊加態的能量測量結果。"},
    "infinite-well": {"stationary-state": "逐個求井內的定態，再用兩端 ψ＝0 篩出可能的能量。"},
    "finite-well": {"stationary-state": "束縛定態的能量決定井內振盪與井外衰減。", "boundary-matching": "井壁是有限的，要接合井內外的 ψ 和一階導數。"},
    "potential-barrier": {},
    "boundary-matching": {"schrodinger-equation": "要先有分段解，才知道界面兩邊要接起來的是什麼。"},
    "probability-current": {"probability-density": "機率密度描述量有多少，機率流描述它朝哪裡流；兩者不能互相取代。"},
    "tunneling": {"potential-barrier": "比較 E 和 V₀，辨認古典禁區，並分清障壁高度與寬度。", "schrodinger-equation": "用定態方程寫三區解；當 E < V₀，障壁內的解是指數型的。", "boundary-matching": "在有限障壁的兩個界面接合波函數和它的一階導數，求出透射振幅。", "probability-current": "用透射機率流除以入射機率流，才得到穿透率。"},
    "harmonic-oscillator": {"energy-levels": "先知道什麼是允許的能量，再比較為什麼這裡的相鄰能階等距。"},
    "spin": {},
    "stern-gerlach": {"spin": "先認得指定方向的自旋分量有離散結果，才能解讀銀原子的兩束落點。"},
    "qubit": {"superposition": "一個量子位元的純態可由兩個基底態疊加。", "born-rule": "兩個係數的絕對值平方，才是這組基底下的測量機率。"},
    "entanglement": {"qubit": "要先會寫單個量子位元，再判斷雙量子位元的純態能否拆成兩個單態的乘積。"}
  },
  // prerequisites:end
  // concepts:start 由 tools/build-concept-cards.py 從 data/concept-pages.json 產生，不要直接改。
  concepts: {
    "interference": {"title": "量子干涉", "card": "quantum-interference"},
    "amplitude": {"title": "機率振幅", "card": "quantum-amplitude", "aliases": ["概率振幅", "probability amplitude"]},
    "phase": {"title": "相位", "card": "quantum-phase"},
    "wave-function": {"title": "波函數", "card": "quantum-wave-function"},
    "measurement": {"title": "路徑標記與測量", "card": "quantum-measurement"},
    "de-broglie-wavelength": {"title": "德布羅意波長", "card": "quantum-de-broglie-wavelength"},
    "electron-diffraction": {"title": "電子繞射", "card": "quantum-electron-diffraction"},
    "superposition": {"title": "量子疊加", "card": "quantum-superposition"},
    "born-rule": {"title": "波恩規則", "card": "quantum-born-rule", "aliases": ["玻恩規則", "Born rule"]},
    "probability-density": {"title": "機率密度", "card": "math-probability-density"},
    "normalization": {"title": "正規化", "card": "quantum-normalization"},
    "expectation-value": {"title": "期望值", "card": "math-expectation-value"},
    "uncertainty": {"title": "海森堡不確定性原理", "card": "quantum-uncertainty"},
    "schrodinger-equation": {"title": "薛丁格方程", "card": "quantum-schrodinger-equation"},
    "hamiltonian": {"title": "哈密頓算符", "card": "quantum-hamiltonian"},
    "stationary-state": {"title": "定態", "card": "quantum-stationary-state"},
    "energy-levels": {"title": "離散能階", "card": "quantum-energy-levels"},
    "infinite-well": {"title": "無限深位能井", "card": "quantum-infinite-well"},
    "finite-well": {"title": "有限深位能井", "card": "quantum-finite-well"},
    "potential-barrier": {"title": "位能障壁", "card": "quantum-potential-barrier", "aliases": ["位能屏障", "potential barrier"]},
    "boundary-matching": {"title": "邊界條件", "card": "quantum-boundary-matching", "aliases": ["波函數接合", "matching conditions", "boundary conditions"]},
    "probability-current": {"title": "機率流", "card": "quantum-probability-current", "aliases": ["透射率", "機率通量", "probability current", "probability flux"]},
    "tunneling": {"title": "量子穿隧", "card": "quantum-tunneling"},
    "harmonic-oscillator": {"title": "量子簡諧振子", "card": "quantum-harmonic-oscillator"},
    "spin": {"title": "自旋", "card": "quantum-spin"},
    "stern-gerlach": {"title": "史登－革拉赫實驗", "card": "quantum-stern-gerlach"},
    "qubit": {"title": "量子位元", "card": "quantum-qubit"},
    "entanglement": {"title": "量子糾纏", "card": "quantum-entanglement", "aliases": ["量子纏結", "quantum entanglement"]}
  },
  // concepts:end
  relations: [
    {
      from: 'interference', to: 'amplitude',
      forward: '兩條路徑的振幅要怎麼合成，才能算出偵測機率？',
      reverse: '振幅相加的結果，會在螢幕上長成什麼樣？'
    },
    {
      from: 'interference', to: 'measurement',
      forward: '如果能分辨電子走哪條路，螢幕上的條紋會怎麼變？',
      reverse: '看不出電子走哪條路時，累積的落點是什麼樣？'
    },
    {
      from: 'amplitude', to: 'phase',
      forward: '大小一樣的兩個振幅，什麼時候會完全抵消？',
      reverse: '兩支箭頭合起來的長度，要怎麼換成偵測機率？'
    },
    {
      from: 'amplitude', to: 'wave-function',
      forward: '如果想算電子落在一段範圍內的機率，要怎麼做？',
      reverse: '兩條路徑通往同一個位置時，要怎麼合計它們的振幅？'
    },
    {
      from: 'interference', to: 'electron-diffraction',
      forward: '把雙縫換成晶體，還能從落點看出波動性嗎？',
      reverse: '逐顆送出的電子也能累積出條紋嗎？'
    },
    {
      from: 'electron-diffraction', to: 'de-broglie-wavelength',
      forward: '電子的波長和它的動量怎麼連在一起？',
      reverse: '怎麼用晶體檢驗電子的波長？'
    },
    {
      from: 'amplitude', to: 'superposition',
      forward: '如果把兩個量子態疊在一起，要怎麼表示？',
      reverse: '干涉時怎麼從兩個振幅算出一個結果的機率？'
    },
    {
      from: 'amplitude', to: 'born-rule',
      forward: '每種測量結果的振幅，怎麼換成對應機率？',
      reverse: '兩條不可區分的路徑到達同一點時，該怎麼算振幅？'
    },
    {
      from: 'wave-function', to: 'probability-density',
      forward: '知道波函數後，怎麼算粒子落在兩點之間的機率？',
      reverse: '機率密度是從波函數的哪個量算出來的？'
    },
    {
      from: 'probability-density', to: 'normalization',
      forward: '怎麼讓整條機率密度曲線下的總面積等於 1？',
      reverse: '正規化的波函數怎麼換成位置機率？'
    },
    {
      from: 'probability-density', to: 'expectation-value',
      forward: '知道整條密度曲線，怎麼算重複測量的位置平均？',
      reverse: '算平均位置前，要怎麼取得各位置的權重？'
    },
    {
      from: 'wave-function', to: 'uncertainty',
      forward: '波包在空間中越集中，動量分布會留下什麼限制？',
      reverse: '要從哪個函數算出位置分布？'
    },
    {
      from: 'wave-function', to: 'schrodinger-equation',
      forward: '波函數隨時間怎麼變，由哪個方程決定？',
      reverse: '解出波函數後，怎麼換成可比較的位置機率？'
    },
    {
      from: 'schrodinger-equation', to: 'hamiltonian',
      forward: '方程裡，哪一項把動能和位能一起帶進來？',
      reverse: '給定哈密頓算符後，怎麼描述狀態隨時間改變？'
    },
    {
      from: 'schrodinger-equation', to: 'stationary-state',
      forward: '有沒有波函數隨時間變化，位置分布卻維持原樣？',
      reverse: '怎麼用薛丁格方程找到能量本徵態？'
    },
    {
      from: 'stationary-state', to: 'infinite-well',
      forward: '把粒子鎖在盒子裡，定態的波形怎麼排？',
      reverse: '盒內某個能量態的落點分布會隨時間改變嗎？'
    },
    {
      from: 'infinite-well', to: 'energy-levels',
      forward: '兩端固定為零，為什麼只留下某些能量？',
      reverse: '哪個簡單模型能看出能量隨井寬怎麼變？'
    },
    {
      from: 'infinite-well', to: 'finite-well',
      forward: '把無限高的牆降下來，波函數會留在井內嗎？',
      reverse: '牆高趨向無限大時，井兩端的波函數會怎樣？'
    },
    {
      from: 'energy-levels', to: 'harmonic-oscillator',
      forward: '把平底盒子換成二次位能，相鄰能階還會越隔越開嗎？',
      reverse: '離散能階都是等距的嗎？'
    },
    {
      from: 'potential-barrier', to: 'tunneling',
      forward: '粒子能量比障壁低時，量子粒子仍可能通過嗎？',
      reverse: '哪兩個量決定障壁有多高、多厚？'
    },
    {
      from: 'finite-well', to: 'tunneling',
      forward: '如果衰減區的另一側還有可到達的空間，粒子可能出現在那裡嗎？',
      reverse: '什麼位能模型能先看清楚障壁區域的指數衰減？'
    },
    {
      from: 'measurement', to: 'born-rule',
      forward: '一旦選定要測量的基底，各種結果的機率怎麼求？',
      reverse: '在雙縫裡，改變能取得的路徑資訊會怎樣？'
    },
    {
      from: 'measurement', to: 'stern-gerlach',
      forward: '除了看螢幕位置，還有哪種實驗能把兩種測量結果分開？',
      reverse: '雙縫裝置怎麼把原本分不出的路徑變成可區分？'
    },
    {
      from: 'stern-gerlach', to: 'spin',
      forward: '用自旋分量來看，分出的兩束對應哪些值？',
      reverse: '怎麼把兩種角動量分量變成兩束可看見的粒子？'
    },
    {
      from: 'spin', to: 'qubit',
      forward: '兩個自旋測量結果怎麼用 0 和 1 表示？',
      reverse: '哪種粒子的內禀角動量提供兩個基底態？'
    },
    {
      from: 'superposition', to: 'qubit',
      forward: '最簡單的兩態系統，怎麼寫出它的疊加態？',
      reverse: '用什麼方式把幾個基底態寫成一個量子態？'
    },
    {
      from: 'qubit', to: 'entanglement',
      forward: '兩個量子位元什麼時候需要用一個共同的量子態描述？',
      reverse: '要看懂兩個量子位元的共同狀態，先怎麼描述一個？'
    }
  ]
};
