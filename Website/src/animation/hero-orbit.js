
const TURN = Math.PI * 2;
const toRadians = (degrees) => degrees * Math.PI / 180;
const overlap = (a, b, gap = 5) =>
  a.left < b.right + gap && a.right > b.left - gap &&
  a.top < b.bottom + gap && a.bottom > b.top - gap;

// The tilt, roll and perspective projection are adapted from the supplied SYS.01 prototype.
function projector(width, height, settings) {
  const tilt = toRadians(settings.tilt);
  const roll = toRadians(settings.roll);
  const ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll);
  const perspective = 1300 * width / 600;
  return (angle, radius, lift = 0) => {
    const x = radius * Math.cos(angle);
    const z = radius * Math.sin(angle);
    const y = lift * ct + z * st;
    const depth = -lift * st + z * ct;
    const scale = perspective / (perspective + depth);
    return {x:width / 2 + (x * cr - y * sr) * scale,
      y:height * .50 + (x * sr + y * cr) * scale, depth, scale};
  };
}

function roundRobin(disciplines) {
  return Array.from({length:Math.max(...disciplines.map(({services}) => services.length))},
    (_, index) => disciplines.flatMap((discipline) => {
      const service = discipline.services[index];
      return service ? [{discipline, service}] : [];
    })).flat();
}

