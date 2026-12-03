import { NAME, WISHES, BOOKS, LETTER, HUNT, CREDITS, SCRATCH_PRIZE, STAR_WISHES } from '../content'

export const en = {
  NAME, WISHES, BOOKS, LETTER, HUNT, CREDITS, SCRATCH_PRIZE,
  STAR_WISHES: STAR_WISHES.map(text => `A wish ${text}.`),
  ui: {
    pageTitle: 'For Gabi', description: 'A little something for Gabi.',
    dedication: 'For',
    language: 'Language', envelopeFor: 'A small something for', birthday: 'Happy birthday,',
    envelopeBirthday: 'happy birthday', breakSeal: 'Break the seal', openHint: 'Tap the seal to open',
    first: 'First things first', cakeBefore: 'Make a ', cakeEm: 'wish', cake: 'Birthday cake',
    candle: 'Blow out candle {n}', candleHint: 'Tap each candle to blow it out', remaining: '{n} to go', wishMade: 'Wish made.',
    today: 'Today is about you', scroll: 'Scroll down', flowerEyebrow: 'Your favourite flower',
    flowerBefore: 'Peonies, ', flowerEm: 'for you', flowerText: 'Your favourite flowers seemed like the right place to start.',
    flowerHint: 'tap a flower', peony: 'Peony', largestPeony: 'Largest peony', bloomingPeony: 'A blooming peony',
    reader: 'For the reader', booksBefore: 'Your year, ', booksEm: 'in volumes', booksHint: 'Pull a book from the shelf.',
    hiker: 'For the hiker', hikeBefore: 'All the way to the ', hikeEm: 'top', trail: 'A trail climbing to a mountain summit',
    flag: 'The flag at the summit', climbing: 'On the way up…', summit: 'Take a moment. You earned this view.',
    wishesEyebrow: '{n} wishes, on repeat', wishesBefore: 'A little more ', wishesEm: 'of this',
    wishesText: 'For the year ahead, and all the ones after. Swipe in either direction—there’s always another wish.',
    wishesLabel: 'Birthday wishes', wishLabel: '{title} birthday wish', slide: 'slide', carousel: 'carousel',
    previous: 'Previous wish', next: 'Next wish', choose: 'Choose a wish', showWish: 'Show {title}',
    scratchEyebrow: 'A wish just for you', scratchBefore: 'Scratch to ', scratchEm: 'reveal', scratchHere: 'scratch here',
    scratchLabel: 'Scratch card. Press Enter or Space to reveal the wish.', scratchDone: 'Scratch-card wish revealed',
    catEyebrow: 'Someone wants to say hi', catBefore: 'Pet the ', catEm: 'cat', petCat: 'Pet the cat',
    petCount: '{n} pet', petsCount: '{n} pets', catLikes: 'She likes you, {name}.', catWhisperer: 'Certified cat whisperer.',
    purrs: 'purr|mrrp|prrr|meow', oldStar: 'An old, bright star', skyEyebrow: 'After dark',
    skyBefore: 'Make the sky ', skyEm: 'yours', skyText: 'Tap anywhere to hang a star. Each one carries a wish.',
    oneMore: 'One more thing', findAuthor: 'Find out who wrote it', firstClue: 'Your first clue is waiting at the bottom of the screen.',
    credits: 'Roll the credits', replay: 'Watch it again', clue: 'Clue {n} of {total}', hide: 'Hide', hideClue: 'Hide the clue',
    sealHint: 'Look for the wax seal', showClue: 'Show clue {n}', trailEnd: 'The trail ends here',
    author: 'The letter was written, with care, by', back: 'Back to the card',
  },
}

type Localized<T> = T extends string ? string : T extends readonly (infer U)[] ? readonly Localized<U>[] : T extends object ? { [K in keyof T]: Localized<T[K]> } : T
export type Translation = Localized<typeof en>
