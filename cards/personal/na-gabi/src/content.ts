// Everything Gabi reads lives here. Edit freely.

export const NAME = 'Gabi'

export const CANDLES = 5

export const WISHES = [
  {
    title: 'Higher trails', text: 'Trips with no familiar landmarks, a map full of possibilities, and somewhere new to explore.',
    image: 'trails.jpg', alt: 'A hiker on a rocky mountain trail in warm morning light.',
    photographer: 'Royce Fonseca', source: 'https://unsplash.com/photos/teyfK-nwYhc',
  },
  {
    title: 'Slow mornings', text: 'A table in the sun, something delicious, and absolutely no plans until noon.',
    image: 'mornings.jpg', alt: 'A cup of coffee beside an open book on a soft blanket.',
    photographer: 'Sincerely Media', source: 'https://unsplash.com/photos/jh_rg3CklnA',
  },
  {
    title: 'Everyday magic', text: 'More chances to dress up, get a little carried away, and forget how sensible you’re supposed to be.',
    image: 'magic.jpg', alt: 'A fairytale castle rising above a lush green valley.',
    photographer: 'Isaac Maffeis', source: 'https://unsplash.com/photos/OjxG8_3DLlY',
  },
  {
    title: 'Full bloom', text: 'Good news worth a toast, little wins worth a cake, and plenty of reasons to celebrate.',
    image: 'peonies.jpg', alt: 'A bouquet of delicate pink peonies in full bloom.',
    photographer: 'Farrinni', source: 'https://unsplash.com/photos/KZdg5j_JVBQ',
  },
  {
    title: 'Good stories', text: 'An author you’ve never tried, a character who stays with you, and just one more chapter before bed.',
    image: 'stories.jpg', alt: 'Shelves filled with old, well-worn books.',
    photographer: 'Roman Kraft', source: 'https://unsplash.com/photos/X1exjxxBho4',
  },
] as const

export const SCRATCH_PRIZE = {
  title: 'For your brightest days',
  text: 'May the best moments of your life still be waiting somewhere ahead.',
}

export const STAR_WISHES = [
  'for sleep that leaves you feeling truly rested',
  'for people who hear what you mean, even when the words come out wrong',
  'for a kinder voice in your own head',
  'for being able to say no without carrying the guilt',
  'for a helping hand before you have to ask twice',
  'for peace with the things you don’t have answers to yet',
]

export const LETTER = [
  'Dear Gabi,',
  'Happy birthday. I hope this year meets you the way you meet the world — with curiosity, warmth, and a little bit of magic.',
  'May it bring you blooming peonies, wild mountain views, good books, great films, and the kind of laughter that makes every worry and heavy thought melt away.',
  'And plenty of little moments that make your eyes light up and bring out that smile of yours.',
  'I hope this made you smile. I’ll leave you to guess who was smiling while writing it.',
]

// The bookshelf: tap a spine to pull the book out and read its note
export const BOOKS = [
  { title: 'Plot Twists', color: '#a63c60', height: 236, note: 'May a change of plans lead you to something you wouldn’t have chosen, but wouldn’t give back.' },
  { title: 'Quiet Mornings', color: '#5f7a57', height: 212, note: 'May you find a little space to hear your own thoughts before the world asks for your attention.' },
  { title: 'Far Trails', color: '#34405a', height: 250, note: 'May your choices feel like your own, even when everyone else has an opinion.' },
  { title: 'Small Magic', color: '#b88f47', height: 200, note: 'May the answer to a stubborn problem arrive just when you’ve decided to put it down.' },
  { title: 'Happy Endings', color: '#d98aa1', height: 228, note: 'May something you’ve worked hard on reach the ending you hoped for.' },
  { title: 'Chapter Next', color: '#6b3d5a', height: 218, note: 'May you begin the next chapter at your own pace, without feeling you should already be further along.' },
]

// End credits, rolled at the very end
export const CREDITS = [
  ['Starring', NAME],
  ['Featuring', 'Peonies, every cat she has ever met, and a few mountains'],
  ['Reading list', 'Too long, and growing'],
  ['Filmed on location', 'Everywhere she goes'],
  ['Special effects', 'Her smile'],
  ['Directed by', 'Another wonderful year'],
] as const

// ---------- Treasure hunt ----------
// The letter is signed with a mystery. Each clue points to a hidden spot on the page;
// finding the last one reveals these initials.
export const INITIALS = 'T.H.'

export const HUNT = [
  { spot: 'book', clue: 'Start where the stories are kept: the bookshelf. The book with the happy ending is hiding something.' },
  { spot: 'summit', clue: 'Between its pages: “Meet me at the top of the mountain, where the flag flies.”' },
  { spot: 'cat', clue: 'From the summit you can see the cat. She has been keeping a secret. Pet her.' },
  { spot: 'star', clue: 'The cat keeps looking up at the night sky. One star there shines a little differently.' },
  { spot: 'peony', clue: 'Last one. Go back to the peonies at the very beginning. The biggest flower has the answer.' },
] as const

export type Spot = (typeof HUNT)[number]['spot']
