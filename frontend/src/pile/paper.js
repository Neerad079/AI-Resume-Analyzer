// What is printed on the sheets. Drawn with canvas so there are no image files to load.
// Black on white only: the shader turns white into the sheet's colour and black into its print.
const INK = '#17201c';

// Wraps text, draws it, and reports where each row ended so the pen can find it.
function lines(g, text, x, y, width, lh) {
  const rows = []; let row = '';
  for (const w of text.split(' ')) {
    if (row && g.measureText(`${row} ${w}`).width > width) { rows.push(row); row = w; } else row = row ? `${row} ${w}` : w;
  }
  rows.push(row);
  rows.forEach((r, i) => g.fillText(r, x, y + i * lh));
  return { y: y + rows.length * lh, rows: rows.map((r, i) => ({ x, y: y + i * lh, w: g.measureText(r).width })) };
}

/* Six of the other resumes. Every line on them is one recruiters have read before. */
export function atlas() {
  const cw = 620, ch = 877, c = document.createElement('canvas'); c.width = cw * 3; c.height = ch * 2;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  const dull = ['Responsible for various tasks and duties as assigned.', 'Worked on a web application with a team.', 'Hardworking team player with good communication skills.', 'Helped with data and reports.', 'Participated in meetings and gave inputs.', 'Assisted seniors with day to day work.', 'Learned many new technologies.', 'Was involved in testing and documentation.', 'Seeking a challenging role to enhance my skills.'];
  const heads = ['Career objective', 'Experience', 'Projects', 'Education', 'Skills', 'Declaration'];
  const faces = ['Georgia, serif', 'Arial, sans-serif', '"Times New Roman", serif', 'Switzer, Arial, sans-serif', 'Arial, sans-serif', 'Georgia, serif'];
  for (let i = 0; i < 6; i++) {
    const x = (i % 3) * cw + 52, f = faces[i], w = cw - 104; let y = Math.floor(i / 3) * ch + 84, n = i * 3;
    g.fillStyle = INK; g.textAlign = i % 2 ? 'left' : 'center';
    const cx = i % 2 ? x : x + w / 2;
    g.font = `700 36px ${f}`; g.fillText(`Candidate ${[14, 87, 120, 163, 205, 231][i]}`, cx, y); y += 28;
    g.font = `400 15px ${f}`; g.fillText('City, India   |   00000 00000   |   name@example.com', cx, y); y += 30;
    g.textAlign = 'left';
    for (let s = 0; s < 5; s++) {
      g.fillRect(x, y, w, 1.5); y += 26; g.font = `700 19px ${f}`; g.fillText(heads[(s + (i % 2)) % 6], x, y); y += 25;
      g.font = `400 15.5px ${f}`;
      for (let b = 0; b < 2 + ((i + s) % 3); b++) { g.fillText('•', x + 4, y); y = lines(g, dull[n++ % dull.length], x + 22, y, w - 24, 21).y; }
      y += 10;
    }
  }
  return c;
}

/* Yours. The pen marks go on a sheet of their own, painted once: how solid a dot is says where the
   pen went, how bright it is says when. The shader then shows every dot whose time has come. */