export function mountOrbit(root) {
  const {settings, disciplines} = JSON.parse(root.querySelector('[data-orbit-model]').textContent);
  const stage = root.querySelector('#stage');
  const robot = stage.querySelector('#robot');
  const canvases = [stage.querySelector('#bg'), stage.querySelector('#fg')];
  let contexts;
  try { contexts = canvases.map(canvas => canvas.getContext('2d')); } catch { return; }
  if (contexts.some(context => !context)) return;
  const motion = root.querySelector('[data-orbit-motion]');
  const legend = [...root.querySelectorAll('[data-discipline]')];
  const all = root.querySelector('[data-all]');
  const detail = root.querySelector('.orbit-detail');
  const title = detail.querySelector('[data-orbit-title]');
  const description = root.querySelector('[data-orbit-description]');
  const detailLink = root.querySelector('[data-orbit-link]');
  const allLink = root.querySelector('[data-orbit-all-link]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const {signal} = controller;
  const catalogue = roundRobin(disciplines);
  let selected, hovered, focused, layout, project, particles = [], slots = [];
  let queue = catalogue, cursor = 0, paused = false, visible = false;
  let width = 0, height = 0, unit = 0, dpr = 1, robotBox, frame = 0, last = 0;

  function detailCopy(discipline, service) {
    return {
      title: service?.name ?? discipline?.question ?? 'Five disciplines, one analytics ecosystem.',
      description: service?.description ?? discipline?.description ?? 'Choose a discipline or select an orbiting service to explore what I build.',
      link: discipline ? 'Explore ' + discipline.name.toLowerCase() + ' capabilities ' : 'Explore all capabilities '
    };
  }

  function showDetails(discipline, service) {
    const copy = detailCopy(discipline, service);
    title.textContent = copy.title;
    description.textContent = copy.description;
    description.hidden = false;
    detailLink.href = (root.dataset.methodUrl ?? '') + (discipline ? '#' + discipline.id : '#expertise');
    detailLink.firstChild.textContent = copy.link;
    allLink.hidden = !discipline;
  }

  // Measure the longest detail at this width, so controls never move the
  // sections below the hero when a discipline or individual service is selected.
  let reservedWidth = 0;
  function reserveDetailSpace() {
    const width = detail.clientWidth;
    if (!width || width === reservedWidth) return;
    reservedWidth = width;
    const copies = [detailCopy(), ...disciplines.map(item=>detailCopy(item)),
      ...catalogue.map(({discipline,service})=>detailCopy(discipline,service))];
    // Estimate the longest copy before measuring one actual layout probe.
    function widest(key) {
      return copies.reduce((best,copy)=>copy[key].length>best.length?copy[key]:best,'');
    }
    const probe=detail.cloneNode(true);
    probe.removeAttribute('id');
    probe.setAttribute('aria-hidden','true');
    Object.assign(probe.style,{position:'absolute',inset:'0 auto auto 0',visibility:'hidden',
      pointerEvents:'none',width:width+'px',minHeight:'0',height:'auto'});
    probe.querySelector('[data-orbit-title]').textContent=widest('title');
    const probeDescription=probe.querySelector('[data-orbit-description]');
    probeDescription.hidden=false;
    probeDescription.textContent=widest('description');
    probe.querySelector('[data-orbit-link]').firstChild.textContent=widest('link');
    probe.querySelector('[data-orbit-all-link]').hidden=false;
    const catalogueProbe=probe.querySelector('.orbit-catalogue');
    if(catalogueProbe){catalogueProbe.open=false;catalogueProbe.querySelector('.orbit-catalogue-groups').remove();}
    detail.parentElement.append(probe);
    const height=probe.offsetHeight;
    probe.remove();
    detail.style.minHeight=Math.ceil(height+8)+'px';
  }

  function nextService(slot) {
    const used = new Set(slots.filter(other => other !== slot).map(other => other.entry));
    const subset = selected && slot.index % 4 !== 3 ? queue : catalogue;
    for (let attempt = 0; attempt < subset.length; attempt++) {
      const entry = subset[cursor++ % subset.length];
      if (entry !== slot.entry && !used.has(entry)) return entry;
    }
    return slot.entry ?? subset[slot.index % subset.length];
  }

  function assign(slot, entry) {
    slot.entry = entry;
    const {discipline, service} = entry;
    const button = slot.button;
    button.lastChild.textContent = service.label ?? service.name;
    button.setAttribute('aria-label', service.name);
    button.style.setProperty('--category', discipline.color);
    button.dataset.service = service.name;
    button.classList.toggle('dim', Boolean(selected && discipline !== selected));
    slot.labelWidth = button.offsetWidth;
    slot.labelHeight = button.offsetHeight;
  }

  function setDiscipline(discipline) {
    selected = discipline;
    queue = discipline ? catalogue.filter(entry => entry.discipline === discipline) : catalogue;
    cursor = 0;
    all.setAttribute('aria-pressed', String(!discipline));
    legend.forEach((anchor) => anchor.setAttribute('aria-pressed', String(anchor.dataset.discipline === discipline?.id)));
    slots.forEach(slot => { slot.entry = undefined; });
    slots.forEach(slot => assign(slot, nextService(slot)));
    showDetails(discipline);
    update();
  }

  function createSlots(count) {
    const previousFocus = slots.some(slot => slot.button === document.activeElement);
    slots.forEach(slot => slot.button.remove());
    slots = [];
    focused = hovered = undefined;
    const ringCounts = settings.radii.map((_, ring) => Math.ceil((count - ring) / settings.radii.length));
    for (let index = 0; index < count; index++) {
      const ring = index % settings.radii.length;
      const angle = (Math.floor(index / settings.radii.length) / ringCounts[ring] * TURN + ring * 1.35 + .45) % TURN;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'orbit-pill';
      const dot = document.createElement('i');
      dot.setAttribute('aria-hidden', 'true');
      button.append(dot, document.createTextNode(''));
      button.setAttribute('aria-controls','orbit-detail');
      stage.append(button);
      const slot = {index, ring, angle, button, lift:((index * 7) % 5 - 2) * 13};
      slots.push(slot);
      assign(slot, nextService(slot));
      button.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse') { hovered = slot; update(); }
      }, {signal});
      button.addEventListener('pointerleave', () => { hovered = undefined; update(); }, {signal});
      button.addEventListener('focus', () => { focused = slot; update(); }, {signal});
      button.addEventListener('blur', () => { focused = undefined; update(); }, {signal});
      button.addEventListener('click', () => showDetails(slot.entry.discipline, slot.entry.service), {signal});
    }
    if (previousFocus) all.focus();
  }

  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    unit = width - Math.min(132, width * .25);
    dpr = Math.min(devicePixelRatio || 1, settings.maxPixelRatio);
    project = projector(width, height, settings);
    const nextLayout = settings.layouts.find(item => width >= item.minWidth) ?? settings.layouts.at(-1);
    canvases.forEach(canvas => {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    });
    if (layout !== nextLayout) {
      layout = nextLayout;
      createSlots(layout.labels);
      particles = Array.from({length:layout.particles}, (_, index) => ({
        angle:index * 2.39996,
        factor:.18 + ((index * .61803) % 1) ** 1.7 * .34,
        lift:((index * 13) % 17 - 8) * 1.8,
        rate:.8 + (index % 13) / 24,
        color:index % 7 < 4 ? 0 : index % 7 < 6 ? 1 : 2
      }));
    }
    robotBox = {width:robot.offsetWidth,height:robot.offsetHeight};
    reserveDetailSpace();
    update();
  }

  function drawParticles(elapsed) {
    const colors = ['#19252B','#008BA8','#FF6238'];
    for (const context of contexts) {
      context.setTransform(dpr,0,0,dpr,0,0);
      context.clearRect(0,0,width,height);
      context.lineCap = 'round';
    }
    for (const radius of settings.radii) {
      const context = contexts[0];
      context.lineWidth = .65;
      context.strokeStyle = 'rgba(11,122,143,.20)';
      context.beginPath();
      for (let point = 0; point <= 60; point++) {
        const q = project(point * TURN / 60, radius * unit);
        if (point === 0) context.moveTo(q.x,q.y);
        else context.lineTo(q.x,q.y);
      }
      context.stroke();
    }
    for (const particle of particles) {
      const rate = particle.rate * .57;
      particle.angle += elapsed * rate;
      const radius = unit * particle.factor;
      const point = project(particle.angle, radius, particle.lift);
      const previous = project(particle.angle - .028 * rate, radius, particle.lift);
      const context = contexts[point.depth >= 0 ? 0 : 1];
      context.globalAlpha = (point.depth >= 0 ? .22 : .45) * point.scale;
      context.strokeStyle = colors[particle.color];
      context.lineWidth = Math.max(.65, 1.45 * point.scale);
      context.beginPath();
      context.moveTo(previous.x,previous.y);
      context.lineTo(point.x,point.y);
      context.stroke();
    }
    contexts.forEach(context => { context.globalAlpha = 1; });
  }

  function placeLabels(elapsed) {
    const boxes = [];
    const face = {left:width / 2 - robotBox.width * .135, right:width / 2 + robotBox.width * .13,
      top:height * .49 - robotBox.height * .52, bottom:height * .49 - robotBox.height * .20};
    // A rear label may orbit through the robot's silhouette. Suppress it
    // while its text would be obstructed, then reveal it as it clears the body.
    const imageRatio = robot.naturalWidth && robot.naturalHeight ? robot.naturalWidth / robot.naturalHeight : 1094 / 1438;
    const imageWidth = Math.min(robotBox.width, robotBox.height * imageRatio);
    const body = {left:width/2-imageWidth*.135,right:width/2+imageWidth*.135,
      top:height*.50-robotBox.height*.18,bottom:height*.50+robotBox.height*.49};
    const positions = slots.map(slot => {
      const radius = settings.radii[slot.ring] * unit;
      const oldAngle = slot.angle;
      slot.angle = (slot.angle + elapsed * TURN / settings.lapSeconds *
        Math.sqrt(settings.radii[0] / settings.radii[slot.ring])) % TURN;
      if (slot.angle < oldAngle) assign(slot, nextService(slot));
      const q = project(slot.angle, radius, slot.lift * width / 630);
      const sizing = Math.max(.9, Math.min(1.04, .96 - q.depth / radius * .08));
      const halfWidth = slot.labelWidth * sizing / 2;
      const halfHeight = slot.labelHeight * sizing / 2;
      return {slot, q, sizing, box:{left:q.x-halfWidth, right:q.x+halfWidth, top:q.y-halfHeight, bottom:q.y+halfHeight}};
    });
    positions.sort((a,b) => {
      const priority = ({slot,q}) => (slot === focused || slot === hovered ? 10000 : 0) +
        (selected && selected === slot.entry.discipline ? 1000 : 0) - q.depth;
      return priority(b) - priority(a);
    });
    for (const {slot,q,sizing,box} of positions) {
      const button = slot.button;
      const dim = selected && selected !== slot.entry.discipline;
      const front = q.depth < 0;
      const inFrame = box.left > 1 && box.right < width - 1 && box.top > 1 && box.bottom < height - 1;
      const show = inFrame && !overlap(box,face,2) && (front || !overlap(box,body,2)) && !boxes.some(other => overlap(box,other));
      if (show) boxes.push(box);
      const approachingSwap = slot.angle < .13 || slot.angle > TURN - .13;
      button.style.transform = 'translate3d(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + sizing.toFixed(3) + ')';
      button.style.zIndex = slot === focused ? 40 : front ? 30 - Math.round(q.depth / width * 10) : 4 + slot.ring;
      const fade = approachingSwap && !paused && !reduced.matches ? .72 : 1;
      button.style.opacity = show ? String(slot === focused ? 1 : (dim ? .27 : front ? 1 : .94) * fade) : '0';
      const layer = front ? 'front' : 'back';
      if (button.dataset.layer !== layer) button.dataset.layer = layer;
      if (button.dataset.shown !== String(show)) button.dataset.shown = String(show);
      const accessible = show && !dim;
      if (button.tabIndex !== (accessible ? 0 : -1)) button.tabIndex = accessible ? 0 : -1;
      if (accessible && button.hasAttribute('aria-hidden')) button.removeAttribute('aria-hidden');
      else if (!accessible && !button.hasAttribute('aria-hidden')) button.setAttribute('aria-hidden','true');
    }
  }

  function render(elapsed) {
    if (!project || !robotBox) return;
    drawParticles(elapsed);
    placeLabels(elapsed);
  }

  function playing() {
    return visible && !document.hidden && !paused && !reduced.matches && !focused && !hovered && Boolean(project);
  }
  function tick(now) {
    frame = 0;
    if (!playing()) return;
    const duration = last ? now - last : 1000 / 40;
    if (duration >= 22) {
      last = now;
      render(Math.min(duration,50) / 1000);
    }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    motion.hidden = reduced.matches;
    const motionLabel = paused ? 'Resume orbit' : 'Pause orbit';
    motion.setAttribute('aria-label', motionLabel);
    motion.title = motionLabel;
    motion.firstElementChild.textContent = paused ? '▷' : 'Ⅱ';
    stage.toggleAttribute('data-playing', playing());
    if (playing()) {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    // Do not rasterize the stage while it is outside the viewport.
    if (visible && !document.hidden) render(0);
  }

  all.hidden = false;
  all.addEventListener('click', () => setDiscipline(), {signal});
  legend.forEach(anchor => {
    anchor.setAttribute('role', 'button');
    anchor.setAttribute('aria-pressed','false');
    anchor.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      setDiscipline(disciplines.find(item => item.id === anchor.dataset.discipline));
    }, {signal});
    anchor.addEventListener('keydown', event => {
      if (event.key === ' ') {
        event.preventDefault();
        anchor.click();
      }
    }, {signal});
  });
  motion.addEventListener('click', () => { paused = !paused; update(); }, {signal});
  reduced.addEventListener('change', update, {signal});
  document.addEventListener('visibilitychange', update, {signal});
  document.fonts.ready.then(() => {
    if (signal.aborted) return;
    slots.forEach(slot => { slot.labelWidth = slot.button.offsetWidth; slot.labelHeight = slot.button.offsetHeight; });
    reservedWidth = 0;
    reserveDetailSpace();
    update();
  });
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }, {threshold:.07});
  const sizing = new ResizeObserver(resize);
  sizing.observe(stage);
  intersection.observe(stage);
  return () => {
    controller.abort();
    cancelAnimationFrame(frame);
    intersection.disconnect();
    sizing.disconnect();
    stage.removeAttribute('data-playing');
    slots.forEach(slot => slot.button.remove());
    legend.forEach(anchor => { anchor.removeAttribute('role'); anchor.removeAttribute('aria-pressed'); });
    all.hidden = motion.hidden = true;
  };
}
