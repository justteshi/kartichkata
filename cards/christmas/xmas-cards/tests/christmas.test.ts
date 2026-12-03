import assert from 'node:assert/strict';
import test from 'node:test';
import type { ChristmasCard, ChristmasConfig } from '../src/config/christmas.ts';
import { archiveCards, artworkSources, countdown, deliveryTime, envelopeState, featuredCard, isPublished } from '../src/services/christmas.ts';

const delivery = '2026-12-25T00:00:00+02:00';
const target = Date.parse(delivery);
const draft: ChristmasCard = { year: 2026, title: 'Special delivery', status: 'draft' };
const published: ChristmasCard = { ...draft, status: 'published', image: '/cards/2026.webp' };
const older: ChristmasCard = { year: 2023, title: 'Old postcard', status: 'published' };
const recent: ChristmasCard = { year: 2025, title: 'Newer postcard', status: 'published' };
const config: ChristmasConfig = { featuredYear: 2026, establishedYear: 2026, revealDate: delivery, cards: [older, draft, recent] };

test('countdown calculates every unit and rounds up the partial last second', () => {
  assert.deepEqual(countdown(target, target - 90_061_000), { days: 1, hours: 1, minutes: 1, seconds: 1 });
  assert.equal(countdown(target, target - 1).seconds, 1);
});

test('expired or invalid countdown never reports negative or nonfinite values', () => {
  for (const [deadline, now] of [[target, target], [target, target + 3000], [NaN, target]]) {
    assert.deepEqual(countdown(deadline, now), { days: 0, hours: 0, minutes: 0, seconds: 0 });
  }
});

test('the archive selects released cards and sorts without changing configuration order', () => {
  const hidden = { ...older, year: 2024, status: 'draft' } as const;
  const future = { ...recent, year: 2027, publicationDate: '2027-12-25T00:00:00+02:00' };
  const mixed = { ...config, cards: [older, published, hidden, recent, future] };
  assert.equal(featuredCard(mixed), published);
  assert.equal(featuredCard({ ...mixed, featuredYear: 2000 }), undefined);
  assert.deepEqual(archiveCards(mixed, target), [recent, older]);
  assert.deepEqual(mixed.cards, [older, published, hidden, recent, future]);
});

test('publication respects status and timestamp boundaries', () => {
  assert.equal(isPublished(draft, target), false);
  assert.equal(isPublished(published, target - 1), true);
  assert.equal(isPublished({ ...published, publicationDate: delivery }, target - 1), false);
  assert.equal(isPublished({ ...published, publicationDate: delivery }, target), true);
  assert.equal(isPublished({ ...published, publicationDate: 'invalid' }, target), false);
});

test('envelope waits for both reveal and card publication', () => {
  const deferred = { ...published, publicationDate: '2026-12-26T00:00:00+02:00' };
  const deferredConfig = { ...config, cards: [deferred] };
  assert.equal(deliveryTime(deferredConfig), target + 86_400_000);
  assert.equal(envelopeState(deferredConfig, target, true), 'countdown');
  assert.equal(envelopeState(deferredConfig, target + 86_400_000, true), 'ready');
});

test('expired envelope stays sealed while draft, image is missing, or asset is unavailable', () => {
  assert.equal(envelopeState(config, target - 1), 'countdown');
  assert.equal(envelopeState(config, target, true), 'waiting');
  const released = { ...config, cards: [published] };
  assert.equal(envelopeState(released, target), 'waiting');
  assert.equal(envelopeState(released, target, true), 'ready');
  assert.equal(envelopeState({ ...config, cards: [{ ...published, image: undefined }] }, target, true), 'waiting');
});

test('card artwork attempts thumbnail then original, with no sources for an illustrated fallback', () => {
  const card = { ...published, thumbnail: '/cards/2026-small.avif' };
  assert.deepEqual(artworkSources(card, true), [card.thumbnail, card.image]);
  assert.deepEqual(artworkSources(card, false), [card.image]);
  assert.deepEqual(artworkSources({ ...card, thumbnail: card.image }, true), [card.image]);
  assert.deepEqual(artworkSources({ ...draft, image: ' ' }, true), []);
});
