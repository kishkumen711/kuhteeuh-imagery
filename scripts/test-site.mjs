#!/usr/bin/env node
/**
 * Kuhteeuh Imagery — Automated DOM & Interaction Test Suite
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(ROOT);

function createClassList(classSet) {
  return {
    add(c) {
      classSet.add(c);
    },
    remove(c) {
      classSet.delete(c);
    },
    toggle(c, force) {
      if (force === undefined) {
        if (classSet.has(c)) {
          classSet.delete(c);
        } else {
          classSet.add(c);
        }
      } else if (force) {
        classSet.add(c);
      } else {
        classSet.delete(c);
      }
    },
    contains(c) {
      return classSet.has(c);
    }
  };
}

function createStyleStore() {
  return {
    _props: {},
    setProperty(k, v) {
      this._props[k] = String(v);
    }
  };
}

function matches(node, sel) {
  if (sel.startsWith('.')) {
    return node.classList.contains(sel.slice(1));
  }
  const attrMatch = sel.match(/^\[data-([a-z-]+)="([^"]+)"\]$/);
  if (attrMatch) {
    const key = attrMatch[1].replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
    return node.dataset[key] === attrMatch[2];
  }
  return false;
}

function queryAllDescendants(root, sel) {
  const out = [];
  function walk(n) {
    for (const ch of n.children) {
      if (matches(ch, sel)) {
        out.push(ch);
      }
      walk(ch);
    }
  }
  walk(root);
  return out;
}

function createNode(tag = 'div', id = '') {
  const listeners = new Map();
  const attrs = new Map();
  const classSet = new Set();

  const node = {
    tagName: tag.toUpperCase(),
    id,
    dataset: {},
    style: createStyleStore(),
    children: [],
    textContent: '',
    value: '',
    src: '',
    alt: '',
    href: '',
    target: '',
    rel: '',
    loading: '',
    type: '',
    accept: '',
    placeholder: '',
    get className() {
      return [...classSet].join(' ');
    },
    set className(val) {
      classSet.clear();
      String(val).split(/\s+/).filter(Boolean).forEach((c) => classSet.add(c));
    },
    classList: createClassList(classSet),
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => attrs.get(k),
    appendChild(child) {
      node.children.push(child);
      return child;
    },
    replaceChildren(...next) {
      node.children = [...next];
    },
    addEventListener(ev, fn) {
      const list = listeners.get(ev) || [];
      list.push(fn);
      listeners.set(ev, list);
    },
    dispatch(ev, extra = {}) {
      const eventObj = {
        target: node,
        defaultPrevented: false,
        preventDefault() {
          eventObj.defaultPrevented = true;
        },
        ...extra
      };
      for (const fn of listeners.get(ev) || []) {
        fn(eventObj);
      }
      return eventObj;
    },
    getBoundingClientRect: () => ({ top: 200, width: 1200, height: 1120 }),
    reset() {
      node._wasReset = true;
    },
    querySelectorAll: (sel) => queryAllDescendants(node, sel),
    querySelector: (sel) => queryAllDescendants(node, sel)[0] || null
  };
  return node;
}

function readFixtureJson(relUrl) {
  if (relUrl === 'data/featured-images.json') {
    return JSON.parse(fs.readFileSync('data/featured-images.json', 'utf8'));
  }
  if (relUrl === 'data/reviews.json') {
    return JSON.parse(fs.readFileSync('data/reviews.json', 'utf8'));
  }
  throw new Error(`Unexpected fixture URL: ${relUrl}`);
}

function setupVirtualDom() {
  const idList = [
    'siteLoader', 'loaderCount', 'menuOverlay', 'openMenuBtn', 'closeMenuBtn',
    'featuredStage', 'adminPortalModal', 'adminAuthView', 'adminEditorView',
    'adminFooterBar', 'adminSlotsGrid', 'adminHeartTrigger', 'closeAdminBtn',
    'adminPassInput', 'adminUnlockBtn', 'adminDemoBtn', 'adminAuthErr',
    'adminSaveBtn', 'adminResetBtn', 'adminSaveStatus',
    'reviewDeck', 'igGrid', 'igBtnRecent', 'igBtnTop', 'inquiryForm', 'formStatus'
  ];
  const elementsById = new Map(idList.map((id) => [id, createNode('div', id)]));
  for (const hiddenId of ['menuOverlay', 'adminPortalModal', 'adminEditorView', 'adminFooterBar']) {
    elementsById.get(hiddenId).classList.add('hidden');
  }

  const store = new Map();
  const windowEvents = [];
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      store.set(k, String(v));
    },
    removeItem: (k) => {
      store.delete(k);
    }
  };
  globalThis.window = {
    innerHeight: 900,
    addEventListener(ev, fn) {
      windowEvents.push({ ev, fn });
    }
  };
  globalThis.requestAnimationFrame = (fn) => fn();
  globalThis.document = {
    createElement: (tag) => createNode(tag),
    getElementById: (id) => elementsById.get(id) || null,
    querySelectorAll: () => []
  };
  globalThis.fetch = async (relUrl) => ({
    ok: true,
    json: async () => readFixtureJson(relUrl)
  });

  return elementsById;
}

function assertCondition(cond, msg) {
  if (!cond) {
    throw new Error(msg);
  }
}

function verifyFeaturedInteractions(stageEl, featured) {
  const widths = featured.map((f) => f.width);
  const ratio = Math.max(...widths) / Math.min(...widths);
  assertCondition(featured.length === 8, `Expected 8 featured items, got ${featured.length}`);
  assertCondition(ratio <= 1.2, `Width ratio ${ratio.toFixed(3)} exceeds 1.20 limit`);
  assertCondition(new Set(featured.map((f) => f.img)).size === 8, 'Expected 8 distinct featured images');
  assertCondition(new Set(featured.map((f) => f.delayMs + f.durMs)).size === 8, 'Expected 8 unique spiral landing times');

  const frames = stageEl.querySelectorAll('.descend-frame');
  assertCondition(frames.length === 8, `Expected 8 rendered DOM frames, got ${frames.length}`);
  assertCondition(frames[0].classList.contains('is-revealed'), 'Top-row frame should be revealed');
  assertCondition(!frames[6].classList.contains('is-revealed'), 'Off-screen bottom-row frame should wait until scrolled into view');

  frames[0].dispatch('mouseenter');
  assertCondition(stageEl.classList.contains('has-active-hover'), 'Missing sibling blur class has-active-hover');
  assertCondition(frames[0].querySelector('.frame-hover-card').style.transform === 'scale(2)', 'Hovered frame did not enlarge to scale(2)');
  const topMatch = frames[0].querySelector('.frame-push-wrap').style.transform.match(/translate3d\(([-\d.]+)px,\s*([-\d.]+)px/);
  assertCondition(Boolean(topMatch) && Number.parseFloat(topMatch[2]) > 0, 'Top-row hovered frame must nudge downward to stay below marquee');
  assertCondition(frames[1].querySelector('.frame-push-wrap').style.transform !== 'translate3d(0, 0, 0)', 'Neighboring frame was not softly pushed away');

  frames[0].dispatch('mouseleave');
  assertCondition(!stageEl.classList.contains('has-active-hover'), 'Sibling blur did not clear on mouseleave');
  return { count: frames.length, ratio };
}

function verifyAdminPortal(elementsById, galleryApi, initAdminPortal) {
  initAdminPortal(galleryApi);
  elementsById.get('adminHeartTrigger').dispatch('click');
  assertCondition(!elementsById.get('adminPortalModal').classList.contains('hidden'), 'Heart trigger did not open Admin Portal');

  elementsById.get('adminPassInput').value = 'badpass';
  elementsById.get('adminUnlockBtn').dispatch('click');
  assertCondition(elementsById.get('adminEditorView').classList.contains('hidden'), 'Invalid passcode unlocked Admin Portal');

  elementsById.get('adminPassInput').value = 'katja';
  elementsById.get('adminUnlockBtn').dispatch('click');
  assertCondition(!elementsById.get('adminEditorView').classList.contains('hidden'), 'Valid passcode failed to unlock Admin Portal');
  assertCondition(elementsById.get('adminSlotsGrid').children.length === 8, 'Admin Portal did not render 8 slots');

  elementsById.get('adminSaveBtn').dispatch('click');
  assertCondition(elementsById.get('adminSaveStatus').textContent.includes('Published'), 'Admin publish failed');

  elementsById.get('adminResetBtn').dispatch('click');
  assertCondition(elementsById.get('adminSaveStatus').textContent.includes('Reset'), 'Admin reset failed');
}

const elementsById = setupVirtualDom();
const { createFeaturedGallery, loadInitialFeatured } = await import('../assets/js/featured-gallery.js');
const { initReviewsDeck } = await import('../assets/js/reviews-deck.js');
const { initInstagramFeed } = await import('../assets/js/instagram-feed.js');
const { initAdminPortal } = await import('../assets/js/admin-portal.js');

const featured = await loadInitialFeatured();
const stageEl = elementsById.get('featuredStage');
const galleryApi = createFeaturedGallery(stageEl, featured);
const featuredSummary = verifyFeaturedInteractions(stageEl, featured);

const deckEl = elementsById.get('reviewDeck');
await initReviewsDeck(deckEl);
assertCondition(deckEl.children.length === 3, 'Expected 3 review cards');

const igGrid = elementsById.get('igGrid');
initInstagramFeed(igGrid, elementsById.get('igBtnRecent'), elementsById.get('igBtnTop'));
assertCondition(igGrid.children.length === 5, 'Expected 5 Instagram tiles');
elementsById.get('igBtnTop').dispatch('click');
assertCondition(igGrid.children[0].querySelector('.ig-meta').textContent.includes('♥'), 'Instagram Top Liked toggle did not update tiles');

verifyAdminPortal(elementsById, galleryApi, initAdminPortal);

console.log('ALL KUHTEEUH IMAGERY SITE TESTS PASSED:', {
  featuredSlots: featuredSummary.count,
  widthRatio: Number(featuredSummary.ratio.toFixed(3)),
  reviewsCards: deckEl.children.length,
  instagramTiles: igGrid.children.length,
  adminPortalVerified: true
});
