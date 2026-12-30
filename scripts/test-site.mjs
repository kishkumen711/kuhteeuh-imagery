#!/usr/bin/env node
/**
 * Kuhteeuh Imagery — Automated DOM & Interaction Test Suite
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Minimal virtual DOM supporting element tree creation, classList, dataset, style & events
function createNode(tag = 'div', id = '') {
  const listeners = {};
  const attrs = {};
  const styles = {
    _props: {},
    setProperty(k, v) {
      this._props[k] = String(v);
    }
  };
  const classSet = new Set();
  const node = {
    tagName: tag.toUpperCase(),
    id,
    dataset: {},
    style: styles,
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
      String(val)
        .split(/\s+/)
        .filter(Boolean)
        .forEach((c) => classSet.add(c));
    },
    classList: {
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
    },
    setAttribute(k, v) {
      attrs[k] = String(v);
    },
    getAttribute(k) {
      return attrs[k];
    },
    appendChild(child) {
      node.children.push(child);
      return child;
    },
    replaceChildren(...next) {
      node.children = [...next];
    },
    addEventListener(ev, fn) {
      if (!listeners[ev]) {
        listeners[ev] = [];
      }
      listeners[ev].push(fn);
    },
    dispatch(ev, extra = {}) {
      for (const fn of listeners[ev] || []) {
        fn({ target: node, preventDefault() {}, ...extra });
      }
    },
    getBoundingClientRect() {
      return { top: 200, width: 1200, height: 1120 };
    },
    reset() {
      node._wasReset = true;
    },
    querySelectorAll(sel) {
      const out = [];
      function walk(n) {
        for (const ch of n.children) {
          if (matches(ch, sel)) {
            out.push(ch);
          }
          walk(ch);
        }
      }
      walk(node);
      return out;
    },
    querySelector(sel) {
      return node.querySelectorAll(sel)[0] || null;
    }
  };
  return node;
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

const store = {};
globalThis.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => {
    store[k] = String(v);
  },
  removeItem: (k) => {
    delete store[k];
  }
};
globalThis.window = { innerHeight: 900, addEventListener() {} };
globalThis.requestAnimationFrame = (fn) => fn();
globalThis.document = {
  createElement: (tag) => createNode(tag),
  getElementById: (id) => elementsById.get(id) || null,
  querySelectorAll: () => []
};
globalThis.fetch = async (relUrl) => {
  const filePath = path.join(ROOT, relUrl);
  return {
    ok: true,
    json: async () => JSON.parse(fs.readFileSync(filePath, 'utf8'))
  };
};

// Dynamically import production modules and execute full verification
const { createFeaturedGallery, loadInitialFeatured } = await import('../assets/js/featured-gallery.js');
const { initReviewsDeck } = await import('../assets/js/reviews-deck.js');
const { initInstagramFeed } = await import('../assets/js/instagram-feed.js');
const { initAdminPortal } = await import('../assets/js/admin-portal.js');

const featured = await loadInitialFeatured();
if (featured.length !== 8) {
  throw new Error(`Expected 8 featured items, got ${featured.length}`);
}
const widths = featured.map((f) => f.width);
const ratio = Math.max(...widths) / Math.min(...widths);
if (ratio > 1.2) {
  throw new Error(`Width ratio ${ratio.toFixed(3)} exceeds 1.20 limit`);
}
if (new Set(featured.map((f) => f.img)).size !== 8) {
  throw new Error('Expected 8 distinct featured images');
}
if (new Set(featured.map((f) => f.delayMs + f.durMs)).size !== 8) {
  throw new Error('Expected 8 unique spiral landing times');
}

const stageEl = elementsById.get('featuredStage');
const galleryApi = createFeaturedGallery(stageEl, featured);
const frames = stageEl.querySelectorAll('.descend-frame');
if (frames.length !== 8) {
  throw new Error(`Expected 8 rendered DOM frames, got ${frames.length}`);
}

// Entry-gated reveal check (rect.top=200, vh=900 -> threshold 846)
if (!frames[0].classList.contains('is-revealed')) {
  throw new Error('Top-row frame should be revealed');
}
if (frames[6].classList.contains('is-revealed')) {
  throw new Error('Off-screen bottom-row frame should wait until scrolled into view');
}

// Hover 2x + downward containment clamp + neighbor push + sibling blur
frames[0].dispatch('mouseenter');
if (!stageEl.classList.contains('has-active-hover')) {
  throw new Error('Missing sibling blur class has-active-hover');
}
if (frames[0].querySelector('.frame-hover-card').style.transform !== 'scale(2)') {
  throw new Error('Hovered frame did not enlarge to scale(2)');
}
const topMatch = frames[0].querySelector('.frame-push-wrap').style.transform.match(/translate3d\(([-\d.]+)px,\s*([-\d.]+)px/);
if (!topMatch || Number.parseFloat(topMatch[2]) <= 0) {
  throw new Error('Top-row hovered frame must nudge downward to stay below marquee');
}
if (frames[1].querySelector('.frame-push-wrap').style.transform === 'translate3d(0, 0, 0)') {
  throw new Error('Neighboring frame was not softly pushed away');
}
frames[0].dispatch('mouseleave');
if (stageEl.classList.contains('has-active-hover')) {
  throw new Error('Sibling blur did not clear on mouseleave');
}

// Reviews deck
const deckEl = elementsById.get('reviewDeck');
await initReviewsDeck(deckEl);
if (deckEl.children.length !== 3) {
  throw new Error('Expected 3 review cards');
}

// Instagram switcher
const igGrid = elementsById.get('igGrid');
initInstagramFeed(igGrid, elementsById.get('igBtnRecent'), elementsById.get('igBtnTop'));
if (igGrid.children.length !== 5) {
  throw new Error('Expected 5 Instagram tiles');
}
elementsById.get('igBtnTop').dispatch('click');
if (!igGrid.children[0].querySelector('.ig-meta').textContent.includes('♥')) {
  throw new Error('Instagram Top Liked toggle did not update tiles');
}

// Admin Portal auth gate + publish + reset
initAdminPortal(galleryApi);
elementsById.get('adminHeartTrigger').dispatch('click');
if (elementsById.get('adminPortalModal').classList.contains('hidden')) {
  throw new Error('Heart trigger did not open Admin Portal');
}
elementsById.get('adminPassInput').value = 'badpass';
elementsById.get('adminUnlockBtn').dispatch('click');
if (!elementsById.get('adminEditorView').classList.contains('hidden')) {
  throw new Error('Invalid passcode unlocked Admin Portal');
}
elementsById.get('adminPassInput').value = 'katja';
elementsById.get('adminUnlockBtn').dispatch('click');
if (elementsById.get('adminEditorView').classList.contains('hidden')) {
  throw new Error('Valid passcode failed to unlock Admin Portal');
}
if (elementsById.get('adminSlotsGrid').children.length !== 8) {
  throw new Error('Admin Portal did not render 8 slots');
}
elementsById.get('adminSaveBtn').dispatch('click');
if (!elementsById.get('adminSaveStatus').textContent.includes('Published')) {
  throw new Error('Admin publish failed');
}
elementsById.get('adminResetBtn').dispatch('click');
if (!elementsById.get('adminSaveStatus').textContent.includes('Reset')) {
  throw new Error('Admin reset failed');
}

console.log('ALL KUHTEEUH IMAGERY SITE TESTS PASSED:', {
  featuredSlots: frames.length,
  widthRatio: Number(ratio.toFixed(3)),
  reviewsCards: deckEl.children.length,
  instagramTiles: igGrid.children.length,
  adminPortalVerified: true
});
