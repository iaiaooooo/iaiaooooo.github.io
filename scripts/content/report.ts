// The one reporter: console (Italian), GitHub annotations, the job summary and the Markdown comment for Ilaria's commit.
import { appendFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { message } from './messages.ts';
import type { Problem } from './problem.ts';

export const reportPath = () => process.env.CHECK_REPORT ?? 'node_modules/.cache/check-report.md'; // the workflow posts it as a commit comment when the check fails

const where = (p: Problem) => `${p.file}${p.line ? `, riga ${p.line}` : ''}`;
const order = (a: Problem, b: Problem) => +(a.level === 'warn') - +(b.level === 'warn') || a.file.localeCompare(b.file) || (a.line ?? 0) - (b.line ?? 0);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const escapeData = (s: string) => s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const escapeProp = (s: string) => escapeData(s).replace(/:/g, '%3A').replace(/,/g, '%2C');

function markdown(errors: Problem[], warnings: Problem[]) {
  const block = (p: Problem) => `**${where(p)}**\n\n\`\`\`text\n${message(p).join('\n')}\n\`\`\`\n`;
  const out: string[] = [];
  if (errors.length) {
    out.push('## Il sito non è stato aggiornato\n', 'Nei contenuti c\'è qualcosa da correggere. Sistema i punti qui sotto e salva di nuovo: il controllo riparte da solo.', 'Se un messaggio non è chiaro, scrivi a Luca.\n');
    out.push(`### Da correggere (${errors.length})\n`, ...errors.map(block));
  } else out.push('## Contenuti controllati\n', 'Nessun errore: il sito è stato aggiornato. Ci sono solo degli avvisi, che non bloccano niente.\n');
  if (warnings.length) out.push(`<details><summary>Avvisi (${warnings.length})</summary>\n`, ...warnings.map(block), '</details>\n');
  return out.join('\n');
}

export function report(problems: Problem[]) {
  const sorted = [...problems].sort(order);
  const errors = sorted.filter((p) => p.level === 'error');
  const warnings = sorted.filter((p) => p.level === 'warn');
  const color = process.stdout.isTTY && !process.env.NO_COLOR;
  const paint = (code: number, s: string) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);

  for (const p of sorted) {
    const mark = p.level === 'error' ? paint(31, '✗') : paint(33, '⚠');
    console.log(`${mark} ${where(p)}\n${message(p).map((l) => `  ${l}`).join('\n')}\n`);
  }
  const tally = [errors.length && plural(errors.length, 'errore', 'errori'), warnings.length && plural(warnings.length, 'avviso', 'avvisi')].filter(Boolean).join(' e ');
  if (!sorted.length) console.log(paint(32, 'Tutto a posto: nessun errore e nessun avviso.'));
  else console.log(errors.length ? `${tally}. Il sito non si pubblica finché ci sono errori.` : `${tally}. Il sito si pubblica lo stesso.`);

  if (process.env.GITHUB_ACTIONS === 'true') {
    for (const p of sorted) {
      const props = `file=${escapeProp(p.file)}${p.line ? `,line=${p.line}` : ''},title=${escapeProp(p.level === 'error' ? 'Da correggere' : 'Da controllare')}`;
      console.log(`::${p.level === 'error' ? 'error' : 'warning'} ${props}::${escapeData(message(p).join('\n'))}`);
    }
  }
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown(errors, warnings) + '\n');

  if (sorted.length) {
    mkdirSync(dirname(reportPath()), { recursive: true });
    writeFileSync(reportPath(), markdown(errors, warnings));
  } else rmSync(reportPath(), { force: true });
  return { errors: errors.length, warnings: warnings.length };
}
