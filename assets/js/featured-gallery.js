/**
 * Featured Images Gallery Module
 * Renders 8 staggered vertical-axis spinning frames (3-2-3),
 * 2x section-contained hover enlargement, radial neighbor repulsion,
 * sibling depth-of-field blur, gentle ambient float, and fairy-dust perimeter twinkle.
 */

export const STORAGE_KEY = 'kuhteeuh_featured_images_v1';

export const FALLBACK_FEATURED = [
  { id: 1, title: 'featured image 01', venue: 'sequoia mansion · bridal suite', img: 'assets/images/featured/01-bridal-suite.webp', left: '3%', top: 44, width: 288, aspect: '4/5', dir: 'cw', spinDeg: 280, drop: 175, delayMs: 40, durMs: 1480, z: 3 },
  { id: 2, title: 'featured image 02', venue: 'sequoia mansion · ceremony', img: 'assets/images/featured/02-ceremony-kiss.webp', left: '37%', top: 96, width: 274, aspect: '4/3', dir: 'ccw', spinDeg: 320, drop: 205, delayMs: 280, durMs: 1860, z: 4 },
  { id: 3, title: 'featured image 03', venue: 'placerville · cocktail hour', img: 'assets/images/featured/03-signature-mocktails.webp', left: '70%', top: 36, width: 312, aspect: '4/5', dir: 'cw', spinDeg: 300, drop: 185, delayMs: 150, durMs: 1640, z: 2 },
  { id: 4, title: 'featured image 04', venue: 'sequoia mansion · sunset', img: 'assets/images/featured/04-sunset-balustrade.webp', left: '17%', top: 432, width: 296, aspect: '4/3', dir: 'ccw', spinDeg: 330, drop: 215, delayMs: 120, durMs: 1920, z: 5 },
  { id: 5, title: 'featured image 05', venue: 'placerville · twilight balcony', img: 'assets/images/featured/05-twilight-balcony.webp', left: '54%', top: 398, width: 316, aspect: '4/5', dir: 'cw', spinDeg: 290, drop: 195, delayMs: 340, durMs: 1540, z: 6 },
  { id: 6, title: 'featured image 06', venue: 'sequoia mansion · bridal party', img: 'assets/images/featured/06-bridal-party.webp', left: '4%', top: 742, width: 268, aspect: '4/5', dir: 'ccw', spinDeg: 315, drop: 225, delayMs: 80, durMs: 1760, z: 7 },
  { id: 7, title: 'featured image 07', venue: 'sequoia mansion · reception', img: 'assets/images/featured/07-vintage-cake-mirror.webp', left: '38%', top: 798, width: 302, aspect: '4/3', dir: 'cw', spinDeg: 295, drop: 200, delayMs: 310, durMs: 1420, z: 5 },
  { id: 8, title: 'featured image 08', venue: 'placerville · evening dance', img: 'assets/images/featured/08-evening-dance.webp', left: '71%', top: 724, width: 284, aspect: '4/5', dir: 'ccw', spinDeg: 285, drop: 210, delayMs: 210, durMs: 1890, z: 4 }
];

const FAIRY_MOTES = [
  { l: '4%', t: '0%', s: 2.5, d: '2.2s', del: '0.0s', sw: '3px' },
  { l: '22%', t: '-1%', s: 2.0, d: '2.8s', del: '0.4s', sw: '-3px' },
  { l: '48%', t: '0%', s: 3.0, d: '2.5s', del: '0.8s', sw: '2px' },
  { l: '76%', t: '-1%', s: 2.2, d: '2.6s', del: '0.2s', sw: '-4px' },
  { l: '96%', t: '4%', s: 2.5, d: '2.3s', del: '0.6s', sw: '3px' },
  { l: '100%', t: '32%', s: 2.2, d: '2.7s', del: '0.3s', sw: '-2px' },
  { l: '99%', t: '66%', s: 2.8, d: '2.4s', del: '0.9s', sw: '4px' },
  { l: '92%', t: '96%', s: 2.0, d: '2.9s', del: '0.5s', sw: '-3px' },
  { l: '62%', t: '99%', s: 2.6, d: '2.5s', del: '0.1s', sw: '3px' },
  { l: '30%', t: '98%', s: 2.2, d: '2.7s', del: '0.7s', sw: '-2px' },
  { l: '6%', t: '94%', s: 2.5, d: '2.3s', del: '0.3s', sw: '3px' },
  { l: '-1%', t: '62%', s: 2.0, d: '2.8s', del: '1.0s', sw: '-3px' },
  { l: '0%', t: '28%', s: 2.6, d: '2.4s', del: '0.5s', sw: '2px' }
];

function createEl(tag, className) {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  return el;
}

