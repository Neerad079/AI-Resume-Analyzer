// The pile. 240 sheets of paper in real 3D, driven by one number: s, the chapter you are in.
//   0 hero   1 dealing   2 yours comes up   3 it gets marked   4 it goes back on top
import {
  WebGLRenderer, Scene, PerspectiveCamera, InstancedMesh, Mesh, BoxGeometry, PlaneGeometry, MeshStandardMaterial,
  MeshDepthMaterial, ShadowMaterial, DirectionalLight, HemisphereLight, CanvasTexture, SRGBColorSpace, NoColorSpace, PCFShadowMap,
  Object3D, Vector3, Quaternion, Euler, Color, InstancedBufferAttribute, DynamicDrawUsage, BufferAttribute,
} from 'three';
import { atlas, page } from './paper';

const N = 240, YOU = 37, T = 0.0115, W = 2.1, H = 2.97, DEALT = N - YOU - 1, AIR = 20;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const span = (v, a, b) => clamp((v - a) / (b - a));
const RAD = Math.PI / 180;

// Paper bends along its long side. Same code for the picture and for its shadow.
const BEND = `
  vec3 bend(vec3 p, float k) { if (abs(k) < 1e-4) return p; float a = p.z * k, r = 1. / k; return vec3(p.x, r - (r - p.y) * cos(a), (r - p.y) * sin(a)); }
  vec3 bendN(vec3 n, float a) { return vec3(n.x, n.y * cos(a) + n.z * sin(a), -n.y * sin(a) + n.z * cos(a)); }`;
