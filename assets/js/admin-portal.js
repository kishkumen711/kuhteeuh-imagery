/**
 * Studio Admin Portal Module
 * Opened via the discreet heart trigger in the bottom-right corner of the hero photo.
 * Manages all 8 Featured Image slots safely without innerHTML.
 */

import { FALLBACK_FEATURED, STORAGE_KEY } from './featured-gallery.js';

const DEMO_PASSCODES = new Set(['katja', 'kuhteeuh']);

function buildSlotHeader(item) {
  const topRow = document.createElement('div');
  topRow.className = 'flex items-center justify-between';
  const title = document.createElement('span');
  title.className = 'section-heading font-semibold uppercase tracking-[0.18em] text-[10px]';
  title.textContent = `featured image 0${item.id}`;
  const sizeBadge = document.createElement('span');
  sizeBadge.className = 'section-eyebrow text-[10px] font-mono';
  sizeBadge.textContent = `${item.width}px`;
  topRow.appendChild(title);
  topRow.appendChild(sizeBadge);
  return topRow;
}

function buildSlotActions(item, idx, callbacks) {
  const actions = document.createElement('div');
  actions.className = 'flex items-center justify-between gap-2 pt-1';

  const uploadLabel = document.createElement('label');
  uploadLabel.className = 'btn-outline px-2.5 py-1 rounded border text-[10px] uppercase tracking-[0.16em] cursor-pointer hover:opacity-80';
  uploadLabel.textContent = 'upload photo';
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.className = 'hidden';
  fileInput.addEventListener('change', (e) => callbacks.onUpload(idx, e.target.files?.[0]));
  uploadLabel.appendChild(fileInput);

  const dirBtn = document.createElement('button');
  dirBtn.type = 'button';
  dirBtn.className = 'admin-slot-dir px-2 py-1 rounded border text-[10px] uppercase tracking-[0.14em] cursor-pointer';
  dirBtn.textContent = `rot: ${item.dir.toUpperCase()}`;
  dirBtn.addEventListener('click', () => callbacks.onToggleDir(idx));

  actions.appendChild(uploadLabel);
  actions.appendChild(dirBtn);
  return actions;
}

function buildSlotCard(item, idx, callbacks) {
  const card = document.createElement('div');
  card.className = 'admin-slot-card p-3.5 rounded border flex gap-3 items-start';

  const thumbWrap = document.createElement('div');
  thumbWrap.className = 'admin-slot-thumb w-20 h-24 shrink-0 overflow-hidden border';
  const thumb = document.createElement('img');
  thumb.src = item.img;
  thumb.alt = `Featured slot ${item.id}`;
  thumb.className = 'w-full h-full object-cover';
  thumbWrap.appendChild(thumb);

  const body = document.createElement('div');
  body.className = 'flex-1 space-y-2 text-xs font-clean';

  const venueInput = document.createElement('input');
  venueInput.type = 'text';
  venueInput.value = item.venue;
  venueInput.placeholder = 'venue / caption';
  venueInput.className = 'editorial-input py-1 text-xs';
  venueInput.addEventListener('input', (e) => callbacks.onVenueChange(idx, e.target.value));

  body.appendChild(buildSlotHeader(item));
  body.appendChild(venueInput);
  body.appendChild(buildSlotActions(item, idx, callbacks));

  card.appendChild(thumbWrap);
  card.appendChild(body);
  return card;
}

function queryPortalDom() {
  return {
    modal: document.getElementById('adminPortalModal'),
    authView: document.getElementById('adminAuthView'),
    editorView: document.getElementById('adminEditorView'),
    footerBar: document.getElementById('adminFooterBar'),
    slotsGrid: document.getElementById('adminSlotsGrid'),
    heartTrigger: document.getElementById('adminHeartTrigger'),
    closeBtn: document.getElementById('closeAdminBtn'),
    passInput: document.getElementById('adminPassInput'),
    unlockBtn: document.getElementById('adminUnlockBtn'),
    demoBtn: document.getElementById('adminDemoBtn'),
    authErr: document.getElementById('adminAuthErr'),
    saveBtn: document.getElementById('adminSaveBtn'),
    resetBtn: document.getElementById('adminResetBtn'),
    saveStatus: document.getElementById('adminSaveStatus')
  };
}

function persistDraft(draft) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota or privacy mode restrictions
  }
}

function clearStoredDraft() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

function bindAuthEvents(dom, state, showEditor) {
  dom.heartTrigger.addEventListener('click', () => {
    dom.modal.classList.remove('hidden');
    dom.saveStatus.textContent = '';
    if (state.unlocked) {
      showEditor();
    }
  });

  dom.closeBtn.addEventListener('click', () => dom.modal.classList.add('hidden'));
  dom.demoBtn.addEventListener('click', showEditor);

  dom.unlockBtn.addEventListener('click', () => {
    const val = (dom.passInput.value || '').trim().toLowerCase();
    if (DEMO_PASSCODES.has(val)) {
      dom.authErr.textContent = '';
      showEditor();
    } else {
      dom.authErr.textContent = 'Invalid passcode (demo passcode: katja)';
    }
  });
}

export function initAdminPortal(galleryApi) {
  const dom = queryPortalDom();
  if (!dom.modal || !dom.heartTrigger || !galleryApi) {
    return null;
  }

  const state = { unlocked: false, draft: [] };

  const callbacks = {
    onVenueChange(idx, val) {
      state.draft[idx].venue = val;
    },
    onToggleDir(idx) {
      state.draft[idx].dir = state.draft[idx].dir === 'cw' ? 'ccw' : 'cw';
      renderSlots();
    },
    onUpload(idx, file) {
      if (!file) {
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        state.draft[idx].img = String(reader.result);
        renderSlots();
      };
      reader.readAsDataURL(file);
    }
  };

  function renderSlots() {
    dom.slotsGrid.replaceChildren();
    state.draft.forEach((item, idx) => {
      dom.slotsGrid.appendChild(buildSlotCard(item, idx, callbacks));
    });
  }

  function showEditor() {
    state.unlocked = true;
    state.draft = galleryApi.getItems();
    dom.authView.classList.add('hidden');
    dom.editorView.classList.remove('hidden');
    dom.footerBar.classList.remove('hidden');
    renderSlots();
  }

  bindAuthEvents(dom, state, showEditor);

  dom.saveBtn.addEventListener('click', () => {
    galleryApi.setItems(state.draft);
    persistDraft(state.draft);
    dom.saveStatus.textContent = '✓ Published live to Featured Images';
  });

  dom.resetBtn.addEventListener('click', () => {
    clearStoredDraft();
    const defaults = FALLBACK_FEATURED.map((item) => ({ ...item }));
    state.draft = defaults.map((item) => ({ ...item }));
    galleryApi.setItems(defaults);
    renderSlots();
    dom.saveStatus.textContent = 'Reset to defaults';
  });

  return { showEditor };
}