function buildFairyDustLayer() {
  const layer = createEl('div', 'fairy-dust-layer');
  layer.setAttribute('aria-hidden', 'true');
  for (const mote of FAIRY_MOTES) {
    const dot = createEl('span', 'fairy-mote');
    dot.style.left = mote.l;
    dot.style.top = mote.t;
    dot.style.width = `${mote.s}px`;
    dot.style.height = `${mote.s}px`;
    dot.style.setProperty('--dur', mote.d);
    dot.style.setProperty('--delay', mote.del);
    dot.style.setProperty('--sway', mote.sw);
    layer.appendChild(dot);
  }
  return layer;
}

function buildFrameFront(item, idx) {
  const front = createEl('div', 'frame-face-front frame-hover-card shadow-md relative');
  front.dataset.cardIdx = String(idx);
  front.appendChild(buildFairyDustLayer());

  const imgWrap = createEl('div', 'relative w-full overflow-hidden');
  imgWrap.style.aspectRatio = item.aspect;
  const img = createEl('img', 'w-full h-full object-cover');
  img.src = item.img;
  img.alt = `${item.title} — ${item.venue}`;
  img.loading = 'lazy';
  imgWrap.appendChild(img);
  front.appendChild(imgWrap);

  const ribbon = createEl('div', 'location-ribbon');
  ribbon.textContent = item.venue;
  front.appendChild(ribbon);
  return front;
}

function buildFrameBack(item) {
  const back = createEl('div', 'frame-face-back shadow-md');
  const mono = createEl('span', 'frame-face-back__mono font-editorial text-xl tracking-[0.25em]');
  mono.textContent = 'KI';
  const sub = createEl('span', 'frame-face-back__sub font-clean uppercase text-[8px] tracking-[0.3em] mt-1');
  sub.textContent = `featured ${String(item.id).padStart(2, '0')}`;
  back.appendChild(mono);
  back.appendChild(sub);
  return back;
}

function buildFrameElement(item, idx, onHover) {
  const signedSpin = item.dir === 'cw' ? -(item.spinDeg || 300) : (item.spinDeg || 300);
  const floatDur = (6.8 + (idx % 4) * 0.9).toFixed(1);
  const floatDelay = -(idx * 1.15).toFixed(2);
  const fx = idx % 2 === 0 ? '3px' : '-3px';
  const fy = idx % 3 === 0 ? '-3.5px' : '3px';

  const figure = createEl('figure', 'descend-frame editorial-photo cursor-pointer');
  figure.dataset.frameIdx = String(idx);
  figure.style.left = item.left;
  figure.style.top = `${item.top}px`;
  figure.style.width = `${item.width}px`;
  figure.style.zIndex = String(item.z);
  figure.style.setProperty('--drop', `-${item.drop}px`);
  figure.style.setProperty('--spin', `${signedSpin}deg`);
  figure.style.setProperty('--delay', `${item.delayMs || 0}ms`);
  figure.style.setProperty('--dur', `${item.durMs || 1600}ms`);

  const pushWrap = createEl('div', 'frame-push-wrap');
  pushWrap.dataset.pushIdx = String(idx);

  const floatWrap = createEl('div', 'frame-float-wrap');
  floatWrap.style.setProperty('--float-dur', `${floatDur}s`);
  floatWrap.style.setProperty('--float-delay', `${floatDelay}s`);
  floatWrap.style.setProperty('--fx', fx);
  floatWrap.style.setProperty('--fy', fy);

  floatWrap.appendChild(buildFrameFront(item, idx));
  floatWrap.appendChild(buildFrameBack(item));
  pushWrap.appendChild(floatWrap);
  figure.appendChild(pushWrap);

  figure.addEventListener('mouseenter', () => onHover(idx));
  figure.addEventListener('mouseleave', () => onHover(-1));
  return figure;
}

function computeCenters(items, stageW) {
  return items.map((item) => {
    const leftPct = Number.parseFloat(item.left) / 100;
    const approxH = item.aspect === '4/5' ? item.width * 1.25 : item.width * 0.75;
    return {
      cx: leftPct * stageW + item.width / 2,
      cy: item.top + approxH / 2,
      w: item.width,
      h: approxH
    };
  });
}

function clampAxis(coord, halfSpan, limit, pad) {
  if (coord - halfSpan < pad) {
    return halfSpan + pad - coord;
  }
  if (coord + halfSpan > limit - pad) {
    return limit - pad - (coord + halfSpan);
  }
  return 0;
}

function clampNudge(center, stageW, stageH, pad) {
  return {
    nudgeX: clampAxis(center.cx, center.w, stageW, pad),
    nudgeY: clampAxis(center.cy, center.h, stageH, pad)
  };
}

