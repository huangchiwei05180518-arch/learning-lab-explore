// Keep the overview stable as readers move between concepts.
const quantumMapPositions = {
  interference: [548, 50],
  'electron-diffraction': [125, 132],
  'de-broglie-wavelength': [125, 211],
  amplitude: [491, 137],
  measurement: [925, 137],
  phase: [285, 219],
  'wave-function': [492, 226],
  'born-rule': [739, 191],
  superposition: [732, 285],
  'stern-gerlach': [1000, 224],
  spin: [1000, 310],
  qubit: [909, 396],
  entanglement: [909, 479],
  'probability-density': [366, 319],
  uncertainty: [141, 300],
  'schrodinger-equation': [551, 325],
  normalization: [130, 398],
  'expectation-value': [298, 412],
  hamiltonian: [635, 414],
  'stationary-state': [461, 411],
  'infinite-well': [463, 490],
  'energy-levels': [301, 551],
  'finite-well': [623, 547],
  'harmonic-oscillator': [290, 625],
  'potential-barrier': [822, 619],
  'boundary-matching': [451, 577],
  'probability-current': [812, 538],
  tunneling: [627, 633]
};

function quantumNeighborhood(current, neighbors, available, prerequisites = []) {
  const width = Math.min(available, 680);
  const columns = width >= 540 && neighbors.length <= 6 ? 3 : 2;
  const cardWidth = Math.min(146, Math.floor((width - 44) / 2));
  const above = prerequisites.length ? prerequisites : neighbors.slice(0, Math.floor(neighbors.length / 2));
  const below = neighbors.filter(id => !above.includes(id));
  const rowsAbove = Math.ceil(above.length / columns);
  const rowsBelow = Math.ceil(below.length / columns);
  const rowHeight = prerequisites.length ? 78 : 66;
  const middle = {x: width / 2, y: 40 + rowsAbove * rowHeight};
  const nodes = new Map([[current, middle]]);

  for (const group of [above, below]) {
    const direction = group === above ? -1 : 1;
    const rows = Math.ceil(group.length / columns);
    group.forEach((id, index) => {
      const row = Math.floor(index / columns);
      const column = index % columns;
      const columnsInRow = rows > 1 ? columns : group.length;
      const gap = Math.min(cardWidth + 34, (width - cardWidth - 20) / Math.max(columnsInRow - 1, 1));
      const x = middle.x + (column - (columnsInRow - 1) / 2) * gap;
      const y = middle.y + direction * (row + 1) * rowHeight;
      // Use the middle gutter when a straight line would meet a nearer row.
      const lane = rows > 1
        ? middle.x + Math.sign(x - middle.x) * (4 + 5 * (rows - row - 1) / (rows - 1))
        : null;
      nodes.set(id, {x, y, lane});
    });
  }

  return {width, height: 80 + (rowsAbove + rowsBelow) * rowHeight, cardWidth, nodes};
}

function quantumDependencyLevels(dependencies, id) {
  const direct=Object.keys(dependencies[id]??{});
  const seen=new Set([id,...direct]), indirect=[];
  const queue=[...direct];
  for(let i=0;i<queue.length;i++)for(const item of Object.keys(dependencies[queue[i]]??{})){
    if(seen.has(item))continue;
    seen.add(item);indirect.push(item);queue.push(item);
  }
  return {direct,indirect};
}

function quantumDependencyArrows(dependencies, id, showEarlier = true) {
  const {direct, indirect} = quantumDependencyLevels(dependencies, id);
  const pairs = direct.map(from => [from, id, false]);
  if (showEarlier) {
    // Every original edge in the upstream subgraph, not shortcuts to the selected idea.
    const upstream = new Set([...direct, ...indirect]);
    for (const to of upstream)
      for (const from of Object.keys(dependencies[to] ?? {}))
        if (upstream.has(from)) pairs.push([from, to, true]);
  }
  return pairs;
}

// True when a segment enters the open interior of a card rectangle.
function quantumSegmentHits(a,b,box) {
  let lo=0,hi=1;
  for(const [key,min,max] of [['x',box.left,box.right],['y',box.top,box.bottom]]) {
    const delta=b[key]-a[key];
    if(Math.abs(delta)<1e-8) {
      if(a[key]<=min+1e-6||a[key]>=max-1e-6)return false;
    } else {
      const near=(min-a[key])/delta,far=(max-a[key])/delta;
      lo=Math.max(lo,Math.min(near,far));
      hi=Math.min(hi,Math.max(near,far));
      if(hi-lo<1e-7)return false;
    }
  }
  return hi-lo>1e-7;
}

function quantumCardBox(point,cardWidth,padding=0) {
  return {left:point.x-cardWidth/2-padding,right:point.x+cardWidth/2+padding,
    top:point.y-28-padding,bottom:point.y+28+padding};
}