function bendable(mat, curl, cells) {
  mat.onBeforeCompile = (sh) => {
    if (curl.uniform) sh.uniforms.uCurl = curl.uniform;
    const k = curl.uniform ? 'uCurl' : 'aCurl';
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${curl.uniform ? 'uniform float uCurl;' : 'attribute float aCurl; attribute float aCell;'} attribute float aTop;${BEND}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n objectNormal = bendN(objectNormal, position.z * ${k});`)
      .replace('#include <begin_vertex>', `vec3 transformed = bend(position, ${k});`);
    if (cells) sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vec2 cell = vec2(mod(aCell, 3.), floor(aCell / 3.)); vMapUv = (mix(vec2(.02), uv, aTop) + cell) * vec2(1. / 3., .5);`);
    else if (mat.map) sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv = mix(vec2(.02), uv, aTop);`);
    if (curl.under) {
      sh.uniforms.uUnder = curl.under;
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\n uniform vec3 uUnder;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * uUnder * max(0., -dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz));');
    }
    if (curl.pen) {
      Object.assign(sh.uniforms, curl.pen);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\n uniform sampler2D uInk; uniform vec3 uPen, uPrint, uGlow; uniform float uMark;')
        .replace('#include <map_fragment>', `diffuseColor.rgb = mix(uPrint, diffuseColor.rgb, texture2D(map, vMapUv).r);\n vec4 ink = texture2D(uInk, vMapUv); if (ink.a > .004) diffuseColor.rgb = mix(diffuseColor.rgb, uPen, ink.a * smoothstep(0., .012, uMark - ink.r / ink.a));`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * uGlow;');
    }
  };
  mat.customProgramCacheKey = () => `${mat.type}${curl.uniform ? 'u' : 'a'}${cells ? 'c' : ''}${curl.pen ? 'p' : ''}`;
  return mat;
}
function sheet(t, seg) {
  const g = new BoxGeometry(W, t, H, 1, 1, seg), n = g.attributes.normal, top = new Float32Array(n.count);
  for (let i = 0; i < n.count; i++) top[i] = n.getY(i) > 0.5 ? 1 : 0; // only the face of a sheet is printed
  return g.setAttribute('aTop', new BufferAttribute(top, 1));
}

const LAND = 1.15, FALL = 0.42; // the opening: seconds until the last sheet drops, and how long each one takes

export function start({ canvas, chapters, onCount, pull }) {
  const rand = (() => { let x = 7; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; })(); // the same pile every time
  const colours = getComputedStyle(document.documentElement);
  const stopping = new AbortController(), { signal } = stopping;
  const gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.outputColorSpace = SRGBColorSpace;
  gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap;
  const aniso = gl.capabilities.getMaxAnisotropy();
  const scene = new Scene(), cam = new PerspectiveCamera(24, 1, 1, 60);

  const key = new DirectionalLight(), room = new HemisphereLight();
  key.position.set(-5.2, 8.6, 5.4); key.target.position.set(1, 0.6, -0.6);
  key.castShadow = true; key.shadow.mapSize.setScalar(2048); key.shadow.radius = 7; key.shadow.bias = -0.0007; key.shadow.normalBias = 0.014;
  Object.assign(key.shadow.camera, { left: -5, right: 8.5, top: 6, bottom: -6.5, near: 1, far: 28 });
  scene.add(key, key.target, room);
  const desk = new Mesh(new PlaneGeometry(26, 22), new ShadowMaterial());
  desk.rotation.x = -Math.PI / 2; desk.receiveShadow = true; scene.add(desk);

  const tex = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; return t; };

  /* ---- 239 other people ---- */
  const others = N - 1, geo = sheet(T * 0.86, 9);
  const slots = (n) => new InstancedBufferAttribute(new Float32Array(others * n), n).setUsage(DynamicDrawUsage);
  const aCurl = slots(1), aCell = slots(1), tint = slots(3);
  geo.setAttribute('aCurl', aCurl); geo.setAttribute('aCell', aCell);
  const under = { value: new Color() }; // light that comes through the paper, so its back isn't black
  const pile = new InstancedMesh(geo, bendable(new MeshStandardMaterial({ map: tex(atlas()), roughness: 0.94 }), { under }, true), others);
  pile.customDepthMaterial = bendable(new MeshDepthMaterial(), {});
  pile.instanceColor = tint; pile.castShadow = pile.receiveShadow = true; pile.frustumCulled = false; pile.instanceMatrix.setUsage(DynamicDrawUsage);
  scene.add(pile);

  // Screen-right at the hero angle, so the second pile stands beside the first.
  const AZ0 = 33 * RAD, right = new Vector3(Math.cos(AZ0), 0, -Math.sin(AZ0)), front = new Vector3(Math.sin(AZ0), 0, Math.cos(AZ0));
  const B = right.clone().multiplyScalar(3.05).addScaledVector(front, -0.35);
  const rest = Array.from({ length: N }, (_, i) => {
    const wild = rand() < 0.07 ? 2.6 : 1, r = () => (rand() - 0.5) * 2;
    return { x: r() * 0.034 * wild + Math.sin(i * 0.05) * 0.03, z: r() * 0.034 * wild + Math.cos(i * 0.037) * 0.03, y: (i + 0.5) * T, yaw: r() * 0.02 * wild + Math.sin(i * 0.031) * 0.03, bx: B.x + r() * 0.09, bz: B.z + r() * 0.09, byaw: 0.1 + r() * 0.09, lift: 0.9 + rand() * 0.7, spin: r() * 0.5, bendy: 0.25 + rand() * 0.45, riff: 0.55 + rand() * 0.45, way: r() };
  });
  rest.forEach((r, i) => { r.cell = (i * 7 + Math.floor(i / 6)) % 6; r.tint = new Color().setHSL(0.11 + r.way * 0.02, 0.16, 0.965 - Math.abs(r.way) * 0.085).toArray(); });

  /* ---- Yours ---- */
  const curl = { value: 0 }, plain = page(), fixed = page('fixed');
  const tPlain = tex(plain.canvas), tFixed = tex(fixed.canvas), tInk = tex(plain.ink);
  tInk.colorSpace = NoColorSpace; tInk.premultiplyAlpha = true;
  const pen = { uInk: { value: tInk }, uPen: { value: new Color() }, uPrint: { value: new Color() }, uGlow: { value: new Color() }, uMark: { value: 0 } };
  const mine = new Mesh(sheet(T * 1.5, 24), bendable(new MeshStandardMaterial({ map: tPlain, roughness: 0.9 }), { uniform: curl, pen }));
  mine.customDepthMaterial = bendable(new MeshDepthMaterial(), { uniform: curl });
  mine.castShadow = mine.receiveShadow = true; mine.renderOrder = -1; scene.add(mine);

  /* ---- Colours: the same variables the page uses ---- */
  // index.css says what colour paper is in the light, in the shade, along its edges and underneath. This
  // works out the lamp and the room light that make an average sheet look like that.
  const sheetTint = new Color().setHSL(0.11, 0.16, 0.92), lit = new Color(), dim = new Color(), edge = new Color(), below = new Color();
  const up = key.position.clone().sub(key.target.position).normalize().y;
  const c = (name, to) => to.setStyle(colours.getPropertyValue(name).trim());
  c('--page-lit', lit); c('--page-dim', dim); c('--page-edge', edge); c('--page-under', below);
  const rgb = ['r', 'g', 'b'], per = (k) => Math.PI / sheetTint[k], short = (k) => Math.max(0, per(k) * (lit[k] - dim[k])) / up, most = Math.max(...rgb.map(short));
  for (const k of rgb) {
    const air = room.color[k] = per(k) * dim[k], back = room.groundColor[k] = Math.max(0, 2 * per(k) * edge[k] - air);
    const lamp = key.color[k] = mix(short(k), most, 0.75); // the room takes the desk's colour, the lamp stays close to white
    under.value[k] = Math.max(0, below[k] / sheetTint[k] - back / Math.PI);
    pen.uGlow.value[k] = 0.97 - (lamp * 0.725 + air * 0.81 + back * 0.19) / Math.PI; // your sheet, held up to the camera, keeps its true colour
  }
  c('--desk-dim', desk.material.color);
  c('--yours', mine.material.color); c('--ink', pen.uPrint.value); c('--pen', pen.uPen.value);

  /* ---- Camera: angle around the desk, height, distance, what it looks at, where that sits on screen ---- */
  const mid = B.clone().multiplyScalar(0.5);
  const keys = [
    // s     az  el   dist  target                         shift x, y (desktop)  (phone)
    [0.0, 33, 19, 11.5, new Vector3(0, 1.30, 0), [0.46, -0.06], [0.02, -0.5], 1.24],
    [0.55, 33, 25, 14.6, new Vector3(mid.x * 0.6, 1.35, mid.z * 0.6), [0.47, -0.06], [0.0, -0.34], 1.34],
    [1.45, 30, 28, 15.6, new Vector3(mid.x, 1.1, mid.z), [0.47, -0.04], [0.0, -0.34], 1.4],
    [2.05, 17, 36, 11.2, new Vector3(0.4, 0.55, 0), [0.42, 0.0], [0.0, -0.28], 1.1],
    [3.0, 12, 38, 11.2, new Vector3(0.4, 0.55, 0), [0.42, 0.0], [0.0, -0.16], 1.1],
    [4.0, 24, 52, 11.6, new Vector3(0.1, 0.2, 0.05), [0.42, 0.06], [0.0, 0.1], 1.1],
    [5.0, 30, 56, 12.4, new Vector3(0, 0.2, 0), [0.42, 0.16], [0.0, 0.22], 1.1],
  ];
  const view = { az: 0, el: 0, d: 0, t: new Vector3(), sx: 0, sy: 0 };
  function look(s, aspect) {
    let i = 0; while (i < keys.length - 2 && s > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], t = span(s, a[0], b[0]), e = t * t * (3 - 2 * t);
    const phone = aspect < 0.9;
    view.az = mix(a[1], b[1], e) * RAD; view.el = mix(a[2], b[2], e) * RAD;
    view.d = mix(a[3] * (phone ? a[7] * 1.34 : 1), b[3] * (phone ? b[7] * 1.34 : 1), e) * (phone ? clamp(0.5 / aspect, 0.9, 1.2) : clamp(1.6 / aspect, 1, 1.6));
    // On a short phone the headline needs more of the screen, so the pile starts smaller and lower.
    const low = phone && w < 600 ? clamp((aspect - 0.47) / 0.15, 0, 1) * (1 - span(s, 0.05, 0.6)) : 0; view.d *= 1 + 0.36 * low;
    view.t.lerpVectors(a[4], b[4], e);
    const sh = phone ? 6 : 5; view.sx = mix(a[sh][0], b[sh][0], e) * (phone ? 1 : clamp(aspect / 1.6, 1, 1.05)); view.sy = mix(a[sh][1], b[sh][1], e) * (phone ? mix(1, clamp((0.78 - aspect) / 0.3, 0.2, 1), span(s, 1.7, 2.2)) : 1) - 0.14 * low;
    cam.position.set(Math.sin(view.az) * Math.cos(view.el), Math.sin(view.el), Math.cos(view.az) * Math.cos(view.el)).multiplyScalar(view.d).add(view.t);
    cam.lookAt(view.t); cam.aspect = aspect; cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[8] = -view.sx; cam.projectionMatrix.elements[9] = -view.sy;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
  }

  /* ---- Input ---- */
  const mouse = { x: 0, y: 0, on: false }, thumb = { y: 1.2, amt: 0 };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = 1 - (e.clientY / innerHeight) * 2; mouse.on = true; }, { signal });
  document.documentElement.addEventListener('pointerleave', () => { mouse.on = false; }, { signal });

  let tops = [], w = 0, h = 0, seen = true, s = null, out = 0, sharp = 2, slow = 0, tilt = { x: 0, y: 0 };
  function size() {
    const box = canvas.parentElement.getBoundingClientRect(); w = box.width; h = box.height;
    gl.setPixelRatio(Math.min(devicePixelRatio, sharp, w < 700 ? 1.75 : 2)); gl.setSize(w, h, false);
    tops = chapters.map((c) => c.getBoundingClientRect().top + scrollY);
    const last = chapters[chapters.length - 1]; tops.push(tops[tops.length - 1] + last.offsetHeight - innerHeight * 0.4);
  }
  size(); addEventListener('resize', size, { signal }); document.fonts.ready.then(() => { if (!signal.aborted) size(); });
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); watch.observe(canvas.parentElement);
  const where = () => { const y = scrollY; let i = 0; while (i < tops.length - 2 && y >= tops[i + 1]) i++; return clamp(i + (y - tops[i]) / (tops[i + 1] - tops[i]), 0, tops.length - 1); };

  const o = new Object3D(), v = new Vector3(), v2 = new Vector3(), q = new Quaternion(), q2 = new Quaternion(), eul = new Euler();
  const FACE = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);

  // The opening: sheets drop one after another until there are 240. Skipped if the page opens further down.
  let clock = where() > 0.15 ? 9 : 0;
  const drop = (i) => { const t = clamp((clock - (i / N) * LAND) / FALL); return t <= 0 ? -1 : (1 - t) ** 3; }; // -1: not here yet, 1: up in the air, 0: landed

  function frame(time, dt) {
    if (!seen) return;
    // If this machine can't keep up at full resolution, draw fewer pixels instead of fewer frames.
    slow = dt > 0.021 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 30 && Math.min(devicePixelRatio, sharp) > 1) { sharp = Math.max(1, Math.min(devicePixelRatio, sharp) * 0.8); slow = 0; size(); }
    const to = where(); s = s === null ? to : s + (to - s) * (1 - Math.exp(-dt * 7));
    look(s, w / h);
    clock += dt; if (s > 0.3) clock = 9;
    const opened = span(clock, LAND + FALL, LAND + FALL + 0.8);

    // Where a thumb would be on the side of the pile: yours if you point at it, a slow idle one if not.
    const deal = span(s, 0.28, 1.82), gone = deal * (DEALT + AIR);
    const lo = v.set(0, 0, 0).project(cam).clone(), hi = v2.set(0, N * T, 0).project(cam);
    const near = mouse.on ? clamp(1.5 - Math.abs(mouse.x - lo.x) / 0.26) * clamp(1.4 - Math.abs(mouse.y - clamp(mouse.y, lo.y, hi.y)) / 0.2) : 0;
    const still = clamp(1 - s * 3);
    const goalY = near > 0.02 ? clamp((mouse.y - lo.y) / (hi.y - lo.y)) * N * T : (0.56 + 0.4 * Math.sin(time * 0.42)) * N * T;
    const goalA = (near > 0.02 ? near : 0.42) * still;
    thumb.y += (goalY - thumb.y) * (1 - Math.exp(-dt * 8)); thumb.amt += (goalA * opened - thumb.amt) * (1 - Math.exp(-dt * 5));

    // Drawn from the top sheet down, so the graphics chip never shades paper that another sheet covers.
    let left = N, j = 0;
    const landed = Math.min(N, Math.max(YOU + 1, Math.ceil(N - 1 - gone + AIR)));
    for (let n = 0; n < N; n++) {
      const i = n < N - landed ? landed + n : N - 1 - n;
      if (i === YOU) continue;
      const r = rest[i];
      const u = i > YOU ? clamp((gone - (N - 1 - i)) / AIR) : 0;
      const d = (r.y - thumb.y) / 0.2, riff = thumb.amt * Math.exp(-d * d) * (1 - u);
      let k = 0.012 * r.way;
      if (u <= 0) {
        const push = riff * r.riff;
        o.position.set(r.x - right.x * push * 0.16 + front.x * push * 0.34, r.y, r.z - right.z * push * 0.16 + front.z * push * 0.34);
        o.rotation.set(0, r.yaw - push * 0.13 * r.riff, 0, 'XYZ'); k += push * 0.05;
      } else {
        left--;
        const e = ease(u), arc = Math.sin(Math.PI * u);
        o.position.set(mix(r.x, r.bx, e), mix(r.y, (N - 0.5 - i) * T, e) + arc * r.lift, mix(r.z, r.bz, e) + arc * 0.5);
        o.rotation.set(arc * -0.35 * r.bendy, mix(r.yaw, r.byaw, e) + arc * r.spin, -Math.PI * e, 'YXZ'); // turned face down
        k += arc * r.bendy * (u < 0.5 ? 1 : -0.8);
      }
      const air = clock < 9 ? drop(i) : 0;
      if (air) { o.position.y += air * (1.5 + r.lift); o.position.x += air * r.way * 0.5; o.rotation.y += air * r.spin * 1.6; o.rotation.x += air * 0.22 * r.way; k += air * r.bendy * 0.5; }
      o.scale.setScalar(air < 0 ? 0 : 1);
      aCurl.array[j] = k; aCell.array[j] = r.cell; tint.array.set(r.tint, j * 3);
      o.updateMatrix(); pile.setMatrixAt(j++, o.matrix);
    }
    pile.instanceMatrix.needsUpdate = aCurl.needsUpdate = aCell.needsUpdate = tint.needsUpdate = true;
    onCount(clock < 9 ? Math.min(left, Math.floor(N * clamp((clock - FALL * 0.6) / LAND))) : left, s);

    /* Yours: pokes out of the pile, comes up, faces you, goes back */
    out += ((pull() ? 0.62 : 0.2 + 0.05 * Math.sin(time * 1.1)) * clamp(1 - s * 1.2) * opened - out) * (1 - Math.exp(-dt * 6));
    const r = rest[YOU], up = ease(span(s, 1.82, 2.5)), back = ease(span(s, 3.55, 4.25)), face = up * (1 - back);
    v.set(r.x - right.x * out * 0.5 + front.x * out * 0.86, r.y, r.z - right.z * out * 0.5 + front.z * out * 0.86);
    eul.set(0, r.yaw - out * 0.12, 0); q.setFromEuler(eul);
    const tall = 2 * Math.tan((cam.fov / 2) * RAD), fit = Math.max(H / (0.85 * tall), W / ((cam.aspect < 0.9 ? 0.86 : 0.4) * tall * cam.aspect));
    tilt.x += ((mouse.on ? mouse.y * 0.06 : 0) - tilt.x) * 0.06; tilt.y += ((mouse.on ? mouse.x * 0.09 : 0) - tilt.y) * 0.06;
    v2.set(0, Math.sin(time * 0.7) * 0.015, -fit).applyQuaternion(cam.quaternion).add(cam.position);
    eul.set(-0.05 - tilt.x, -0.1 + tilt.y + Math.sin(time * 0.5) * 0.012, 0.025); q2.setFromEuler(eul);
    q2.premultiply(cam.quaternion).multiply(FACE);
    mine.position.lerpVectors(v, v2, face); mine.position.y += Math.sin(Math.PI * face) * 0.35;
    mine.quaternion.slerpQuaternions(q, q2, face);
    const fall = clock < 9 ? drop(YOU) : 0; mine.visible = fall >= 0; if (fall > 0) mine.position.y += fall * 2.2;
    curl.value = Math.sin(Math.PI * up) * 0.32 - Math.sin(Math.PI * back) * 0.28 + face * 0.02;
    mine.material.map = back > 0.5 ? tFixed : tPlain; // turned over to the better page on the way down
    pen.uMark.value = back > 0.5 ? 0 : span(s, 2.45, 3.4) * 1.02;

    gl.render(scene, cam);
  }
  // Do the slow first-time work now, so nothing stutters when a sheet is first needed.
  [tPlain, tFixed, tInk].forEach((t) => gl.initTexture(t)); look(0, w / h); gl.compile(scene, cam);

  function stop() {
    stopping.abort(); watch.disconnect(); key.dispose();
    for (const mesh of [pile, mine, desk]) { mesh.geometry.dispose(); mesh.material.map?.dispose(); mesh.material.dispose(); mesh.customDepthMaterial?.dispose(); }
    pile.dispose(); [tPlain, tFixed, tInk].forEach((t) => t.dispose());
    gl.dispose(); gl.forceContextLoss();
  }
  return { frame, stop };
}
