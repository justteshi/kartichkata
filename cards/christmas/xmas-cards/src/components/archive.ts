import type { ChristmasCard } from '../config/christmas';
import { artwork } from './artwork';
import type { OpenLightbox } from './lightbox';
import { icons, star } from './ui';

export const archiveSection = `
  <section class="archive paper" id="archive" aria-labelledby="archive-title">
    <div class="shell">
      <header class="archive-header">
        <span class="archive-sparkle archive-sparkle--left" aria-hidden="true">${star}${star}</span>
        <span class="archive-sparkle archive-sparkle--right" aria-hidden="true">${star}${star}</span>
        <p class="eyebrow">The Christmas Collection</p>
        <h2 class="display" id="archive-title">Ghosts of<br><em>Christmas past.</em></h2>
        <p>A little collection of festive memories.<br>Because one Mery Christmas was never enough.</p>
      </header>
      <ul class="archive-grid"></ul>
      <p class="archive-empty" hidden>The collection is waiting for its first postcard.</p>
    </div>
  </section>`;

export function mountArchive(cards: ChristmasCard[], open: OpenLightbox, viewerCards: () => ChristmasCard[]) {
  const grid = document.querySelector('.archive-grid')!;
  grid.replaceChildren();
  document.querySelector<HTMLElement>('.archive-empty')!.hidden = cards.length > 0;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const observer = !motion.matches && 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('has-arrived');
      observer?.unobserve(target);
    }
  }, { threshold: 0.14 }) : null;

  cards.forEach((card, index) => {
    const item = document.createElement('li');
    item.className = 'archive-item';
    item.style.setProperty('--tilt', `${[-4, 2, -2, 3, -1.5, 1][index % 6]}deg`);
    item.style.setProperty('--arrival-delay', `${index % 3 * 80}ms`);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'archive-card';
    button.setAttribute('aria-label', `View ${card.title} postcard`);
    button.innerHTML = `<span class="archive-card-caption"><span>${card.year}</span>${icons.arrow}</span>`;
    button.prepend(artwork(card, true));
    button.addEventListener('click', () => open(viewerCards(), card, button));
    item.append(button);
    grid.append(item);
    observer?.observe(item);
  });
}