function quantumPrerequisiteRoute(nodes,from,to,cardWidth) {
  const a=nodes.get(from),b=nodes.get(to);
  if(!a||!b)return null;
  const blockers=[...nodes].filter(([id])=>id!==from&&id!==to)
    .map(([,point])=>quantumCardBox(point,cardWidth,7));
  const clear=(p,q)=>!blockers.some(box=>quantumSegmentHits(p,q,box));
  if(clear(a,b))return [a,b];
  const excluded=[...blockers,quantumCardBox(a,cardWidth,5),quantumCardBox(b,cardWidth,5)];
  const corners=blockers.flatMap(({left,right,top,bottom})=>[
    {x:left,y:top},{x:right,y:top},{x:left,y:bottom},{x:right,y:bottom}])
    .filter(({x,y})=>!excluded.some(r=>x>r.left&&x<r.right&&y>r.top&&y<r.bottom));
  const points=[a,b,...corners], cost=points.map(()=>Infinity), prev=[], seen=new Set();
  cost[0]=0;
  while(true) {
    let u=-1;
    for(let i=0;i<points.length;i++)if(!seen.has(i)&&cost[i]<(u<0?Infinity:cost[u]))u=i;
    if(u<0)return null;
    if(u===1)break;
    seen.add(u);
    for(let v=1;v<points.length;v++)if(!seen.has(v)&&clear(points[u],points[v])){
      const alt=cost[u]+Math.hypot(points[u].x-points[v].x,points[u].y-points[v].y);
      if(alt<cost[v]){cost[v]=alt;prev[v]=u;}
    }
  }
  const route=[];
  for(let at=1;at!==undefined;at=prev[at])route.unshift(points[at]);
  return route;
}

