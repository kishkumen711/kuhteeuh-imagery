/**
 * Auto-Synced Instagram Footer Module
 * Switches cleanly between Most Recent and Top Liked feeds.
 * Ready to hydrate from a Cloudflare Worker / Instagram Graph API endpoint.
 */

const INSTAGRAM_URL = 'https://www.instagram.com/bykuhteeuh.imagery';

const FEEDS = {
  recent: [
    { src: 'assets/images/featured/05-twilight-balcony.webp', badge: '2d ago', hideMobile: false },
    { src: 'assets/images/featured/02-ceremony-kiss.webp', badge: '5d ago', hideMobile: false },
    { src: 'assets/images/featured/07-vintage-cake-mirror.webp', badge: '1w ago', hideMobile: false },
    { src: 'assets/images/gallery/first-dance.webp', badge: '2w ago', hideMobile: true },
    { src: 'assets/images/gallery/veil-moment.webp', badge: '3w ago', hideMobile: true }
  ],
  top: [
    { src: 'assets/images/featured/05-twilight-balcony.webp', badge: '♥ 1,890', hideMobile: false },
    { src: 'assets/images/gallery/first-dance.webp', badge: '♥ 1,640', hideMobile: false },
    { src: 'assets/images/featured/02-ceremony-kiss.webp', badge: '♥ 1,420', hideMobile: false },
    { src: 'assets/images/featured/07-vintage-cake-mirror.webp', badge: '♥ 1,310', hideMobile: true },
    { src: 'assets/images/featured/03-signature-mocktails.webp', badge: '♥ 1,185', hideMobile: true }
  ]
};

function buildTile(item) {
  const link = document.createElement('a');
  link.href = INSTAGRAM_URL;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = `ig-tile relative aspect-square overflow-hidden${item.hideMobile ? ' hidden md:block' : ''}`;

  const img = document.createElement('img');
  img.src = item.src;
  img.alt = 'Kuhteeuh Imagery Instagram wedding highlight';
  img.loading = 'lazy';
  img.className = 'w-full h-full object-cover hover:scale-105 transition-transform duration-500';

  const meta = document.createElement('div');
  meta.className = 'ig-meta absolute inset-0 flex items-center justify-center text-[10px] uppercase tracking-[0.2em]';
  meta.textContent = item.badge;

  link.appendChild(img);
  link.appendChild(meta);
  return link;
}

export function initInstagramFeed(gridEl, recentBtn, topBtn) {
  if (!gridEl || !recentBtn || !topBtn) {
    return null;
  }

  let mode = 'recent';

  function render() {
    gridEl.replaceChildren();
    for (const item of FEEDS[mode]) {
      gridEl.appendChild(buildTile(item));
    }
    const activeClass = 'section-heading cursor-pointer underline underline-offset-4 font-semibold';
    const idleClass = 'section-heading cursor-pointer opacity-60 hover:opacity-100';
    recentBtn.className = mode === 'recent' ? activeClass : idleClass;
    topBtn.className = mode === 'top' ? activeClass : idleClass;
  }

  recentBtn.addEventListener('click', () => {
    mode = 'recent';
    render();
  });

  topBtn.addEventListener('click', () => {
    mode = 'top';
    render();
  });

  render();
  return { render };
}
