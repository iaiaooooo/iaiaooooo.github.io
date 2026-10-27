// The only door to content. Phase 0: a hand-written copy of the mockup's projects; from phase 1 it reads the JSON built from content/.
export type Tech = 'handmade' | 'digital';
export type ImageRef = { file: string; w: number; h: number; caption?: string };
export type Project = {
  slug: string;
  title: string;
  kind: string;
  tech: Tech[];
  palette: string;
  year?: string;
  context?: string;
  role?: string;
  lede?: string;
  text: string[];
  cover: ImageRef;
  finished: ImageRef[];
};

const im = (file: string, w: number, h: number): ImageRef => ({ file, w, h });

export const site = {
  name: 'Ilaria Bocca',
  title: 'Ilaria Bocca — Illustrator & graphic designer',
  description: 'I start with scissors, markers and paper, and finish on screen.',
  url: 'https://iaiaooooo.github.io',
  image: '/img/caffeplatti_caffeplatti8.jpg',
};

export const projects: Project[] = [
  {
    slug: 'caffe-platti',
    title: 'Caffè Platti',
    kind: 'Rebranding & packaging',
    tech: ['handmade', 'digital'],
    palette: 'platti',
    year: '2022',
    context: 'Thesis, IED Torino',
    role: 'identity, packaging, illustration',
    lede: 'A new identity for a historic café in Turin, and four seasonal packagings that turn food into board-game pieces.',
    text: [
      'Caffè Platti is a historic café in Turin. Starting from their request for a rebranding for my thesis project, I developed a new visual identity and created four seasonal packaging designs that transform food into pieces for board games: sandwiches for Terni Lapilli, pastries for Alquerque, crackers for Tria and chocolates for Chess.',
      'I also designed illustrated coasters and a concept for the shop windows, drawing inspiration from the elegance of the café and playing with the contrast between tradition and simple geometries.',
    ],
    cover: im('caffeplatti_caffeplatti8.jpg', 1000, 847),
    finished: [
      im('caffeplatti_caffeplatti1.jpg', 1000, 847),
      im('caffeplatti_caffeplatti6.jpg', 1000, 847),
      im('caffeplatti_caffeplatti7.jpg', 1000, 847),
    ],
  },
  {
    slug: 'texture',
    title: 'Texture',
    kind: 'Collage',
    tech: ['handmade'],
    palette: 'kraft',
    text: [
      'This project stems from an experiment with textures. Starting with a sheet cut into a simple shape like a triangle, I created three different illustrations, each with its own texture. Using collage, I wanted to explore how each texture can transform and interact with the shape, adding depth and character to each of them.',
    ],
    cover: im('texture.jpg', 998, 1000),
    finished: [
      im('texture_texturepizza.jpg', 1000, 1000),
      im('texture_texturegelato.jpg', 1000, 1000),
      im('texture_texturecostume.jpg', 1000, 1000),
    ],
  },
  {
    slug: 'menu',
    title: 'Menù',
    kind: 'Pattern collection',
    tech: ['digital'],
    palette: 'limoni',
    text: [
      'Menù is a collection of patterns inspired by the courses of a meal. Each pattern evokes an ingredient or dish, such as spaghetti, asparagus, lemons or clams. I wanted to explore how the details of a table setting can become graphic elements that tell a visual and sensory story through shapes and colours.',
    ],
    cover: im('limonigialli.jpg', 1000, 750),
    finished: [
      im('pattern_giallilimoni.jpg', 1000, 499),
      im('pattern_bluvongole.jpg', 1000, 501),
      im('pattern_rossivongole.jpg', 1000, 501),
    ],
  },
  {
    slug: 'lettering',
    title: 'Illustrated lettering',
    kind: 'Paper collage',
    tech: ['handmade'],
    palette: 'lettering',
    text: ['Letters cut from coloured paper and assembled by hand, built from a few simple geometric pieces.'],
    cover: im('lettering20.5x.jpg', 1000, 750),
    finished: [im('lettering_letteringcd.jpg', 1000, 1000), im('lettering_letteringpc.jpg', 1000, 1000)],
  },
  {
    slug: 'strawberries',
    title: 'The Ladies of Strawberries',
    kind: 'Editorial illustration',
    tech: ['digital'],
    palette: 'fragola',
    text: [
      'Two illustrations for an article about the women, often migrants, who harvest strawberries in southern Spain under exploitation and injustice. With bold lines and contrasting colours I wanted to convey the weight of a labour that unfolds in silence, far from our daily lives, yet always present on our tables.',
    ],
    cover: im('lesignoredellefragole1cover.jpg', 1000, 1000),
    finished: [im('strawberries_lesignoredellefragole_0.5x.jpg', 1000, 750)],
  },
  {
    slug: 'chessboard',
    title: 'Chessboard',
    kind: 'Object & window display',
    tech: ['handmade'],
    palette: 'vetrina',
    text: [
      'A project inspired by libraries: a mysterious object to hide among the books. The chessboard closes like a bound volume, with a spine that mimics a classic cover, and the pieces inside are arranged like books on a shelf.',
      'The window displays continue the game of hide-and-seek: the shadow of a chess piece projected on a white panel, and oversized pieces hidden behind one another.',
    ],
    cover: im('chessboard_chess.jpg', 750, 1000),
    finished: [
      im('chessboard_3.jpg', 750, 1000),
      im('chessboard_8.jpg', 750, 1000),
      im('chessboard_7.jpg', 1000, 750),
      im('chessboard_4.jpg', 750, 1000),
      im('chessboard_ILL3_ILL-SPAZIO_Bocca_Ilaria_1.jpg', 985, 1000),
    ],
  },
  {
    slug: 'umbrella',
    title: 'Umbrella',
    kind: 'Frame-by-frame animation',
    tech: ['handmade', 'digital'],
    palette: 'notte',
    text: ['A frame-by-frame animation drawn with crayons: a square becomes an octagon, the octagon becomes an umbrella.'],
    cover: im('animation.jpg', 1000, 711),
    finished: [
      im('ombrellino_ombrellino1.jpg', 1000, 1000),
      im('ombrellino_ombrellino2.jpg', 1000, 1000),
      im('ombrellino_ombrellino3.jpg', 1000, 1000),
    ],
  },
  {
    slug: 'teresa-batista',
    title: 'Teresa Batista',
    kind: 'Book cover',
    tech: ['digital'],
    palette: 'notte',
    text: [
      'For the cover of Teresa Batista Tired of War I represented the protagonist’s strength and suffering through a broken vase. The crack outlines Teresa’s profile: a body scarred and a soul fragile, yet resilient, after years of struggle.',
    ],
    cover: im('teresabatista_teresavaso2_0.5x.jpg', 1000, 750),
    finished: [im('teresabatista_teresavaso.jpg', 892, 1000), im('teresabatista_teresavaso3_0.5x.jpg', 1000, 750)],
  },
  {
    slug: 'cezanne',
    title: 'Cézanne',
    kind: 'Still-life study',
    tech: ['handmade'],
    palette: 'arancio',
    text: ['A still life after Cézanne, worked with markers.'],
    cover: im('cezanne.jpg', 1000, 857),
    finished: [],
  },
];

export const bySlug: Record<string, Project> = Object.fromEntries(projects.map((p) => [p.slug, p]));
