import type { ChristmasCard, ChristmasConfig } from '../config/christmas.ts';

export function featuredCard(config: ChristmasConfig) {
  return config.cards.find(({ year }) => year === config.featuredYear);
}

export function isPublished(card: ChristmasCard, now: number) {
  return card.status === 'published' && (!card.publicationDate || Date.parse(card.publicationDate) <= now);
}

export function archiveCards(config: ChristmasConfig, now: number) {
  return config.cards
    .filter(card => card.year !== config.featuredYear && isPublished(card, now))
    .sort((a, b) => b.year - a.year);
}

export function deliveryTime(config: ChristmasConfig) {
  const featuredDate = featuredCard(config)?.publicationDate;
  return Math.max(Date.parse(config.revealDate), featuredDate ? Date.parse(featuredDate) : -Infinity);
}

export function envelopeState(config: ChristmasConfig, now: number, imageAvailable = false) {
  if (now < deliveryTime(config)) return 'countdown';
  const card = featuredCard(config);
  if (card?.image && isPublished(card, now) && imageAvailable) return 'ready';
  return 'waiting';
}

export function countdown(target: number, now: number) {
  const seconds = Number.isFinite(target) ? Math.max(0, Math.ceil((target - now) / 1000)) : 0;
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
}

export function artworkSources(card: ChristmasCard, preview: boolean) {
  return [...new Set([preview ? card.thumbnail : undefined, card.image])]
    .filter((source): source is string => Boolean(source?.trim()));
}
