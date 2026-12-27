/* The friends' faces. Every shape is a list of points drawn on a canvas. */
const TAU = Math.PI * 2;
const P = {
  theo: {col: '#88E1FF', skin: '#C98A5C', shade: '#A96C43', hair: '#2A1838', tee: '#FF68DC'},
  joy: {col: '#C58BFF', skin: '#F4CBA4', shade: '#DDA77B', hair: '#1B1048', tee: '#6FCB6A'},
  amelie: {col: '#6FCB6A', skin: '#EDB591', shade: '#D08F69', hair: '#B8452A', tee: '#88E1FF'}
};
const newFace = who => ({who, dents: [], marks: [], mood: 'smug', open: 0, tape: 0});
const ell = (cx, cy, rx, ry, n = 36, f) => Array.from({length: n}, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); return f ? f(cx + rx * c, cy + ry * s, c, s) : [cx + rx * c, cy + ry * s]; });
const HEAD = ell(0, 0, 60, 70, 56, (x, y, c, s) => [x * (1 - .13 * Math.max(0, s) ** 2), y]);
const BODY = [[-112, 150], [-104, 106], [-70, 90], [-26, 80], [-22, 54], [22, 54], [26, 80], [70, 90], [104, 106], [112, 150], [0, 158]];
function warp([x, y], F) {
  let ox = 0, oy = 0;
  for (const d of F.dents) { const dx = x - d.x, dy = y - d.y, w = Math.exp(-(dx * dx + dy * dy) / 820) * d.k; ox += (d.dx * 30 - dx * .3) * w; oy += (d.dy * 30 - dy * .3) * w; }
  const m = Math.hypot(ox, oy), q = m > 20 ? (20 + (m - 20) * .12) / m : 1;
  return [x + ox * q, y + oy * q];
}
function paint(cv, F, o = {}) {
  const dpr = Math.min(2, devicePixelRatio || 1), W = o.w || cv.clientWidth, H = o.w || cv.clientHeight; if (!W) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const c = cv.getContext('2d'), p = P[F.who], k = W / 240 * dpr, t = o.t || 0;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  c.translate(cv.width / 2 + (o.x || 0) * k, cv.height * .53 + (o.y || 0) * k); c.rotate(o.r || 0); c.scale(k, k); c.lineJoin = c.lineCap = 'round';
  const path = (pts, close = true) => { const q = pts.map(a => warp(a, F)), n = q.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.beginPath();
    if (close) { const s = mid(q[n - 1], q[0]); c.moveTo(...s); for (let i = 0; i < n; i++) c.quadraticCurveTo(...q[i], ...mid(q[i], q[(i + 1) % n])); c.closePath(); }
    else { c.moveTo(...q[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(...q[i], ...mid(q[i], q[i + 1])); c.lineTo(...q[n - 1]); } };
  const fill = (pts, col) => { path(pts); c.fillStyle = col; c.fill(); };
  const line = (pts, col, w) => { path(pts, false); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const form = (pts, base, shade, dx = -9, dy = -6) => { fill(pts, shade); c.save(); path(pts); c.clip(); fill(pts.map(([x, y]) => [x + dx, y + dy]), base); c.restore(); };
  /* silhouettes, so the white sticker edge goes round all of them */
  const hair = F.who === 'joy' ? [[-68, -10], [-66, -58], [-34, -86], [0, -90], [34, -86], [66, -58], [70, 0], [76, 78], [46, 92], [40, 20], [-40, 20], [-46, 92], [-76, 78]]
    : F.who === 'amelie' ? ell(0, -18, 72, 72) : ell(0, -22, 64, 62);
  const ears = [ell(-60, 6, 11, 15, 16), ell(60, 6, 11, 15, 16)];
  const cap = F.who === 'theo' ? ell(0, -46, 74, 50, 30, (x, y, a, s) => [x + (s < -.2 ? Math.sin(a * 9) * 4 : 0), Math.min(y, -26)]) : null;
  const rolls = F.who === 'amelie' ? [[-52, -58, -.6], [-20, -80, -.2], [20, -80, .2], [52, -58, .6]] : [];
  const roll = ([x, y, r]) => ell(0, 0, 21, 14, 20, (a, b) => [x + a * Math.cos(r) - b * Math.sin(r), y + a * Math.sin(r) + b * Math.cos(r)]);
  const all = [hair, BODY, HEAD, ...ears, ...rolls.map(roll)]; if (cap) all.push(cap);
  for (const s of all) { path(s); c.strokeStyle = '#fff'; c.lineWidth = 15; c.stroke(); }
  form(hair, p.hair, '#120A33', -5, -4);
  form(BODY, p.skin, p.shade);
  c.save(); path(BODY); c.clip(); fill([[-130, 170], [-118, 112], [-60, 104], [0, 126], [60, 104], [118, 112], [130, 170]], p.tee); c.restore();
  for (const e of ears) fill(e, p.shade);
  form(HEAD, p.skin, p.shade);
  /* bruised eyes */
  for (const s of [-1, 1]) { const n = F.dents.filter(d => Math.hypot(d.x - s * 24, d.y + 4) < 26).length; if (n) { c.globalAlpha = Math.min(.75, .3 + n * .16); fill(ell(s * 24, 3, 21, 19, 22), '#7A3FC4'); c.globalAlpha = 1; } }
  /* eyes and brows */
  const ink = '#1B1048', m = F.mood;
  for (const s of [-1, 1]) {
    const x = s * 24, y = -4;
    if (m === 'gone') { line([[x - 9, y - 9], [x, y], [x + 9, y + 9]], ink, 6); line([[x + 9, y - 9], [x, y], [x - 9, y + 9]], ink, 6); }
    else if (m === 'dizzy') { fill(ell(x, y, 15, 15, 22), '#fff'); line(Array.from({length: 26}, (_, i) => { const a = i * .5 + t * 5 * s, r = i * .52; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), ink, 2.8); }
    else { const ey = ell(x, y, 13, m === 'sorry' ? 16 : 13, 22); fill(ey, '#fff'); c.save(); path(ey); c.clip(); fill(ell(x + (m === 'smug' ? 4 : 0), y + (m === 'sorry' ? -4 : 1), 7.5, 7.5, 16), ink);
      if (m === 'smug') fill([[x - 20, y - 24], [x + 20, y - 24], [x + 20, y - 3], [x, y - 2], [x - 20, y - 3]], p.shade); c.restore(); }
    const b = m === 'sorry' ? [[x - s * 12, y - 30], [x, y - 26], [x + s * 12, y - 20]] : m === 'smug' ? [[x - 13, y - 15 - (s > 0 ? 2 : 0)], [x, y - 19 - (s > 0 ? 2 : 0)], [x + 13, y - 15]] : [[x - 12, y - 25], [x, y - 28], [x + 12, y - 25]];
    line(b, p.hair, 6.5);
  }
  line([[-3, 6], [-8, 20], [2, 23]], p.shade, 5);
  /* mouth */
  if (F.open > .06) { const mo = ell(0, 42, 17 + F.open * 5, 4 + F.open * 17, 26); fill(mo, '#4A1030'); c.save(); path(mo); c.clip(); fill(ell(0, 50 + F.open * 12, 13, 9, 18), '#FF6F91'); fill([[-20, 42 - F.open * 26], [20, 42 - F.open * 26], [20, 40 - F.open * 11], [-20, 40 - F.open * 11]], '#fff'); c.restore(); }
  else if (m === 'gone') { line([[-18, 42], [0, 39], [18, 42]], ink, 5.5); fill([[2, 41], [17, 41], [17, 58], [9, 63], [2, 58]], '#FF6F91'); }
  else line(m === 'smug' ? [[-17, 41], [-2, 46], [12, 42], [20, 33]] : m === 'sorry' ? [[-17, 48], [-9, 40], [0, 44], [9, 39], [17, 47]] : [[-18, 42], [-9, 36], [0, 44], [9, 37], [18, 43]], ink, 5.5);
  /* what each of them is still wearing */
  if (cap) { form(cap, '#88E1FF', '#54B9E6', -8, -4); for (const [x, y] of [[-46, -52], [-20, -76], [10, -58], [36, -74], [52, -46], [-18, -44]]) fill(ell(x, y, 5.5, 5.5, 12), '#fff'); line([[-73, -27], [-36, -31], [0, -32], [36, -31], [73, -27]], '#fff', 9); }
  if (F.who === 'joy') { form([[-60, -40], [-50, -76], [0, -84], [50, -76], [60, -40], [30, -50], [-6, -46], [-34, -52]], p.hair, '#120A33', -4, -3); line([[-64, -44], [0, -52], [64, -44]], '#FF68DC', 8);
    form([[-46, -62], [-2, -68], [46, -62], [48, -40], [24, -32], [0, -42], [-24, -32], [-48, -40]], '#FF8FE3', '#DB4DB9', -4, -4); for (const s of [-1, 1]) line([[s * 24 - 11, -50], [s * 24, -44], [s * 24 + 11, -50]], ink, 4); }
  if (F.who === 'amelie') { form([[-60, -34], [-52, -70], [0, -82], [52, -70], [60, -34], [28, -52], [-28, -52]], p.hair, '#8E2F1A', -4, -3); for (const r of rolls) { form(roll(r), '#FFDE3B', '#D8AF00', -3, -3); const [x, y, a] = r, u = [Math.cos(a) * 9, Math.sin(a) * 9]; line([[x - u[0], y - u[1]], [x, y], [x + u[0], y + u[1]]], '#B08C00', 3); } }
  /* bumps, plasters, tape: they ride on the dents */
  for (const k2 of F.marks) { const [x, y] = warp([k2.x, k2.y], F); c.save(); c.translate(x, y); c.rotate(k2.r);
    if (k2.kind) { c.fillStyle = '#FFE9CF'; c.beginPath(); c.roundRect(-19, -7, 38, 14, 7); c.fill(); c.fillStyle = '#F2C28E'; c.fillRect(-7, -7, 14, 14); }
    else { c.fillStyle = '#E2476B'; c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill(); c.fillStyle = '#FF8CA3'; c.beginPath(); c.arc(-3, -4, 6, 0, TAU); c.fill(); } c.restore(); }
  if (F.tape) for (const [x, y, r] of [[-34, -8, .5], [30, 24, -.45], [4, 58, .12], [22, -30, .9]]) { const q = warp([x, y], F); c.save(); c.translate(...q); c.rotate(r); c.fillStyle = 'rgba(255,255,255,.93)'; c.fillRect(-29, -8, 58, 16); c.fillStyle = 'rgba(66,51,190,.16)'; c.fillRect(-29, 3, 58, 5); c.restore(); }
  /* fists in the air */
  for (const f of o.fists || []) { const e = f.t / .15, d = e < 1 ? 130 * (1 - e) ** 2 : (e - 1) * 60; c.save(); c.globalAlpha = Math.max(0, Math.min(1, 2.2 - e)); c.translate(f.x - f.dx * (d + 26), f.y - f.dy * (d + 26)); c.rotate(Math.atan2(f.dy, f.dx));
    c.strokeStyle = '#fff'; c.lineWidth = 9; c.fillStyle = f.col; const kn = () => { c.beginPath(); c.roundRect(-52, -14, 30, 28, 8); c.roundRect(-30, -24, 42, 48, 15); for (let i = 0; i < 4; i++) { c.moveTo(20, -17 + i * 11.5); c.arc(12, -17 + i * 11.5, 8, 0, TAU); } };
    kn(); c.stroke(); kn(); c.fill(); c.strokeStyle = ink; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(4, -11 + i * 11.5); c.lineTo(17, -11 + i * 11.5); c.stroke(); } c.restore();
    if (e > .8 && e < 1.5) { c.save(); c.translate(f.x, f.y); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = (i % 2 ? 9 : 21) * (.6 + (e - .8) * .7); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); } }
}