function computeNeighborPush(activeCenter, neighbor, stageW, stageH) {
  const dx = neighbor.cx - activeCenter.x;
  const dy = neighbor.cy - activeCenter.y;
  const dist = Math.hypot(dx, dy) || 1;
  const radius = 640;
  let px = 0;
  let py = 0;
  if (dist < radius) {
    const strength = Math.pow(1 - dist / radius, 1.3) * 185;
    px = (dx / dist) * strength;
    py = (dy / dist) * strength;
  }
  const clampedX = Math.max(neighbor.w / 2 + 8 - neighbor.cx, Math.min(stageW - neighbor.w / 2 - 8 - neighbor.cx, px));
  const clampedY = Math.max(neighbor.h / 2 + 8 - neighbor.cy, Math.min(stageH - neighbor.h / 2 - 8 - neighbor.cy, py));
  return { px: clampedX, py: clampedY };
}

function updateFrameHoverState(el, idx, activeIdx, ctx) {
  const pushWrap = el.querySelector('.frame-push-wrap');
  const hoverCard = el.querySelector('.frame-hover-card');
  if (!pushWrap || !hoverCard) {
    return;
  }
  if (activeIdx === -1) {
    el.classList.remove('is-hovered');
    pushWrap.style.transform = 'translate3d(0, 0, 0)';
    hoverCard.style.transform = 'scale(1)';
    return;
  }
  if (idx === activeIdx) {
    el.classList.add('is-hovered');
    pushWrap.style.transform = `translate3d(${ctx.activeNudge.nudgeX.toFixed(1)}px, ${ctx.activeNudge.nudgeY.toFixed(1)}px, 0)`;
    hoverCard.style.transform = 'scale(2)';
    return;
  }
  el.classList.remove('is-hovered');
  const activeCenter = {
    x: ctx.centers[activeIdx].cx + ctx.activeNudge.nudgeX,
    y: ctx.centers[activeIdx].cy + ctx.activeNudge.nudgeY
  };
  const { px, py } = computeNeighborPush(activeCenter, ctx.centers[idx], ctx.stageW, ctx.stageH);
  pushWrap.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
  hoverCard.style.transform = 'scale(1)';
}

function readStoredFeatured() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length === 8) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read restrictions
  }
  return null;
}

export async function loadInitialFeatured() {
  const cached = readStoredFeatured();
  if (cached) {
    return cached;
  }
  try {
    if (typeof fetch === 'function') {
      const res = await fetch('data/featured-images.json');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length === 8) {
          return data;
        }
      }
    }
  } catch {
    // Fallback when opened directly without HTTP server
  }
  return FALLBACK_FEATURED.map((item) => ({ ...item }));
}

export function createFeaturedGallery(stageEl, initialItems) {
  let items = initialItems.map((item) => ({ ...item }));

  function applyHoverRepulsion(activeIdx) {
    if (!stageEl) {
      return;
    }
    stageEl.classList.toggle('has-active-hover', activeIdx !== -1);
    const frames = [...stageEl.querySelectorAll('.descend-frame')];
    const rect = stageEl.getBoundingClientRect();
    const stageW = rect.width || 1180;
    const stageH = rect.height || 1120;
    const centers = computeCenters(items, stageW);
    const activeNudge = activeIdx === -1 ? { nudgeX: 0, nudgeY: 0 } : clampNudge(centers[activeIdx], stageW, stageH, 16);
    const ctx = { centers, activeNudge, stageW, stageH };
    frames.forEach((el, idx) => updateFrameHoverState(el, idx, activeIdx, ctx));
  }

  function updateScrollDescent() {
    if (!stageEl) {
      return;
    }
    const rect = stageEl.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const frames = stageEl.querySelectorAll('.descend-frame');
    if (rect.top > vh + 120) {
      frames.forEach((el) => el.classList.remove('is-revealed'));
      return;
    }
    frames.forEach((el, idx) => {
      if (rect.top + items[idx].top < vh * 0.94) {
        el.classList.add('is-revealed');
      }
    });
  }

  function render() {
    if (!stageEl) {
      return;
    }
    stageEl.replaceChildren();
    items.forEach((item, idx) => {
      stageEl.appendChild(buildFrameElement(item, idx, applyHoverRepulsion));
    });
    updateScrollDescent();
  }

  function setItems(nextItems) {
    items = nextItems.map((item) => ({ ...item }));
    render();
  }

  function getItems() {
    return items.map((item) => ({ ...item }));
  }

  window.addEventListener('scroll', () => requestAnimationFrame(updateScrollDescent), { passive: true });
  window.addEventListener('resize', () => requestAnimationFrame(updateScrollDescent));
  render();

  return { render, setItems, getItems, updateScrollDescent, applyHoverRepulsion };
}
