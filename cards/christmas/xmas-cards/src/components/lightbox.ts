import type { ChristmasCard } from '../config/christmas';
import { artwork } from './artwork';
import { icons, star } from './ui';

export function createLightbox() {
  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-labelledby', 'viewer-title');
  dialog.innerHTML = `
    <button class="lightbox-control viewer-close" type="button" aria-label="Close postcard" autofocus>${icons.close}</button>
    <div class="viewer-layout">
      <button class="lightbox-control viewer-prev" type="button" aria-label="Previous postcard">${icons.left}</button>
      <figure class="viewer-postcard">
        <div class="viewer-art"></div>
        <figcaption class="viewer-caption" aria-live="polite">
          ${star}
          <h2 id="viewer-title"></h2>
          <p></p>
        </figcaption>
      </figure>
      <button class="lightbox-control viewer-next" type="button" aria-label="Next postcard">${icons.right}</button>
    </div>`;
  document.body.append(dialog);

  const previous = dialog.querySelector<HTMLButtonElement>('.viewer-prev')!;
  const next = dialog.querySelector<HTMLButtonElement>('.viewer-next')!;
  const close = dialog.querySelector<HTMLButtonElement>('.viewer-close')!;
  const stage = dialog.querySelector('.viewer-art')!;
  const title = dialog.querySelector('#viewer-title')!;
  const description = dialog.querySelector<HTMLParagraphElement>('.viewer-caption p')!;
  const figure = dialog.querySelector<HTMLElement>('.viewer-postcard')!;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let cards: ChristmasCard[] = [];
  let index = 0;
  let trigger: HTMLElement | null = null;
  let closing = false;
  let touchStart: { x: number; y: number } | undefined;

  function render() {
    const card = cards[index];
    title.textContent = String(card.year);
    description.textContent = card.description ?? '';
    description.hidden = !card.description;
    stage.replaceChildren(artwork(card));
    previous.hidden = next.hidden = cards.length < 2;
  }

  function move(direction: number) {
    if (cards.length < 2 || closing) return;
    index = (index + direction + cards.length) % cards.length;
    render();
  }

  function dismiss() {
    if (closing) return;
    closing = true;
    dialog.classList.add('is-closing');
    window.setTimeout(() => dialog.close(), reducedMotion.matches ? 0 : 180);
  }

  close.addEventListener('click', dismiss);
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('viewer-open');
    dialog.classList.remove('is-closing');
    stage.replaceChildren();
    closing = false;
    touchStart = undefined;
    trigger?.focus({ preventScroll: true });
    trigger = null;
  });
  dialog.addEventListener('click', event => {
    if (event.target instanceof Element && !event.target.closest('button, .viewer-caption, .postcard-print, img:not(.is-loading), .artwork-loading')) {
      dismiss();
    }
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  figure.addEventListener('touchstart', event => {
    const touch = event.touches[0];
    touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : undefined;
  }, { passive: true });
  figure.addEventListener('touchend', event => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - touchStart.x;
    const y = touch.clientY - touchStart.y;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.4) move(x < 0 ? 1 : -1);
    touchStart = undefined;
  }, { passive: true });

  figure.addEventListener('touchcancel', () => { touchStart = undefined; }, { passive: true });

  return function open(collection: ChristmasCard[], card: ChristmasCard, control: HTMLElement) {
    const position = collection.indexOf(card);
    if (dialog.open || position < 0) return;
    cards = collection;
    index = position;
    trigger = control;
    render();
    document.documentElement.classList.add('viewer-open');
    dialog.showModal();
  };
}

export type OpenLightbox = ReturnType<typeof createLightbox>;
