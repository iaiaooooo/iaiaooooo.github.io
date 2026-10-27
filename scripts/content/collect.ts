// Every check in one list: the loader's, the cross-checks, the image guard and the palette contrast.
import { checkContent } from './checks.ts';
import { loadContent } from './load.ts';
import type { Problem } from './problem.ts';
import { imageRefs } from './refs.ts';
import { checkPalette } from '../lib/palette.ts';
import { guardImages } from '../lib/guard.ts';

// `strict`: a placeholder text stops the publication (Luca runs it by hand before the reveal)
export async function collect(root = 'content', strict = false): Promise<Problem[]> {
  const loaded = loadContent(root);
  const problems = [...loaded.problems, ...checkContent(loaded)];
  problems.push(...(await guardImages(imageRefs(loaded, root, true)))); // drafts too: their uploads can be wrong as well

  const rows = loaded.palettesText.split('\n');
  for (const p of loaded.palettes ?? []) {
    const line = rows.findIndex((r) => new RegExp(`"name"\\s*:\\s*"${p.name}"`).test(r)) + 1;
    problems.push(...checkPalette(p).map((x) => ({ ...x, file: `${root}/palettes.json`, line: line || undefined })));
  }
  return strict ? problems.map((p) => (p.key === 'placeholder' ? { ...p, level: 'error' as const } : p)) : problems;
}
