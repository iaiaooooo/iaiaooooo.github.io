// The ink of the draw mode: opaque marker strokes on a canvas, smoothed through quadratic midpoints. Points are kept in
// units of the area's width, so the drawing survives a resize; a stroke keeps its pen's index, so it follows the palette.
type Pt = [x: number, y: number, w: number];
type Stroke = { id: number; pen: number; size: number; pts: Pt[]; open: boolean };
export type Tool = { pen: number; size: number; ready: boolean };

const MAX_PTS = 60000; // past this the marker runs dry: no error, it just stops writing
const MAX_STROKES = 300;

export function createInk(area: HTMLElement, canvas: HTMLCanvasElement, layer: HTMLElement, tool: () => Tool) {
  const ctx = canvas.getContext('2d')!;
  let strokes: Stroke[] = [];
  let stash: Stroke[] | null = null; // what Clear took away: one Undo brings it back, so Clear needs no confirm
  let cur: Stroke | null = null;
  let colours: string[] = [];
  let W = 1;
  let count = 0;
  let penSeen = false;

  function paint(s: Stroke, from = 0) {
    const p = s.pts;
    ctx.strokeStyle = ctx.fillStyle = colours[s.pen] ?? colours[0] ?? '#1F1C1A';
    if (p.length === 1) {
      ctx.beginPath();
      ctx.arc(p[0][0] * W, p[0][1] * W, (s.size * p[0][2]) / 2, 0, 7);
      ctx.fill();
      return;
    }
    for (let i = Math.max(1, from); i < p.length; i++) {
      const q = p[i - 1];
      const m0 = i > 1 ? [(p[i - 2][0] + q[0]) / 2, (p[i - 2][1] + q[1]) / 2] : q;
      const m1 = i === p.length - 1 && !s.open ? p[i] : [(q[0] + p[i][0]) / 2, (q[1] + p[i][1]) / 2];
      ctx.lineWidth = s.size * q[2];
      ctx.beginPath();
      ctx.moveTo(m0[0] * W, m0[1] * W);
      ctx.quadraticCurveTo(q[0] * W, q[1] * W, m1[0] * W, m1[1] * W);
      ctx.stroke();
    }
  }

  function redraw() {
    const w = area.clientWidth;
    const h = area.clientHeight;
    if (!w || !h) return; // the home page is hidden behind a project
    const dpr = Math.min(devicePixelRatio, 2);
    W = w;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = ctx.lineJoin = 'round';
    strokes.forEach((s) => paint(s));
  }

  const at = (e: PointerEvent): Pt => {
    const r = area.getBoundingClientRect();
    const w = e.pointerType === 'pen' && e.pressure > 0 && e.pressure !== 0.5 ? 0.8 + 0.4 * e.pressure : 1; // a marker, not a brush
    return [(e.clientX - r.left) / W, (e.clientY - r.top) / W, w];
  };

  function down(e: PointerEvent) {
    const t = tool();
    if (cur || e.button > 0 || !t.ready) return; // a second finger mid-stroke is ignored
    if (e.pointerType === 'pen') penSeen = true;
    else if (e.pointerType === 'touch' && penSeen) return; // a palm on the iPad
    if (count >= MAX_PTS || strokes.length >= MAX_STROKES) return;
    try {
      layer.setPointerCapture(e.pointerId);
    } catch {}
    cur = { id: e.pointerId, pen: t.pen, size: t.size, pts: [at(e)], open: true };
    strokes.push(cur);
    stash = null;
    count++;
    paint(cur);
  }

  function move(e: PointerEvent) {
    const s = cur;
    if (!s || e.pointerId !== s.id) return;
    const n = s.pts.length;
    const evs = e.getCoalescedEvents?.() ?? [];
    for (const ev of evs.length ? evs : [e]) {
      const q = at(ev);
      const l = s.pts[s.pts.length - 1];
      if (Math.hypot(q[0] - l[0], q[1] - l[1]) * W < 1.5) continue;
      s.pts.push(q);
      count++;
    }
    if (s.pts.length > n) paint(s, Math.max(1, n - 1));
  }

  // pointerup, pointercancel (the browser took the gesture back) or a lost capture: keep what was drawn, close the tip.
  function end(e?: PointerEvent) {
    const s = cur;
    if (!s || (e && e.pointerId !== s.id)) return;
    s.open = false;
    cur = null;
    if (s.pts.length > 1) paint(s, s.pts.length - 1);
  }

  const recount = () => (count = strokes.reduce((n, s) => n + s.pts.length, 0));
  const on: [string, (e: PointerEvent) => void][] = [
    ['pointerdown', down],
    ['pointermove', move],
    ['pointerup', end],
    ['pointercancel', end],
    ['lostpointercapture', end],
  ];
  on.forEach(([type, fn]) => layer.addEventListener(type, fn as EventListener));
  const ro = new ResizeObserver(redraw);
  ro.observe(area);

  return {
    end: () => end(),
    setColours(list: string[]) {
      colours = list;
      redraw();
    },
    undo() {
      if (strokes.length) strokes.pop();
      else if (stash) [strokes, stash] = [stash, null];
      recount();
      redraw();
    },
    clear() {
      if (!strokes.length) return;
      [stash, strokes] = [strokes, []];
      recount();
      redraw();
    },
    destroy() {
      ro.disconnect();
      on.forEach(([type, fn]) => layer.removeEventListener(type, fn as EventListener));
    },
  };
}
export type Ink = ReturnType<typeof createInk>;
