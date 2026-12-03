import type { ChristmasCard } from '../config/christmas';
import { artworkSources } from '../services/christmas';
import { asset, icons, star } from './ui';

function placeholder(card: ChristmasCard) {
  const design = card.placeholder ?? {
    theme: 'evergreen', greeting: card.title, caption: `Christmas ${card.year}`,
  };
  const print = document.createElement('span');
  print.className = `postcard-print postcard-print--${design.theme}`;
  print.innerHTML = `
    <span class="print-border" aria-hidden="true"></span>
    <span class="print-corners" aria-hidden="true"></span>
    <span class="print-emblem">${design.theme === 'evergreen' ? icons.snow : star}</span>
    <span class="print-greeting"></span>
    <span class="print-caption"></span>`;
  print.querySelector('.print-greeting')!.textContent = design.greeting;
  print.querySelector('.print-caption')!.textContent = design.caption;
  return print;
}

export function artwork(card: ChristmasCard, preview = false) {
  const frame = document.createElement('span');
  frame.className = 'artwork';
  const fallback = placeholder(card);
  frame.append(fallback);

  const sources = artworkSources(card, preview);
  if (!sources.length) return frame;

  const image = new Image();
  image.loading = preview ? 'lazy' : 'eager';
  image.decoding = 'async';
  image.alt = card.imageAlt ?? card.title;
  image.className = 'is-loading';
  const loading = document.createElement('span');
  loading.className = 'artwork-loading';
  loading.textContent = 'Loading postcard…';
  loading.setAttribute('role', 'status');
  if (!preview) {
    fallback.hidden = true;
    frame.append(loading);
  }
  frame.append(image);

  image.addEventListener('load', () => {
    fallback.remove();
    loading.remove();
    image.classList.remove('is-loading');
  }, { once: true });
  image.addEventListener('error', () => {
    const next = sources.shift();
    if (next) {
      image.src = asset(next);
      return;
    }
    image.remove();
    loading.remove();
    fallback.hidden = false;
  });
  image.src = asset(sources.shift()!);
  return frame;
}
