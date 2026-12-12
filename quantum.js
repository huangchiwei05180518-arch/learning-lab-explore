'use strict';

(() => {
  window.quantumDoubleSlitLab = {initialize: initializeLab, createSession, screenWeight};
  const lab = document.querySelector('[data-quantum-lab]');
  if (lab) initializeLab(lab);

  // In the far field a finite slit gives a sinc-squared envelope.
  // With indistinguishable paths the envelope is multiplied by cos-squared.
  function screenWeight(position, interfering) {
    const angle = position * Math.PI * 1.08;
    const aperture = angle === 0 ? 1 : Math.sin(angle) / angle;
    const interference = interfering ? Math.cos(3.9 * angle) ** 2 : 1;
    return aperture ** 2 * interference;
  }

  function sampleDistribution(interfering) {
    const bins = 768;
    let total = 0;
    const cumulative = Array.from({length: bins}, (_, bin) => {
      total += screenWeight((bin + 0.5) * 2 / bins - 1, interfering);
      return total;
    });

    return () => {
      const target = Math.random() * total;
      let low = 0;
      let high = bins - 1;
      while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (cumulative[middle] <= target) low = middle + 1;
        else high = middle;
      }
      return (low + Math.random()) / bins;
    };
  }

  // Shared by the standalone teaching page and the in-room detector.
  function createSession(storageKey = 'quantum-double-slit-v1') {
    const diffuse = sampleDistribution(false);
    const fringe = sampleDistribution(true);
    const limit = 5000;
    const experiments = {
      single: {hits: [], sample: diffuse, label: '單縫'},
      double: {hits: [], sample: fringe, label: '雙縫'},
      marked: {hits: [], sample: diffuse, label: '雙縫＋路徑標記'}
    };
    let mode = 'double';
    function read() {
      try { return JSON.parse(sessionStorage.getItem(storageKey)) ?? {}; }
      catch { return {}; }
    }
    const saved = read();
    if (Object.hasOwn(experiments, saved.mode)) mode = saved.mode;
    for (const [id, experiment] of Object.entries(experiments)) if (Array.isArray(saved.hits?.[id])) {
      experiment.hits = saved.hits[id].slice(0, limit).filter(point =>
        Array.isArray(point) && point.length === 2 && point.every(value => Number.isFinite(value) && value >= 0 && value <= 1));
    }
    function save(extra={}) {
      const hits = Object.fromEntries(Object.entries(experiments).map(([id, experiment]) => [id, experiment.hits]));
      try { sessionStorage.setItem(storageKey, JSON.stringify({...read(), ...extra, mode, hits})); }
      catch { /* The simulation still works without browser storage. */ }
    }
    function compareHits() {
      const totals = {double: experiments.double.hits.length, marked: experiments.marked.hits.length};
      const count = Math.min(totals.double, totals.marked);
      // Keep each run's first N arrivals, in order; never draw or modify a hit.
      const prefix = mode => experiments[mode].hits.slice(0, count).map(([x, y]) => [x, y]);
      return {count, totals, samples: {double: prefix('double'), marked: prefix('marked')}};
    }
    function compareThree() {
      const ids=['single','double','marked'];
      const count=Math.min(...ids.map(id=>experiments[id].hits.length));
      return {count, rows:ids.map(id=>experiments[id].hits.slice(0,count))};
    }
    function fillAllTo(target) {
      const original=mode;
      for(const id of ['single','double','marked']){
        mode=id;
        api.fire(target-experiments[id].hits.length);
      }
      mode=original;
    }
    const api={experiments, limit, read, save, compareHits, compareThree, fillAllTo, get mode(){return mode;},
      select(id){if(Object.hasOwn(experiments,id))mode=id;},
      fire(count){const {hits,sample}=experiments[mode];
        const n=Math.min(Math.max(0,Math.floor(count)),limit-hits.length);
        for(let i=0;i<n;i++)hits.push([sample(),.06+.88*Math.random()]);
      },
      clear(){experiments[mode].hits.length=0;}
    };
    return api;
  }

  function initializeLab(lab, storageKey) {
    const canvas = lab.querySelector('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;
    const session = createSession(storageKey);
    const {experiments, limit} = session;
    const comparisonMinimum = 400;
    const modes = lab.querySelector('.ql-modes');
    const output = lab.querySelector('[data-hit-count]');
    const description = lab.querySelector('[data-hit-description]');
    const note = lab.querySelector('[data-mode-note]');
    const defaultNote = note.textContent;
    const comparison = lab.querySelector('[data-comparison-status]');
    const predictions = [...lab.querySelectorAll('[name="slit-prediction"]')];
    const explanation = lab.querySelector('[data-explanation]');
    const fireButtons = [...lab.querySelectorAll('[data-fire]')];
    const clear = lab.querySelector('[data-clear]');
    const choices = [...modes.querySelectorAll('input')];
    const modeCounts = choices.map(choice => ({
      id: choice.value,
      element: choice.closest('label').querySelector('[data-mode-count]')
    }));
    const formatCount = new Intl.NumberFormat('zh-TW');
    let mode = session.mode;
    const saved = session.read();
    for (const choice of predictions) choice.checked = choice.value === saved.prediction;
    if (typeof saved.explanation === 'string') explanation.value = saved.explanation.slice(0, explanation.maxLength);
    for (const choice of choices) choice.checked = choice.value === mode;

    function draw() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const hitRadius = width < 400 ? 1.2 : 1.4;
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);

      const hits = experiments[mode].hits;
      context.fillStyle = hits.length < 10 ? '#ffd69c' : 'rgba(255, 196, 119, .66)';
      for (let i = 0; i < hits.length; i++) {
        const [x, y] = hits[i];
        const radius = hits.length === 1 ? 2.7 : hitRadius;
        context.beginPath();
        context.arc(x * (width - 8) + 4, y * (height - 8) + 4, radius, 0, Math.PI * 2);
        context.fill();
      }
    }

    function render() {
      const {hits, label} = experiments[mode];
      lab.dataset.mode = mode;
      output.textContent = formatCount.format(hits.length) + ' 個落點';
      for (const {id, element} of modeCounts) {
        element.textContent = formatCount.format(experiments[id].hits.length) + ' 個落點';
      }
      description.textContent = [
        label + '。每個亮點代表偵測到一顆電子。',
        hits.length >= comparisonMinimum
          ? mode === 'double'
            ? '落點逐漸聚成一條條密集帶。'
            : '落點多聚在中央，向外變疏。'
          : ''
      ].join('');
      note.textContent = hits.length >= limit ? '這組已累積 5,000 個落點。清除後可以重新開始。' : defaultNote;
      for (const button of fireButtons) button.disabled = hits.length >= limit;
      clear.disabled = hits.length === 0;
      renderComparison();
      draw();
    }

    function selectedPrediction() {
      return predictions.find(choice => choice.checked)?.value ?? '';
    }

    function renderComparison() {
      const counts = Object.values(experiments).map(({hits}) => hits.length);
      let message;
      if (Math.min(...counts) < comparisonMinimum) {
        message = '先讓三組各累積至少 ' + comparisonMinimum + ' 個落點。';
      } else if (Math.min(...counts) !== Math.max(...counts)) {
        message = '把三組補到相同的落點數，再比較中央附近的分布。';
      } else {
        const prediction = selectedPrediction();
        const feedback = !prediction
          ? '找出哪一組出現明暗細條紋。'
          : prediction === 'double'
            ? '模型的預期結果支持你的預測。請用你看到的差異說明。'
            : '模型的預期結果與你的預測不同。請找出哪一組出現細條紋。';
        message = '三組各有 ' + formatCount.format(counts[0]) + ' 個落點。' + feedback;
      }
      if (comparison.textContent !== message) comparison.textContent = message;
    }

    function save() {
      session.save({prediction: selectedPrediction(), explanation: explanation.value});
    }

    function update() {
      render();
      save();
    }

    for (const choice of predictions) {
      choice.addEventListener('change', () => {
        renderComparison();
        save();
      });
    }
    explanation.addEventListener('input', save);
    modes.disabled = false;
    modes.addEventListener('change', event => {
      if (!Object.hasOwn(experiments, event.target.value)) return;
      mode = event.target.value;
      session.select(mode);
      update();
    });
    for (const button of fireButtons) {
      button.addEventListener('click', () => {
        session.fire(Number(button.dataset.fire));
        update();
      });
    }
    clear.addEventListener('click', () => {
      session.clear();
      update();
    });
    new ResizeObserver(draw).observe(canvas);
    render();
  }
})();
