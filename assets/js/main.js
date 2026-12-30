/**
 * Kuhteeuh Imagery — Main Entry Orchestrator
 */

import { createFeaturedGallery, loadInitialFeatured } from './featured-gallery.js';
import { initReviewsDeck } from './reviews-deck.js';
import { initInstagramFeed } from './instagram-feed.js';
import { initAdminPortal } from './admin-portal.js';

function initPreloader() {
  const loader = document.getElementById('siteLoader');
  const count = document.getElementById('loaderCount');
  if (!loader) {
    return;
  }
  const steps = ['00', '28', '64', '88', '99'];
  steps.forEach((val, idx) => {
    setTimeout(() => {
      if (count) {
        count.textContent = val;
      }
    }, idx * 140);
  });
  setTimeout(() => {
    loader.style.opacity = '0';
    setTimeout(() => {
      loader.style.display = 'none';
    }, 500);
  }, 780);
}

function initMenuOverlay() {
  const menuOverlay = document.getElementById('menuOverlay');
  const openBtn = document.getElementById('openMenuBtn');
  const closeBtn = document.getElementById('closeMenuBtn');
  if (!menuOverlay || !openBtn || !closeBtn) {
    return;
  }
  openBtn.addEventListener('click', () => menuOverlay.classList.remove('hidden'));
  closeBtn.addEventListener('click', () => menuOverlay.classList.add('hidden'));
  document.querySelectorAll('.menu-link').forEach((link) => {
    link.addEventListener('click', () => menuOverlay.classList.add('hidden'));
  });
}

function initInquiryForm() {
  const form = document.getElementById('inquiryForm');
  const status = document.getElementById('formStatus');
  if (!form || !status) {
    return;
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '✓ Inquiry received — Katja will respond within 24–48 hours.';
    form.reset();
  });
}

export async function bootstrap() {
  initPreloader();
  initMenuOverlay();
  initInquiryForm();

  const initialFeatured = await loadInitialFeatured();
  const galleryApi = createFeaturedGallery(document.getElementById('featuredStage'), initialFeatured);
  initAdminPortal(galleryApi);

  await initReviewsDeck(document.getElementById('reviewDeck'));
  initInstagramFeed(
    document.getElementById('igGrid'),
    document.getElementById('igBtnRecent'),
    document.getElementById('igBtnTop')
  );
}

if (typeof document !== 'undefined') {
  bootstrap();
}
