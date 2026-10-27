// Image step: content's refs in, WebP variants in public/img and the manifest src/generated/images.json out.
import { mkdir, writeFile } from 'node:fs/promises';
import { staging } from './content/env.ts';
import { imageRefs } from './content/refs.ts';
import { emit } from './lib/emit.ts';

const t = Date.now();
const { manifest, encoded, cached, files } = await emit(imageRefs(), { cache: '.media', out: 'public/img', production: !staging(), prune: !!process.env.CI });

await mkdir('src/generated', { recursive: true });
await writeFile('src/generated/images.json', JSON.stringify(manifest, null, 2) + '\n');
console.log(`images: ${encoded} encoded, ${cached} from cache, ${files} files in public/img (${((Date.now() - t) / 1000).toFixed(1)} s)`);
