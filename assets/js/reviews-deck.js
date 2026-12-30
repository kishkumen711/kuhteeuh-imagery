/**
 * Obsesd-Inspired 3D Stacked Review Card Deck
 * Safe DOM creation (zero innerHTML) with tap/click card peeling.
 */

const FALLBACK_REVIEWS = [
  {
    quote: 'every frame feels like a still from a film we never want to end. katja saw golden light in our ceremony that nobody else noticed.',
    couple: 'lacy & laythan · sequoia mansion',
    matte: '#d4b3b8'
  },
  {
    quote: 'effortless, calm, and deeply artistic. our sneak peek arrived in 48 hours and brought both of our families to tears.',
    couple: 'claire & julian · napa valley',
    matte: '#a898ac'
  },
  {
    quote: 'our wedding planner called her gallery the most editorial set of images she had seen all season. pure timelessness.',
    couple: 'elena & marcus · rutherford',
    matte: '#e6dadd'
  }
];

async function loadReviews() {
  try {
    if (typeof fetch === 'function') {
      const res = await fetch('data/reviews.json');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          return data;
        }
      }
    }
  } catch {
    // Fallback when opened locally without HTTP server
  }
  return FALLBACK_REVIEWS;
}

function buildReviewCard(review, idx, total, rel) {
  const card = document.createElement('div');
  card.className = 'review-card cursor-pointer rounded-md p-4 md:p-7 shadow-lg';
  card.dataset.card = String(idx);
  card.style.background = review.matte;
  card.style.zIndex = String(total - rel);
  card.style.transform = `translate3d(0, ${rel * 22}px, ${-rel * 36}px) scale(${1 - rel * 0.04})`;

  const inner = document.createElement('div');
  inner.className = 'review-card__inner w-full h-full rounded-sm p-5 md:p-8 flex flex-col justify-between text-left';

  const quote = document.createElement('p');
  quote.className = 'section-body font-editorial lowercase text-lg md:text-2xl leading-snug tracking-tight';
  quote.textContent = review.quote;

  const footer = document.createElement('div');
  footer.className = 'review-card__footer flex items-center justify-between pt-4 border-t';

  const couple = document.createElement('span');
  couple.className = 'review-card__couple font-clean uppercase text-[10px] tracking-[0.22em]';
  couple.textContent = review.couple;

  const counter = document.createElement('span');
  counter.className = 'review-card__index font-mono text-[10px]';
  counter.textContent = `0${idx + 1} / 0${total}`;

  footer.appendChild(couple);
  footer.appendChild(counter);
  inner.appendChild(quote);
  inner.appendChild(footer);
  card.appendChild(inner);
  return card;
}

export async function initReviewsDeck(deckEl) {
  if (!deckEl) {
    return null;
  }
  const reviews = await loadReviews();
  let activeIdx = 0;

  function render() {
    deckEl.replaceChildren();
    reviews.forEach((review, idx) => {
      const rel = (idx - activeIdx + reviews.length) % reviews.length;
      deckEl.appendChild(buildReviewCard(review, idx, reviews.length, rel));
    });
  }

  deckEl.addEventListener('click', () => {
    const topCard = deckEl.querySelector(`[data-card="${activeIdx}"]`);
    if (topCard) {
      topCard.style.transform = 'translate3d(0, -135px, 40px) rotate(-4deg) scale(1.03)';
      topCard.style.opacity = '0';
    }
    setTimeout(() => {
      activeIdx = (activeIdx + 1) % reviews.length;
      render();
    }, 340);
  });

  render();
  return { render };
}