export function page(kind) {
  const w = 1240, h = 1754, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), fixed = kind === 'fixed', at = {};
  const L = 88, R = w - 88, C2 = 862, body = 'Switzer, Arial, sans-serif', head = 'Familjen, Arial, sans-serif';

  function print(k) {
    k.fillStyle = '#fff'; k.fillRect(0, 0, w, h); k.fillStyle = '#000'; k.textBaseline = 'alphabetic';
    const type = (px, weight = 400, f = body) => { k.font = `${weight} ${px}px ${f}`; };
    const H2 = (t, x, y) => { type(52, 600, head); k.letterSpacing = '-1.5px'; k.fillText(t, x, y); k.letterSpacing = '0px'; };
    const title = (t, y) => { type(35, 600); k.fillText(t, L, y); };
    const bullet = (t, y, bold) => { type(35, bold ? 600 : 400); k.beginPath(); k.arc(L + 8, y - 12, 5.5, 0, 7); k.fill(); return lines(k, t, L + 34, y, 662, 47); };

    type(128, 600, head); k.letterSpacing = '-5px'; k.fillText('Asha Menon', L - 6, 206); k.letterSpacing = '0px';
    type(33); k.fillText('Data analyst, Pune', L, 274);
    k.fillText(fixed ? 'Phone 00000 00000' : '00000 00000', fixed ? 438 : 514, 274); k.fillText('asha@example.com', R - k.measureText('asha@example.com').width, 274);
    if (!fixed) { k.save(); k.translate(440, 244); k.scale(1.4, 1.4); k.fill(new Path2D('M15.7 14.4l-2.600 2.600a16 16 0 0 1-6.100-6.100l2.600-2.600L7.800 2 2 3.400C2 13.700 10.300 22 20.600 22L22 16.200z')); k.restore(); }
    at.phone = [456, 261];
    k.fillRect(L, 306, R - L, 3.5);

    let y = 400;
    H2('Experience', L, y); y += 62;
    title('Data Analyst Intern, Northwind Retail', y); y += 46;
    type(32); k.fillText(fixed ? 'May 2025 to July 2025' : 'Summer ’25', L, y); y += 62;
    at.bullet = bullet(fixed ? 'Cut weekly sales reporting from 6 hours to 40 minutes by building 3 Power BI dashboards.' : 'Built Power BI dashboards and visualizations to identify trends and KPIs.', y, fixed); y = at.bullet.y + 12;
    y = bullet(fixed ? 'Cleaned 18 months of sales data in SQL and Pandas for those dashboards.' : 'Cleaned sales data for weekly reports.', y).y + 74;
    at.note1 = y - 6;

    H2('Projects', L, y); y += 62;
    title('Spam classifier', y); y += 54;
    at.svm = bullet(fixed ? 'Reached an F1 score of 0.78, 12 points above a logistic regression baseline.' : 'Trained an SVM on 5,000 labelled messages and got good accuracy.', y, fixed); y = at.svm.y + 12;
    y = bullet('Presented it in class.', y).y + 50;
    at.note2 = y + 4;
    title('Library fines tracker', y); y += 54;
    y = bullet('Worked on a web app for the college library with a team of four.', y).y + 66;

    H2('Education', L, y); y += 62;
    title('B.Tech, Computer Science', y); y += 46;
    type(32); k.fillText('2022 to 2026', L, y); y += 110;
    H2('Activities', L, y); y += 60;
    bullet('Helped run the coding club for a year.', y);

    H2('Skills', C2, 400);
    const skills = fixed ? ['SQL', 'Python, Pandas', 'Power BI', 'Excel', 'A/B testing'] : ['SQL', 'Python', 'Power BI', 'Excel', 'Pandas'];
    skills.forEach((t, i) => { type(35, fixed && i === 4 ? 600 : 400); k.fillText(t, C2, 462 + i * 50); });
    at.skills = 462 + 5 * 50;
    H2('Languages', C2, 884); type(35); ['English', 'Hindi', 'Malayalam'].forEach((t, i) => k.fillText(t, C2, 946 + i * 50));
  }
  print(g);
  if (fixed) return { canvas: c };

  const ink = document.createElement('canvas'); ink.width = w; ink.height = h;
  const p = ink.getContext('2d'); p.lineCap = p.lineJoin = 'round';
  const when = (t) => { const v = Math.round(4 + t * 248); p.strokeStyle = p.fillStyle = `rgb(${v} ${v} ${v})`; };
  // A pen line, laid down from time a to time b.
  function stroke(pts, a, b) {
    const n = pts.length - 1; p.lineWidth = 7.5;
    for (let i = 1; i <= n; i++) { when(a + (b - a) * (i / n)); p.beginPath(); p.moveTo(...pts[i - 1]); p.lineTo(...pts[i]); p.stroke(); }
  }
  const ring = (x, y, rx, ry, turn = 1.12, off = -2.2) => Array.from({ length: 49 }, (_, i) => { const a = off + (i / 48) * Math.PI * 2 * turn, k = 1 + Math.sin(a * 2 + x) * 0.03 + (i / 48) * 0.05; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
  const under = ({ x, y, w: len }) => Array.from({ length: 25 }, (_, i) => [x + (i / 24) * len, y + 13 + Math.sin(i * 0.55 + x + y) * 2.6 - i * 0.12]);
  // From the end of an underline, round and down to the note.
  const hook = ({ x, y, w: len }, tx, ty) => Array.from({ length: 17 }, (_, i) => { const t = i / 16, a = x + len + 6, b = y + 10, q = 1 - t; return [q * q * a + 2 * q * t * Math.max(a, tx + 40) + t * t * tx, q * q * b + 2 * q * t * (b + (ty - b) * 0.35) + t * t * ty]; });
  function write(text, x, y, px, a, b, rot = -0.03) {
    p.save(); p.translate(x, y); p.rotate(rot); p.font = `400 ${px}px Reenie, cursive`; p.lineWidth = px * 0.034;
    [...text].forEach((ch, i) => { const dx = p.measureText(text.slice(0, i)).width; when(a + (b - a) * ((i + 1) / text.length)); p.strokeText(ch, dx, 0); p.fillText(ch, dx, 0); });
    p.restore();
  }
  const [b1, b2] = at.bullet.rows, s2 = at.svm.rows[at.svm.rows.length - 1];
  write('72', 950, 190, 220, 0, 0.06, -0.04); stroke(ring(1022, 138, 128, 92), 0.05, 0.16);
  stroke(ring(at.phone[0], at.phone[1], 38, 35), 0.18, 0.26); write('read as Phone-Alt', 476, 360, 66, 0.26, 0.36, -0.012);
  stroke(under(b1), 0.38, 0.46); stroke(under(b2), 0.46, 0.52); stroke(hook(b2, 764, at.note1 - 66), 0.52, 0.55); write('what changed?', 392, at.note1 + 4, 80, 0.55, 0.62);
  stroke(under(s2), 0.63, 0.7); stroke(hook(s2, 690, at.note2 - 66), 0.7, 0.73); write('how good?', 520, at.note2, 84, 0.73, 0.79);
  write('+ A/B testing', C2 - 4, at.skills + 18, 70, 0.8, 0.9); write('it’s in the job post', C2 - 2, at.skills + 72, 50, 0.9, 1);
  return { canvas: c, ink };
}
