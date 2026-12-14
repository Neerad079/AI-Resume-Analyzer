// HireIQ's red pen. Only its own marks use these: scores, grades, ticks.

// A loop the way a hand draws one: a little more than once round, and never quite a circle.
function loop(cx, cy, rx, ry, turns, from) {
  const steps = 26;
  const p = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = from + (i / steps) * Math.PI * 2 * turns;
    const size = 1 + Math.sin(angle * 2 + 1) * 0.03 + (i / steps) * 0.06;
    return [cx + Math.cos(angle) * rx * size, cy + Math.sin(angle) * ry * size];
  });
  const n = (v) => v.toFixed(1);
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < steps; i++) {
    const [a, b, c, e] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return d;
}
const SCORE_RING = loop(68, 50, 60, 42, 1.12, -2.2);
const GRADE_RING = loop(26, 23, 22, 19, 1.14, -2);

// The pen font's C has no hook at the top, so by itself it looks like an L. A grade has to be clear, so this one is drawn.
export function Written({ children }) {
  if (children !== 'C') return children;
  return <><span className="sr">C</span><svg className="pen-c" viewBox="0 0 74 86" aria-hidden="true"><path d="M61 17.500C55 6.500 42 4 30 12 14 22.500 4.800 43 8.500 61 12 77.500 31 81.500 49 72.500 57.500 68 63.500 62 67 55.500" /></svg></>;
}

// A score, ringed like a mark at the top of an exam paper. `of` says what it's out of.
export function Mark({ value, of, label }) {
  return (
    <p className={`mark ${String(value).length > 3 ? 'mark--long' : ''}`}>
      <span className="mark__pen pen">
        <svg viewBox="0 0 136 100" preserveAspectRatio="none" aria-hidden="true"><path className="pen-stroke" d={SCORE_RING} pathLength="1" strokeWidth="2.6" /></svg>
        <b className={Number.isNaN(Number(value)) ? undefined : 'mark__number'}><Written>{value}</Written></b>
      </span>
      <span className="mark__of">{label ? `${label}, ${of}` : of}</span>
    </p>
  );
}

export function Grade({ value }) {
  return (
    <span className="grade pen">
      <svg viewBox="0 0 52 46" aria-hidden="true"><path className="pen-stroke" d={GRADE_RING} pathLength="1" strokeWidth="2.2" /></svg>
      <b><Written>{value}</Written></b>
    </span>
  );
}

export function Tick() {
  return (
    <svg className="jot" viewBox="0 0 26 24" aria-hidden="true">
      <path className="pen-stroke" d="M3 13.500C5.500 15.600 7.600 18.200 9.200 21.300 12.400 13.200 17 7 23.600 2.600" pathLength="1" strokeWidth="2.6" />
    </svg>
  );
}

export function Plus() {
  return (
    <svg className="jot" viewBox="0 0 26 24" aria-hidden="true">
      <path className="pen-stroke" d="M12.600 3.200C13.300 8.600 13 14.800 13.500 20.800M3.800 12.600C9.600 11.500 16 11.900 22.400 11.200" pathLength="1" strokeWidth="2.6" />
    </svg>
  );
}
