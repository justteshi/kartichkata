// Everything Gabi reads lives here. Edit freely.

export const NAME = 'Gabi'

export const CANDLES = 5

export const SCRATCH_PRIZE = {
  title: 'Looking back',
  text: 'May you remember this year with a smile — for the people you spent it with, the places you discovered, and the moments you wish you could live all over again.',
}

export const STAR_WISHES = [
  'for conversations you wish would last a little longer',
  'for someone who asks what you think and really wants to hear the answer',
  'for time to do things simply because you enjoy them',
  'for a place you want to return to before you have even left',
  'for the tenderness you give to find its way back to your door',
  'for unplanned days you will be telling stories about for years',
]

// The bookshelf: tap a spine to pull the book out and read its note
export const BOOKS = [
  { title: 'Plot Twists', color: '#a63c60', height: 236, note: 'May the page you never meant to turn lead to a passage you will one day know by heart.' },
  { title: 'A Place to Belong', color: '#5f7a57', height: 212, note: 'May you find people with whom your heart can rest, and never have to wonder whether there is room for you.' },
  { title: 'Your Own Path', color: '#34405a', height: 250, note: 'May your path lead you to places you want to linger, and to dreams that no longer feel so far away.' },
  { title: 'Small Magic', color: '#b88f47', height: 200, note: 'May joy find you while you are looking for something else — in someone’s smile, in good news, in a day you hadn’t expected much from.' },
  { title: 'Dreams Come True', color: '#d98aa1', height: 228, note: 'May this year bring you a moment when you smile and think, “This is why I kept believing.”' },
  { title: 'Chapter Next', color: '#6b3d5a', height: 218, note: 'May the next chapter bring encounters that turn into long conversations, and days that later begin with “Remember when?”' },
]

// End credits, rolled at the very end
export const CREDITS = [
  ['Starring', NAME],
  ['Featuring', 'Every cat she has ever met'],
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
  { spot: 'book', clue: 'Start where the stories are kept: the bookshelf. The book called “Dreams Come True” is hiding something.' },
  { spot: 'summit', clue: 'Between its pages: “Meet me at the top of the mountain, where the flag flies.”' },
  { spot: 'cat', clue: 'From the summit you can see the cat. She has been keeping a secret. Pet her.' },
  { spot: 'star', clue: 'The cat keeps looking up at the night sky. One star there shines a little differently.' },
  { spot: 'peony', clue: 'Last one. Go back to the peonies at the very beginning. The biggest flower has the answer.' },
] as const

export type Spot = (typeof HUNT)[number]['spot']
