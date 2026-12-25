export interface ChristmasCard {
  year: number;
  title: string;
  description?: string;
  image?: string;
  thumbnail?: string;
  imageAlt?: string;
  aiGenerated?: boolean;
  publicationDate?: string;
  status: 'draft' | 'published';
  placeholder?: { theme: 'cranberry' | 'gold' | 'evergreen'; greeting: string; caption: string };
}

export interface ChristmasConfig {
  featuredYear: number;
  establishedYear: number;
  revealDate: string;
  cards: ChristmasCard[];
}

export const christmasConfig: ChristmasConfig = {
  featuredYear: 2026,
  establishedYear: 2026,
  revealDate: '2026-12-25T12:00:00+02:00',
  cards: [
    {
      year: 2026, title: 'The 2026 Christmas Card', status: 'published',
      image: 'cards/2026.png',
      imageAlt: 'A Christmas tree decorated with photos of a woman skiing and holding a dog, framed by lights and colorful Christmas 2026 lettering.',
      aiGenerated: true,
    },
    {
      year: 2025, title: 'Christmas 2025', status: 'published',
      image: 'cards/2025.webp', thumbnail: 'cards/2025-thumb.webp',
      imageAlt: 'A woman in a Santa hat and a baby with illustrated reindeer antlers, framed by decorated trees.',
      placeholder: { theme: 'cranberry', greeting: 'Mery Christmas!', caption: 'The 2025 Edition' },
    },
    {
      year: 2024, title: 'Christmas 2024', status: 'published',
      image: 'cards/2024.webp', thumbnail: 'cards/2024-thumb.webp',
      imageAlt: 'A woman in a red coat on stone steps, with a hand-drawn Christmas tree, gold star, and red XMAS lettering.',
      placeholder: { theme: 'gold', greeting: 'Very Mery.', caption: 'Christmas 2024' },
    },
    {
      year: 2023, title: 'Christmas 2023', status: 'published',
      image: 'cards/2023.webp', thumbnail: 'cards/2023-thumb.webp',
      imageAlt: 'A woman holding a bouquet, framed by ornaments, gifts, and a gold Christmas 2023 banner.',
      placeholder: { theme: 'evergreen', greeting: 'Have a Mery little Christmas.', caption: 'The 2023 Edition' },
    },
  ],
};