function createQuantumMindMap(graph, concepts, relations, hashPrefix, dependencies={}) {
  const panel = graph.querySelector('[data-mind-map]');
  const viewport = panel.querySelector('[data-map-viewport]');
  const size = viewport.querySelector('.ql-mind-size');
  const world = viewport.querySelector('.ql-mind-world');
  const currentTitle = panel.querySelector('[data-map-current]');
  const earlierToggle = panel.querySelector('[data-map-earlier]');
  const legend = panel.querySelector('[data-map-legend]');
  const svgNs='http://www.w3.org/2000/svg';
  const arrows=document.createElementNS(svgNs,'svg');
  arrows.setAttribute('class','ql-prereq-arrows');
  arrows.setAttribute('aria-hidden','true');
  world.append(arrows);
  const width = 1110;
  const overview = new Map(Object.entries(quantumMapPositions)
    .map(([id, [x, y]]) => [id, {x, y}]));
  const additions = Object.keys(concepts).filter(id => !overview.has(id));
  additions.forEach((id, index) => {
    overview.set(id, {x: 110 + (index % 5) * 220, y: 710 + Math.floor(index / 5) * 77});
  });
  const height = 677 + Math.ceil(additions.length / 5) * 77;
  const labels = new Map();
  let current;
  let neighbors = [];
  const showAll = true;
  let showEarlier = true;
  let lastWidth;

  function makeLine() {
    const line = document.createElement('span');
    line.className = 'ql-mind-edge';
    line.setAttribute('aria-hidden', 'true');
    world.append(line);
    return line;
  }

  function drawLine(line, from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    line.style.left = from.x + 'px';
    line.style.top = from.y + 'px';
    line.style.width = Math.hypot(dx, dy) + 'px';
    line.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
  }

  const edges = relations.map(({from, to}) => ({
    from, to, key: [from, to].sort().join(':'), line: makeLine(), branch: makeLine()
  }));

  for (const [id, concept] of Object.entries(concepts)) {
    const label = document.createElement('a');
    label.className = 'ql-mind-node';
    label.textContent = concept.title;
    label.href = hashPrefix + id;
    labels.set(id, label);
    world.append(label);
  }

  const overviewRoutes=new Map();
  function drawDependencyArrows(view, pairs) {
    arrows.setAttribute('viewBox', '0 0 '+view.width+' '+view.height);
    arrows.replaceChildren();
    const points=view.nodes;
    for(const [from,to,indirect] of pairs){
      const key=from+'>'+to;
      if(!overviewRoutes.has(key))overviewRoutes.set(key,quantumPrerequisiteRoute(points,from,to,view.cardWidth));
      const route=overviewRoutes.get(key);
      if(!route)continue;
      const first=route[0],last=route.at(-1);
      const unit=(p,q)=>{const d=Math.hypot(q.x-p.x,q.y-p.y);return {x:(q.x-p.x)/d,y:(q.y-p.y)/d,d};};
      const du=unit(first,route[1]),dv=unit(route.at(-2),last);
      const inset=v=>Math.min((view.cardWidth/2+4)/Math.abs(v.x),29/Math.abs(v.y));
      const start=inset(du),end=inset(dv);
      if(route.length===2&&du.d<=start+end+3)continue;
      const ax=first.x+du.x*start,ay=first.y+du.y*start;
      const bx=last.x-dv.x*end,by=last.y-dv.y*end;
      const shaft=document.createElementNS(svgNs,'polyline');
      const head=document.createElementNS(svgNs,'polygon');
      shaft.setAttribute('points',[[ax,ay],...route.slice(1,-1).map(p=>[p.x,p.y]),[bx-dv.x*6,by-dv.y*6]].map(p=>p.join(',')).join(' '));
      head.setAttribute('points',[[bx,by],[bx-dv.x*9-dv.y*5,by-dv.y*9+dv.x*5],[bx-dv.x*9+dv.y*5,by-dv.y*9-dv.x*5]].map(p=>p.join(',')).join(' '));
      const link=document.createElementNS(svgNs,'g');
      if(indirect)link.setAttribute('class','is-earlier');
      link.dataset.from=from;link.dataset.to=to;
      link.append(shaft,head);arrows.append(link);
    }
  }

  function layout() {
    const available = viewport.clientWidth;
    if (!current || !available) return;
    lastWidth = available;
    const {direct,indirect}=quantumDependencyLevels(dependencies,current);
    const local=[...new Set([...direct,...neighbors,...(showEarlier?indirect:[])])];
    const view = showAll ? {width, height, cardWidth: 146, nodes: overview}
      : quantumNeighborhood(current, local, available,direct);
    const allPaths=quantumDependencyArrows(dependencies,current);
    earlierToggle.hidden=!allPaths.some(([, , indirect])=>indirect);
    earlierToggle.setAttribute('aria-pressed',String(!showEarlier));
    legend.hidden=!direct.length;
    const scale = showAll ? Math.max(window.matchMedia('(min-width: 960px)').matches ? 0 : .65, available / width) : 1;

    viewport.classList.toggle('is-overview', showAll);
    viewport.setAttribute('aria-label', showAll ? '完整量子心智圖' : '目前觀念與直接關聯');
    size.style.width = Math.floor(view.width * scale) + 'px';
    size.style.height = Math.ceil(view.height * scale) + 'px';
    world.style.width = view.width + 'px';
    world.style.height = view.height + 'px';
    world.style.setProperty('--mind-node-width', view.cardWidth + 'px');
    world.style.transform = 'scale(' + scale + ')';

    for (const [id, label] of labels) {
      const point = view.nodes.get(id);
      label.hidden = !point;
      const primary=direct.includes(id), earlier=showEarlier&&indirect.includes(id);
      label.classList.toggle('is-direct-prereq',primary);
      label.classList.toggle('is-indirect-prereq',earlier);
      label.classList.toggle('is-prereq-muted',direct.length>0&&id!==current&&!primary&&!earlier);
      if(primary||earlier)label.setAttribute('aria-label',(primary?'直接先備：':'間接先備：')+concepts[id].title);
      else label.removeAttribute('aria-label');
      if (!point) continue;
      label.style.left = point.x + 'px';
      label.style.top = point.y + 'px';
    }

    const paths=showEarlier ? allPaths : allPaths.filter(([, , indirect])=>!indirect);
    const activePairs=new Set(paths.map(([from,to])=>[from,to].sort().join(':')));
    for (const {from, to, key, line, branch} of edges) {
      const prerequisite=activePairs.has(key);
      const visible = !prerequisite&&(showAll || (from === current && view.nodes.has(to)) ||
        (to === current && view.nodes.has(from)));
      line.hidden = !visible;
      branch.hidden = true;
      if (!visible) continue;
      const source = view.nodes.get(from);
      const target = view.nodes.get(to);
      const neighbor = from === current ? target : source;
      if (!showAll && neighbor.lane !== null) {
        const center = view.nodes.get(current);
        const bend = {x: neighbor.lane, y: neighbor.y};
        drawLine(line, {x: neighbor.lane, y: center.y}, bend);
        drawLine(branch, bend, neighbor);
        branch.hidden = false;
      } else {
        drawLine(line, source, target);
      }
    }
    drawDependencyArrows(view,paths);
  }

  panel.hidden = false;
  earlierToggle.addEventListener('click',()=>{showEarlier=!showEarlier;layout();});
  new ResizeObserver(() => {
    if (viewport.clientWidth !== lastWidth) layout();
  }).observe(viewport);

  return function update(id, path, moveFocus, directNeighbors, focusLocal = false) {
    const changed = current !== id;
    current = id;
    currentTitle.textContent = concepts[id].title;
    viewport.id = hashPrefix.slice(1) + id;
    for (const [key, label] of labels) {
      if (key === id) label.setAttribute('aria-current', 'location');
      else label.removeAttribute('aria-current');
    }
    if (changed || focusLocal) {
      showEarlier = true;
      neighbors = directNeighbors;
      layout();
    }
    if (moveFocus) labels.get(id).focus({preventScroll: true});
  };
}
