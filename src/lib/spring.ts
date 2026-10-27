// Springs {stiffness, damping} sampled into a CSS linear() easing, so they run off the main thread.
export type Spring = { easing: string; ms: number };

export function spring(k: number, c: number): Spring {
  const dt = 1 / 1000;
  const xs = [0];
  let x = 0;
  let v = 0;
  let t = 0;
  while (t < 2) {
    v += (-k * (x - 1) - c * v) * dt;
    x += v * dt;
    t += dt;
    xs.push(x);
    if (t > 0.05 && Math.abs(1 - x) < 5e-4 && Math.abs(v) < 5e-3) break;
  }
  const pts: number[] = [];
  for (let i = 0; i <= 48; i++) pts.push(+xs[Math.round((i / 48) * (xs.length - 1))].toFixed(4));
  pts[48] = 1;
  return { easing: `linear(${pts.join(',')})`, ms: Math.round(t * 1000) };
}

export const SETTLE = spring(350, 28); // set down after a drag
export const DEAL = spring(260, 26); // dealt, shuffled
export const BOING = spring(260, 15); // a lifted sheet springs back
export const EASE_OUT = 'cubic-bezier(.22,1,.36,1)';
export const EASE_PAPER = 'cubic-bezier(.34,1.4,.64,1)';
