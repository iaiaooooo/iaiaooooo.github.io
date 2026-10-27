// YAML with line numbers kept for the messages, and the usual syntax mistakes turned into a Problem Ilaria can act on.
import YAML, { LineCounter, isMap, isSeq, isPair, isScalar } from 'yaml';
import type { Problem } from './problem.ts';

export type Path = (string | number)[];
export type Parsed = { data: unknown; lineOf: (path: Path) => number | undefined };

// `firstLine` = the line of the text's first row in its file (a front matter starts on line 2).
export function parseYaml(text: string, file: string, firstLine = 1): { parsed?: Parsed; problem?: Problem } {
  const lc = new LineCounter();
  const doc = YAML.parseDocument(text, { lineCounter: lc });
  const rows = text.split('\n');
  const line = (pos: number) => lc.linePos(pos).line + firstLine - 1;
  const fail = (key: string, at: number, args: Record<string, unknown> = {}): { problem: Problem } => ({
    problem: { level: 'error', file, line: at, key, args: { text: rows[at - firstLine]?.trim(), ...args } },
  });

  const err = doc.errors[0];
  if (err) {
    const at = line(err.pos[0]);
    const row = rows[at - firstLine] ?? '';
    if (err.code === 'MISSING_CHAR' && /quote/.test(err.message)) {
      // the error points at the end of the file: the open quote is on the first row with an odd number of quotes
      const open = rows.findIndex((r) => (r.match(/(?<!\\)"/g)?.length ?? 0) % 2 === 1) + firstLine;
      return fail('yaml.quote', open >= firstLine ? open : at);
    }
    if (err.code === 'BLOCK_AS_IMPLICIT_KEY' || err.code === 'MULTILINE_IMPLICIT_KEY') return fail('yaml.colon', at);
    if (err.code === 'UNEXPECTED_TOKEN' && /["']/.test(row)) return fail('yaml.quoteInside', at);
    if (err.code === 'BAD_INDENT' || err.code === 'TAB_AS_INDENT') return fail('yaml.indent', at);
    if (err.code === 'DUPLICATE_KEY') return fail('yaml.duplicate', at, { key: row.split(':')[0].trim() });
    if (err.code === 'BAD_SCALAR_START') return fail('yaml.start', at);
    return fail('yaml.other', at);
  }
  const data = doc.toJS();
  if (data !== null && (typeof data !== 'object' || Array.isArray(data))) {
    return fail('yaml.notMap', firstLine + (rows.findIndex((r) => r.trim() && !r.trim().startsWith('#'))));
  }

  // the line of a field: the key's row for a map entry, the item's row in a list
  const lineOf = (path: Path) => {
    let node: unknown = doc.contents;
    let found: number | undefined;
    for (const step of path) {
      if (isMap(node) && typeof step === 'string') {
        const pair = node.items.find((p) => isPair(p) && isScalar(p.key) && String(p.key.value) === step);
        if (!pair) break;
        found = line((pair.key as { range: number[] }).range[0]);
        node = pair.value;
      } else if (isSeq(node) && typeof step === 'number') {
        node = node.items[step];
        const range = (node as { range?: number[] } | undefined)?.range;
        if (range) found = line(range[0]);
      } else break;
    }
    return found;
  };
  return { parsed: { data: data ?? {}, lineOf } };
}
