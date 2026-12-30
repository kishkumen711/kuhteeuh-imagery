/**
 * Studio Admin Portal Module
 * Opened via the discreet heart trigger in the bottom-right corner of the hero photo.
 * Manages all 8 Featured Image slots safely without innerHTML.
 */

import { FALLBACK_FEATURED, STORAGE_KEY } from './featured-gallery.js';

const DEMO_PASSCODES = new Set(['katja', 'kuhteeuh']);

function buildSlotCard(item, idx, onVenueChange, onToggleDir, onUpload) {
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

  const venueInput = document.createElement('input');
  venueInput.type = 'text';
  venueInput.value = item.venue;
  venueInput.placeholder = 'venue / caption';
  venueInput.className = 'editorial-input py-1 text-xs';
  venueInput.addEventListener('input', (e) => onVenueChange(idx, e.target.value));

  const actions = document.createElement('div');
  actions.className = 'flex items-center justify-between gap-2 pt-1';

  const uploadLabel = document.createElement('label');
  uploadLabel.className = 'btn-outline px-2.5 py-1 rounded border text-[10px] uppercase tracking-[0.16em] cursor-pointer hover:opacity-80';
  uploadLabel.textContent = 'upload photo';
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.className = 'hidden';
  fileInput.addEventListener('change', (e) => onUpload(idx, e.target.files?.[0]));
  uploadLabel.appendChild(fileInput);

  const dirBtn = document.createElement('button');
  dirBtn.type = 'button';
  dirBtn.className = 'admin-slot-dir px-2 py-1 rounded border text-[10px] uppercase tracking-[0.14em] cursor-pointer';
  dirBtn.textContent = `rot: ${item.dir.toUpperCase()}`;
  dirBtn.addEventListener('click', () => onToggleDir(idx));

  actions.appendChild(uploadLabel);
  actions.appendChild(dirBtn);
  body.appendChild(topRow);
  body.appendChild(venueInput);
  body.appendChild(actions);

  card.appendChild(thumbWrap);
  card.appendChild(body);
  return card;
}

export function initAdminPortal(galleryApi) {
  const modal = document.getElementById('adminPortalModal');
  const authView = document.getElementById('adminAuthView');
  const editorView = document.getElementById('adminEditorView');
  const footerBar = document.getElementById('adminFooterBar');
  const slotsGrid = document.getElementById('adminSlotsGrid');
  const heartTrigger = document.getElementById('adminHeartTrigger');
  const closeBtn = document.getElementById('closeAdminBtn');
  const passInput = document.getElementById('adminPassInput');
  const unlockBtn = document.getElementById('adminUnlockBtn');
  const demoBtn = document.getElementById('adminDemoBtn');
  const authErr = document.getElementById('adminAuthErr');
  const saveBtn = document.getElementById('adminSaveBtn');
  const resetBtn = document.getElementById('adminResetBtn');
  const saveStatus = document.getElementById('adminSaveStatus');

  if (!modal || !heartTrigger || !galleryApi) {
    return null;
  }

  let unlocked = false;
  let draft = [];

  function renderSlots() {
    slotsGrid.replaceChildren();
    draft.forEach((item, idx) => {
      const card = buildSlotCard(
        item,
        idx,
        (i, val) => {
          draft[i].venue = val;
        },
        (i) => {
          draft[i].dir = draft[i].dir === 'cw' ? 'ccw' : 'cw';
          renderSlots();
        },
        (i, file) => {
          if (!file) {
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            draft[i].img = String(reader.result);
            renderSlots();
          };
          reader.readAsDataURL(file);
        }
      );
      slotsGrid.appendChild(card);
    });
  }

  function showEditor() {
    unlocked = true;
    draft = galleryApi.getItems();
    authView.classList.add('hidden');
    editorView.classList.remove('hidden');
    footerBar.classList.remove('hidden');
    renderSlots();
  }

  heartTrigger.addEventListener('click', () => {
    modal.classList.remove('hidden');
    saveStatus.textContent = '';
    if (unlocked) {
      showEditor();
    }
  });

  closeBtn.addEventListener('click', () => modal.classList.add('hidden'));

  unlockBtn.addEventListener('click', () => {
    const val = (passInput.value || '').trim().toLowerCase();
    if (DEMO_PASSCODES.has(val)) {
      authErr.textContent = '';
      showEditor();
    } else {
      authErr.textContent = 'Invalid passcode (demo passcode: katja)';
    }
  });

  demoBtn.addEventListener('click', showEditor);

  saveBtn.addEventListener('click', () => {
    galleryApi.setItems(draft);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota / privacy mode restrictions
    }
    saveStatus.textContent = '✓ Published live to Featured Images';
  });

  resetBtn.addEventListener('click', () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
    const defaults = FALLBACK_FEATURED.map((item) => ({ ...item }));
    draft = defaults.map((item) => ({ ...item }));
    galleryApi.setItems(defaults);
    renderSlots();
    saveStatus.textContent = 'Reset to defaults';
  });

  return { showEditor };
}
