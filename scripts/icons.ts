// One-off: draws public/favicon.svg from a Platti tile (src/lib/shapes.ts) and the 180 px apple-touch-icon. Run by hand: node scripts/icons.ts
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { TILES } from '../src/lib/shapes.ts';

const platti = JSON.parse(readFileSync('content/palettes.json', 'utf8')).palettes.find((p: { name: string }) => p.name === 'platti');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${TILES.checker.svg(platti.a1, platti.bg)}</svg>\n`;
writeFileSync('public/favicon.svg', svg);
await sharp(Buffer.from(svg), { density: 288 }).resize(180, 180).png().toFile('public/apple-touch-icon.png');
