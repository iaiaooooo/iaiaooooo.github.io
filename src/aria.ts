// Every aria-label and screen-reader text of the site, in code (not in content/). Functions take the variable part.
export const aria = {
  home: 'Ilaria Bocca, home', // the brand link
  mainNav: 'Main',
  filters: 'Filter by technique',
  pathList: 'Work and studies, newest first',
  moreAbout: (title: string) => `More about ${title}`, // the pull tab of an offcut
  nextProject: 'Next project', // the "Next on the table" nav
  tile: 'Paper tile. Tap to turn it.',
  cutout: 'Paper cut-out. Tap to cut a new shape.',
  swatch: 'Colour swatch: tap to change the tablecloth.',
  draw: 'Draw on the table', // the paper marker
  drawTools: 'Drawing tools',
  colours: 'Colour',
  sizes: 'Line',
  colour: (n: number) => `Colour ${n}`,
  size: ['Thin line', 'Medium line', 'Thick line'],
  drawOn: 'Draw mode on. Draw with a finger, a pen or the mouse. Press Esc or Done to leave.',
  drawOff: 'Draw mode off.',
  print: (title: string) => `Artwork from ${title}. Tap to open, drag to move.`, // a print on the table
  postcardArt: 'Paper cut-out on the postcard. Press to change it.',
  copyEmail: 'Copy the email address',
  coverAlt: (title: string, kind: string) => `${title}: ${kind.toLowerCase()}`, // a cover without its own alt
  imageAlt: (title: string, n: number, total: number) => `${title}, image ${n} of ${total}`, // an image without alt or label
} as const;
