// Copies the address, says so (role="status") and throws a handful of paper confetti from the button.
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { aria } from '../aria.ts';
import { labels } from '../content.ts';
import { confetti } from '../lib/fx.ts';

export function CopyEmail({ email }: { email: string }) {
  const [said, setSaid] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy(e: MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return; // no clipboard here: do not claim a copy that did not happen
    }
    setSaid(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaid(false), 1800);
    confetti(r.left + r.width / 2, r.top);
  }

  return (
    <>
      <button type="button" className="copy" aria-label={aria.copyEmail} onClick={copy}>
        {labels.copy}
      </button>
      <span className={said ? 'copied on' : 'copied'} aria-hidden="true">
        {labels.copied}
      </span>
      <span role="status" className="sr-only">
        {said ? labels.copied : ''}
      </span>
    </>
  );
}
