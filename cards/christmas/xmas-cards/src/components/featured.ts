import type { ChristmasCard, ChristmasConfig } from '../config/christmas';
import { countdown, deliveryTime, envelopeState, featuredCard, isPublished } from '../services/christmas';
import type { OpenLightbox } from './lightbox';
import { asset, flourish, illustration, star } from './ui';

export function featuredSection(year: number) {
  return `
    <section class="featured" aria-labelledby="featured-title">
      <div class="featured-frame" aria-hidden="true"></div>
      <div class="shell featured-layout">
        <header class="featured-header">
          <p class="eyebrow">Special Delivery · December ${year}</p>
          <h2 class="display" id="featured-title">Do not open<br><em>until Christmas.</em></h2>
          <p class="featured-note">The next masterpiece is on its way.</p>
          ${flourish}
        </header>
        <div class="featured-post">
          <div class="envelope-stage">
            <button type="button" class="envelope" aria-label="Open the ${year} Christmas card" disabled>
              <span class="envelope-back" aria-hidden="true"></span>
              <span class="envelope-insert" aria-hidden="true"></span>
              <svg class="envelope-folds" aria-hidden="true" viewBox="0 0 640 382" preserveAspectRatio="none">
                <path d="M1 1L322 207 639 1V381H1Z" fill="#e8d9bc"/>
                <path d="M1 380 282 165h76l281 215" fill="#eedfc4" stroke="#c8b18f" stroke-width="1.4"/>
                <rect x="10" y="10" width="620" height="362" rx="3" fill="none" stroke="#9e735b" stroke-width="1.5" stroke-dasharray="2 5"/>
              </svg>
              <svg class="envelope-flap" aria-hidden="true" viewBox="0 0 640 234" preserveAspectRatio="none">
                <defs><linearGradient id="flap-paper" x2="0" y2="1"><stop stop-color="#eadcc0"/><stop offset="1" stop-color="#d6c3a0"/></linearGradient></defs>
                <path d="M1 1H639L355 211Q319 241 282 211Z" fill="url(#flap-paper)" stroke="#c6ab83" stroke-width="1.3"/>
                <path d="M20 9 287 203Q320 229 349 203L620 9" fill="none" stroke="#ab866a" stroke-dasharray="2 4.5"/>
              </svg>
              <span class="envelope-grain" aria-hidden="true"></span>
              ${illustration('north-pole-stamp', 'envelope-stamp')}
              ${illustration('postal-mark', 'envelope-postmark')}
              ${illustration('wax-seal', 'envelope-seal')}
              <span class="envelope-address" aria-hidden="true"><span>For my favourite people.</span><small>Christmas ${year}</small></span>
            </button>
          </div>
          <div class="delivery">
            <div class="delivery-clock" role="timer" aria-label="Time until Christmas card delivery">
              <p class="eyebrow">Expected Delivery In</p>
              <div class="counter">${['days', 'hours', 'minutes', 'seconds'].map(unit => `
                <div><span class="counter-value" data-unit="${unit}">00</span><span class="counter-label">${unit}</span></div>`).join('')}
              </div>
            </div>
            <p class="delivery-message" role="status">Santa’s keeping this one a secret.</p>
          </div>
        </div>
      </div>
      <span class="featured-star featured-star--left" aria-hidden="true">${star}</span>
      <span class="featured-star featured-star--right" aria-hidden="true">${star}</span>
    </section>`;
}

export function mountFeatured(config: ChristmasConfig, open: OpenLightbox, viewerCards: () => ChristmasCard[]) {
  const envelope = document.querySelector<HTMLButtonElement>('.envelope')!;
  const insert = envelope.querySelector('.envelope-insert')!;
  const clock = document.querySelector<HTMLElement>('.delivery-clock')!;
  const message = document.querySelector<HTMLElement>('.delivery-message')!;
  const note = document.querySelector('.featured-note')!;
  const values = [...clock.querySelectorAll<HTMLElement>('[data-unit]')];
  const target = deliveryTime(config);
  const card = featuredCard(config);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let interval: number | undefined;
  let available = false;
  let opening = false;
  let opened = false;

  function renderExpired() {
    clock.hidden = true;
    const ready = envelopeState(config, Date.now(), available) === 'ready';
    envelope.disabled = !ready;
    message.textContent = ready ? 'Christmas post has arrived. Open your card!' : 'Christmas is here. The card is still on its way.';
    if (ready) note.textContent = 'The next masterpiece has arrived.';
  }

  function checkDelivery() {
    const now = Date.now();
    if (envelopeState(config, now) === 'countdown') {
      const remaining = countdown(target, now);
      for (const value of values) {
        const unit = value.dataset.unit as keyof typeof remaining;
        const text = String(remaining[unit]).padStart(2, '0');
        if (value.textContent !== text) value.textContent = text;
      }
      return;
    }

    window.clearInterval(interval);
    renderExpired();
    if (!card?.image || !isPublished(card, now)) return;
    const image = new Image();
    image.alt = '';
    image.src = asset(card.image);
    void image.decode().then(() => {
      available = true;
      image.classList.toggle('is-sideways', image.naturalHeight > image.naturalWidth);
      insert.append(image);
      renderExpired();
    }).catch(() => renderExpired());
  }

  if (envelopeState(config, Date.now()) === 'countdown') interval = window.setInterval(checkDelivery, 1000);
  checkDelivery();

  envelope.addEventListener('click', () => {
    if (!card || envelope.disabled || opening) return;
    envelope.classList.add('is-open');
    const showCard = () => {
      opened = true;
      opening = false;
      const source = insert.querySelector('.is-sideways')?.getBoundingClientRect();
      open(viewerCards(), card, envelope, source);
    };
    if (opened || motion.matches) {
      showCard();
      return;
    }
    opening = true;
    window.setTimeout(showCard, 960);
  });

  return () => available ? card : undefined;
}
