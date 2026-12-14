import Lenis from 'lenis';
import { start } from './scene';

const FONTS = ['600 40px Familjen', '400 30px Switzer', '600 30px Switzer', '400 60px Reenie']; // what's printed on the sheets

// Smooth scrolling and the 3D pile, both on one clock. Returns a function that stops and frees all of it.
//   view      the box the pile is drawn in
//   chapters  the parts of the story, top to bottom
//   pull      () => true while your sheet should slide out
//   onCount   (sheets left, chapter) on every frame
//   onReady   when the first frame is up        onFail   when there's no WebGL
export function run({ view, chapters, pull, onCount, onReady, onFail }) {
  const lenis = new Lenis({ lerp: 0.11, anchors: true });
  const canvas = document.createElement('canvas');
  let pile = null, stopped = false, last = performance.now(), id = 0;

  function tick(now) {
    id = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    lenis.raf(now);
    pile?.frame(now / 1000, dt);
  }
  id = requestAnimationFrame(tick);

  Promise.allSettled(FONTS.map((f) => document.fonts.load(f))).then(() => {
    if (stopped) return;
    view.prepend(canvas);
    try {
      pile = start({ canvas, chapters, pull, onCount });
      onReady();
    } catch (err) {
      console.warn('No WebGL here, so the pile is a picture.', err.message);
      canvas.remove(); onFail();
    }
  });

  return () => { stopped = true; cancelAnimationFrame(id); lenis.destroy(); pile?.stop(); canvas.remove(); };
}
