const quantumGraph = {
  start: 'interference',
  // Directed instructional dependencies, not the undirected exploration links below.
  prerequisites: {
    interference: {phase:'兩條不可區分路徑的相對相位決定振幅增強或抵消。','born-rule':'先加振幅，再用大小平方把合成振幅換成偵測機率。'},
    amplitude: {},
    phase: {amplitude:'先認得複數振幅，再比較它們的相對相位。'},
    'wave-function': {amplitude:'位置波函數給的是不同位置的機率振幅。'},
    measurement: {interference:'先理解沒有路徑標記時如何形成條紋，才能比較加入標記後的變化。'},
    'de-broglie-wavelength': {},
    'electron-diffraction': {'de-broglie-wavelength':'電子動量決定波長，波長影響晶體繞射的角度。',interference:'晶體不同位置散射的波要能相干相加，才會在特定方向出現峰值。'},
    superposition: {amplitude:'要分清楚疊加的是帶複數係數的振幅，不是直接相加機率。'},
    'born-rule': {amplitude:'先知道測量結果對應的振幅，再取其絕對值平方。'},
    'probability-density': {'wave-function':'在位置表示中，對波函數取絕對值平方才得到位置機率密度。'},
    normalization: {'probability-density':'先知道區間下的面積是機率，才看得出全域面積為何必須是 1。'},
    'expectation-value': {'probability-density':'計算平均位置時，用位置機率密度做加權。'},
    uncertainty: {'wave-function':'同一個量子態有位置與動量兩種表示；比較的是同一態的兩個分布。','expectation-value':'Δx 和 Δp 都是標準差，必須以各自的期望值為中心計算。'},
    'schrodinger-equation': {'wave-function':'先認得方程中描述的狀態 ψ。',hamiltonian:'先認得方程右側的能量算符 Ĥ，才能知道什麼決定時間演化。'},
    hamiltonian: {},
    'stationary-state': {'schrodinger-equation':'從定態方程找能量本徵態，再由含時方程讀出整體相位因子。'},
    'energy-levels': {'stationary-state':'先區分一個定態的能量與任意疊加態的能量測量結果。'},
    'infinite-well': {'stationary-state':'逐個求井內的定態，再用兩端 ψ＝0 篩出可能的能量。'},
    'finite-well': {'stationary-state':'束縛定態的能量決定井內振盪與井外衰減。','boundary-matching':'井壁是有限的，要接合井內外的 ψ 和一階導數。'},
    'potential-barrier': {},
    'boundary-matching': {'schrodinger-equation':'要先有分段解，才知道界面兩邊要接起來的是什麼。'},
    'probability-current': {'probability-density':'機率密度描述量有多少，機率流描述它朝哪裡流；兩者不能互相取代。'},
    tunneling: {
      'potential-barrier':'比較 E 和 V₀，辨認古典禁區，並分清障壁高度與寬度。',
      'schrodinger-equation':'用定態方程寫三區解；當 E < V₀，障壁內的解是指數型的。',
      'boundary-matching':'在有限障壁的兩個界面接合波函數和它的一階導數，求出透射振幅。',
      'probability-current':'用透射機率流除以入射機率流，才得到穿透率。'
    },
    'harmonic-oscillator': {'energy-levels':'先知道什麼是允許的能量，再比較為什麼這裡的相鄰能階等距。'},
    spin: {},
    'stern-gerlach': {spin:'先認得指定方向的自旋分量有離散結果，才能解讀銀原子的兩束落點。'},
    qubit: {superposition:'一個量子位元的純態可由兩個基底態疊加。','born-rule':'兩個係數的絕對值平方，才是這組基底下的測量機率。'},
    entanglement: {qubit:'要先會寫單個量子位元，再判斷雙量子位元的純態能否拆成兩個單態的乘積。'}
  },
  concepts: {
    interference: {
      title: '量子干涉',
      summary: '當通往同一結果的路徑保持相干且不可區分，就先相加機率振幅。相對相位讓某些落點增強、某些減弱；即使電子逐顆抵達，累積結果也能形成條紋。',
      goal: '為什麼電子一顆顆抵達，最後卻會累積成明暗條紋？',
      next: 'amplitude',
      reading: ['double-slit'],
      experiments: ['electron-slits']
    },
    amplitude: {
      title: '機率振幅',
      aliases: ['概率振幅', 'probability amplitude'],
      summary: '機率振幅是帶相位的複數，不是機率。若不同路徑相干且通往同一不可區分的結果，先相加振幅，再取絕對值平方得到該結果的機率。',
      goal: '用兩支箭頭說明同一個位置為什麼可能形成暗帶。',
      next: 'wave-function',
      reading: ['probability-amplitude', 'dark-fringes'],
      experiments: ['electron-slits']
    },
    phase: {
      title: '相位',
      summary: '可以把振幅想成一支轉動的箭頭。兩支箭頭的方向差就是相位差。若長度相等而方向相反，相加就會抵消。',
      goal: '判斷兩支等長的振幅箭頭何時會完全抵消。',
      reading: ['amplitude-phase', 'dark-fringes']
    },
    'wave-function': {
      title: '波函數',
      summary: '位置波函數用振幅描述每個位置。取振幅大小的平方，得到位置的機率密度。要算一段區間的機率，就把密度在該區間積起來。',
      goal: '分辨波函數、機率密度與一段範圍內的機率。',
      next: 'schrodinger-equation',
      reading: ['wave-functions']
    },
    measurement: {
      title: '路徑標記與測量',
      summary: '若兩條路徑留下完全可區分的標記，把標記結果合在一起看時，干涉項會消失，即使沒有人讀取標記。標記只提供部分路徑資訊時，條紋通常變淡，不一定全消失。',
      goal: '預測加上可區分的路徑標記後，落點分布會怎麼變。',
      reading: ['path-markers'],
      experiments: ['electron-slits']
    },
    'de-broglie-wavelength': {
      title: '德布羅意波長',
      summary: '動量大小為 p 的粒子具有波長 λ = h/p，h 是普朗克常數。電子的動量越大，對應的波長就越短。',
      goal: '用動量的大小判斷電子的波長會變長還是變短。',
      reading: ['matter-waves']
    },
    'electron-diffraction': {
      title: '電子繞射',
      summary: '電子束照到晶體時，從不同晶面散射的振幅會疊加。在某些角度特別容易偵測到電子，可以用這些角度檢驗電子波長。',
      goal: '說明晶體中的散射如何讓某些角度的落點特別集中。',
      reading: ['matter-waves']
    },
    superposition: {
      title: '量子疊加',
      summary: '可用帶有複數係數的線性組合來表示量子態。係數的相對相位會影響干涉，也會影響換一種方式測量時得到的機率。',
      goal: '辨認改變相對相位會影響哪一步測量機率的計算。',
      reading: ['quantum-information']
    },
    'born-rule': {
      title: '波恩規則',
      aliases: ['玻恩規則', 'Born rule'],
      summary: '若某個測量結果對應單一正規化的基底態，先算量子態投影到該基底態的振幅，再取其大小平方，就得到該結果的機率。',
      goal: '把指定測量結果的振幅換算成機率。',
      reading: ['amplitude-rule', 'quantum-information']
    },
    'probability-density': {
      title: '機率密度',
      summary: '一維位置的機率密度是 |ψ(x)|²。把密度從 a 積到 b，得到粒子落在該區間的機率。密度曲線在區間下方的面積就是機率。',
      goal: '用密度曲線下的面積解讀一段範圍內的機率。',
      reading: ['wave-functions']
    },
    normalization: {
      title: '正規化',
      summary: '把波函數乘上一個常數，使 |ψ|² 在全部可能位置的積分等於 1。常數的大小讓所有位置的機率加起來恰好是百分之百。',
      goal: '檢查一個位置分布的總機率是否等於 1。',
      reading: ['wave-functions']
    },
    'expectation-value': {
      title: '期望值',
      summary: '把同一量子態重複準備並測量，結果的長期平均由期望值描述。以位置為例，將每個位置乘上其機率密度，再對全域積分。',
      goal: '區分分布的長期平均與單次測量的結果。',
      reading: ['wave-functions']
    },
    uncertainty: {
      title: '海森堡不確定性原理',
      summary: '同一量子態的位置和動量分布，各有一個標準差 Δx 和 Δp，兩者滿足 ΔxΔp ≥ ℏ/2。把位置分布準備得更窄，動量標準差的下限就更高。這不是指儀器不準，也不是把兩次讀值相減。',
      goal: '判斷位置分布變窄時，動量分布寬度的下限怎麼變。',
      reading: ['uncertainty']
    },
    'schrodinger-equation': {
      title: '薛丁格方程',
      summary: '知道初始量子態與哈密頓算符後，含時薛丁格方程給出狀態如何隨時間演化。若哈密頓算符不隨時間變化，可以先求出能量本徵態。',
      goal: '區分求時間演化與求允許能量這兩種問題。',
      next: 'stationary-state',
      reading: ['schrodinger']
    },
    hamiltonian: {
      title: '哈密頓算符',
      summary: '哈密頓算符 Ĥ 同時對應系統的能量並決定封閉系統的時間演化。在一維非相對論粒子模型中，它包含動能算符與位能項。',
      goal: '指出一維粒子的哈密頓算符如何表示動能與位能。',
      reading: ['schrodinger']
    },
    'stationary-state': {
      title: '定態',
      summary: '在不隨時間改變的哈密頓算符下，單一能量本徵態的波函數只多了一個隨時間變化的整體相位。因此 |ψ|² 和位置機率分布保持相同。',
      goal: '解釋為什麼波函數隨時間改變時，落點分布仍可能固定。',
      next: 'infinite-well',
      reading: ['schrodinger', 'box']
    },
    'energy-levels': {
      title: '離散能階',
      summary: '有些系統的允許能量是一個個分開的值。例如一維無限深位能井，波函數必須在兩端為零，只有特定波長能滿足條件。',
      goal: '用允許的波形解釋能量為何只取某些值。',
      reading: ['box']
    },
    'infinite-well': {
      title: '無限深位能井',
      summary: '把粒子限制在長度 L 的區間，兩端波函數為零。井內的定態須剛好容納整數個半波長，能量與 n²/L² 成正比，其中 n 從 1 開始。',
      goal: '由井的寬度判斷可容納的波長與能階如何改變。',
      next: 'energy-levels',
      reading: ['box']
    },
    'finite-well': {
      title: '有限深位能井',
      summary: '牆有有限高度時，束縛態的波函數會延伸到井外，並在均勻的井外區域呈指數衰減。固定井寬和深度時，離散束縛能階只有有限個。',
      goal: '找出有限高的井壁如何改變波函數的形狀。',
      reading: ['finite-well']
    },
    'potential-barrier': {
      title: '位能障壁',
      aliases: ['位能屏障', 'potential barrier'],
      summary: '一段區域的位能高過兩側，就形成障壁。在矩形障壁中，能量 E 若低於障壁位能 V₀，古典粒子不能到達障壁內；高度與寬度分開看。',
      goal: '在位能圖上指出障壁的高度、厚度和粒子能量。',
      reading: ['tunneling']
    },
    'boundary-matching': {
      title: '邊界條件',
      aliases: ['波函數接合', 'matching conditions', 'boundary conditions'],
      summary: '先列出矩形障壁前、內、後三區的解。若粒子質量固定、位能只有有限跳躍，兩個界面上的 ψ 和它的一階導數都必須連續。這條規則不能直接套到無限高井壁。',
      goal: '在障壁的兩個界面各寫出兩個連續條件。',
      reading: ['mit-step']
    },
    'probability-current': {
      title: '機率流',
      aliases: ['透射率', '機率通量', 'probability current', 'probability flux'],
      summary: '一維的 |ψ|² 是每單位長度的機率，機率流 j 是每單位時間淨通過一點的機率。穿透率 T＝透射流／入射流；兩側行進波的速度相同時，才可直接用振幅比的絕對值平方。',
      goal: '說明為什麼波函數非零，不一定代表有向前的淨機率流。',
      reading: ['mit-step']
    },
    tunneling: {
      title: '量子穿隧',
      summary: '即使粒子能量低於障壁高度，只要障壁厚度有限，另一側仍可能出現粒子。固定入射能量與障壁高度時，矩形障壁越厚，穿透機率越低。只看見障壁內有衰減尾巴還不算穿隧：半無限位能階也有尾巴，但右側淨機率流是零。',
      goal: '預測障壁變厚時，穿透機率往哪個方向改變。',
      reading: ['tunneling']
    },
    'harmonic-oscillator': {
      title: '量子簡諧振子',
      summary: '用二次位能描述平衡點附近的振動。允許能量由 ℏω/2 開始，相鄰能階相差 ℏω，ω 是振子的角頻率。',
      goal: '比較簡諧振子與一維盒子的能階間距。',
      reading: ['oscillator']
    },
    spin: {
      title: '自旋',
      summary: '自旋是粒子的內禀角動量，不是小球在轉。對電子等自旋 1/2 系統，沿任意指定方向測量，分量只有 +ℏ/2 或 −ℏ/2。',
      goal: '說出沿指定方向測電子自旋時的兩種可能結果。',
      reading: ['spin-analysis']
    },
    'stern-gerlach': {
      title: '史登－革拉赫實驗',
      summary: '讓銀原子束通過不均勻磁場，會觀察到兩束分離的原子。磁場梯度把兩種可測的磁矩分量對應到不同落點。',
      goal: '解釋磁場梯度如何把磁矩分量轉成不同落點。',
      reading: ['spin-analysis']
    },
    qubit: {
      title: '量子位元',
      summary: '量子位元用兩個正交基底態 |0⟩ 和 |1⟩ 描述。歸一化純態可寫成兩者的疊加；在這組基底測量，係數絕對值的平方才是讀到 0 和 1 的機率。',
      goal: '從兩個基底振幅求出測到 0 與 1 的機率。',
      reading: ['quantum-information']
    },
    entanglement: {
      title: '量子糾纏',
      aliases: ['量子纏結', 'quantum entanglement'],
      summary: '糾纏純態不能拆成各系統純態的乘積。例如 (|00⟩ + |11⟩)/√2 在 0、1 基底測得 00 或 11，各有一半機率。不過只在一組基底看到相關，還不能排除古典混合，也就不能單憑它證明糾纏。',
      goal: '區分單邊結果的隨機性與兩邊結果的關聯。',
      reading: ['multiple-systems']
    }
  },
  resources: {
    'double-slit': {
      title: '電子一顆顆抵達，為什麼最後有條紋？',
      href: 'quantum-double-slit.html'
    },
    'probability-amplitude': {
      title: '機率振幅怎麼算出暗帶？',
      href: 'quantum-probability-amplitude.html'
    },
    'amplitude-phase': {
      title: '看振幅箭頭的長度與相位',
      href: 'quantum-probability-amplitude.html#phase'
    },
    'amplitude-rule': {
      title: '從合成振幅算出偵測機率',
      href: 'quantum-probability-amplitude.html#add-then-square'
    },
    'dark-fringes': {
      title: '讀暗帶如何對應振幅相消',
      href: 'quantum-double-slit.html#amplitudes'
    },
    'path-markers': {
      title: '讀加上路徑標記之後',
      href: 'quantum-double-slit.html#path-markers'
    },
    'wave-functions': {
      title: '閱讀 OpenStax 的波函數入門（英文）',
      href: 'https://openstax.org/books/university-physics-volume-3/pages/7-1-wave-functions'
    },
    'matter-waves': {
      title: '物質波與電子繞射（OpenStax，英文）',
      href: 'https://openstax.org/books/university-physics-volume-3/pages/6-5-de-broglies-matter-waves'
    },
    uncertainty: {
      title: '位置與動量的不確定性（OpenStax，英文）',
      href: 'https://openstax.org/books/university-physics-volume-3/pages/7-2-the-heisenberg-uncertainty-principle'
    },
    schrodinger: {
      title: '含時與定態的薛丁格方程（OpenStax，英文）',
      href: 'https://openstax.org/books/university-physics-volume-3/pages/7-3-the-schrodinger-equation'
    },
    box: {
      title: '一維盒子裡的量子粒子（OpenStax，英文）',
      href: 'https://openstax.org/books/university-physics-volume-3/pages/7-4-the-quantum-particle-in-a-box'
    },
    'finite-well': {
      title: '從有限深方井認識束縛態（Physics LibreTexts，英文）',
      href: 'https://phys.libretexts.org/Bookshelves/Quantum_Mechanics/Quantum_Mechanics_III_(Chong)/02%3A_Resonances/2.01%3A_Bound_States_and_Free_States'
    },
    'mit-step': {
      title: 'MIT 8.04 第 16 講：散射態、邊界條件與機率流（英文）',
      href: 'https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/2cfb1c11b0f9093bb8b452c5cebf24dd_MIT8_04S16_LecNotes16.pdf'
    },
    oscillator: {
      title: '量子簡諧振子的能階（OpenStax，英文）',
      href: 'https://openstax.org/books/university-physics-volume-3/pages/7-5-the-quantum-harmonic-oscillator'
    },
    tunneling: {
      title: '粒子如何穿過位能障壁（OpenStax，英文）',
      href: 'https://openstax.org/books/university-physics-volume-3/pages/7-6-the-quantum-tunneling-of-particles-through-potential-barriers'
    },
    'spin-analysis': {
      title: '史登－革拉赫實驗與自旋（英文）',
      href: 'https://qm.qft.org/experiments/stern-gerlach-experiment/'
    },
    'quantum-information': {
      title: '量子位元、疊加與測量（IBM Quantum Learning，英文）',
      href: 'https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information'
    },
    'multiple-systems': {
      title: '多個量子位元與糾纏（IBM Quantum Learning，英文）',
      href: 'https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/multiple-systems/quantum-information'
    },
    'electron-slits': {
      title: '電子雙縫模擬',
      summary: '切換狹縫和路徑標記，觀察落點分布',
      href: 'quantum.html#experiment'
    }
  },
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
