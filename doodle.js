/* The drawing engine of Voice Polaroid. It is Yunjie's, from the first version of the interaction experiments
   (doodle.js, doodle2.js, doodle3.js): each word that can be drawn is drawn at once, stroke by stroke, with a wobbly pen.
   Only the ink colour and the small Kit below are ours. */
(() => {
const Kit = {C: {ink: '#241961', line: 'rgba(36,25,97,.16)', ink3: '#9D93D6'}};
Kit.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
Kit.lerp = (a, b, t) => a + (b - a) * t;
Kit.rng = seed => { let a = (seed >>> 0) || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
Kit.spring = (v = 0, {k = 220, d = 24} = {}) => { const s = {v, vel: 0, to: v, k, d, step(dt) { const a = (s.to - s.v) * s.k - s.vel * s.d; s.vel += a * dt; s.v += s.vel * dt; return s.v; }, set(x) { s.v = s.to = x; s.vel = 0; }}; return s; };
Kit.rough = (ctx, o = {}) => {
  const R = {seed: o.seed ?? 7, wobble: o.wobble ?? 1.6, width: o.width ?? 4, color: o.color ?? '#1D1D1F'};
  let rnd = Kit.rng(R.seed); const j = (amt = R.wobble) => (rnd() - .5) * 2 * amt;
  R.begin = (s = R.seed) => { rnd = Kit.rng(s); return R; };
  R.pts = {
    line(x1, y1, x2, y2) { const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 14)), out = []; for (let i = 0; i <= n; i++) { const t = i / n; out.push([x1 + (x2 - x1) * t + j(), y1 + (y2 - y1) * t + j()]); } return out; },
    arc(cx, cy, rx, ry, a0, a1) { const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 10)), out = [], k = 1 + j(.03); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx * k + j(), cy + Math.sin(a) * ry * k + j()]); } return out; },
    circle(cx, cy, r) { const a0 = rnd() * 6.28; return R.pts.arc(cx, cy, r, r * (1 + j(.04)), a0, a0 + 6.28 + .3); },
    poly(points, closed) { let out = []; const n = points.length - 1 + (closed ? 1 : 0); for (let i = 0; i < n; i++) { const a = points[i], b = points[(i + 1) % points.length]; out = out.concat(R.pts.line(a[0], a[1], b[0], b[1])); } return out; },
  };
  R.stroke = (pts, p = 1, st = {}) => {
    if (p <= 0 || pts.length < 2) return; const n = Math.max(2, Math.ceil(pts.length * Math.min(1, p)));
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = st.width ?? R.width; ctx.strokeStyle = st.color ?? R.color;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    ctx.lineTo(pts[n - 1][0], pts[n - 1][1]); ctx.stroke(); ctx.restore();
  };
  R.fill = (pts, color) => { if (pts.length < 3) return; ctx.save(); ctx.fillStyle = color ?? R.color; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); ctx.restore(); };
  R.line = (x1, y1, x2, y2, p, st) => R.stroke(R.pts.line(x1, y1, x2, y2), p, st);
  R.circle = (cx, cy, r, p, st) => R.stroke(R.pts.circle(cx, cy, r), p, st);
  R.arc = (cx, cy, rx, ry, a0, a1, p, st) => R.stroke(R.pts.arc(cx, cy, rx, ry, a0, a1), p, st);
  R.poly = (points, closed, p, st) => R.stroke(R.pts.poly(points, closed), p, st);
  return R;
};
/* voice-polaroid / doodle.js: the drawing engine. Words go in one at a time, a rough picture comes out stroke by stroke.
   const sc = VP.Doodle.scene(seed)      sc.feed(word, {loud}) -> {kind: 'thing' | 'mod' | null, name}      sc.finish()
   VP.Doodle.draw(ctx, W, sc, dt)        paints the scene on a W x W paper; call it every frame (it runs the clock)
   A glyph is a function of a pen D that draws a few strokes in a unit box (-1..1, y down). The pen hands each stroke
   its own slice of the glyph's progress, so a glyph appears stroke by stroke. Marks (flames, a spill, a loop arrow)
   are glyphs too, drawn over the thing they belong to. */
(function () {
'use strict';
const {clamp, lerp} = Kit, VP = window.VP = window.VP || {};
/* quiet look: ink lines only. what used to be colour is a grey wash (YEL, PINK) or a grey line (SKY) */
const INK = Kit.C.ink, YEL = Kit.C.line, PINK = Kit.C.line, SKY = Kit.C.ink3, TAU = Math.PI * 2;
const G = {}, M = {}, WORDS = {}, MODS = {}, AHEAD = new Set();     /* glyphs, marks, word -> glyph name, word -> mark, marks that wait for their thing */

// ---- the pen: unit coordinates in, wobbly strokes out, one slice of progress per stroke ----
function makePen() {
  const D = {R: null, ctx: null, s: 1, p: 1, n: 1, i: 0, dry: false, fx: 1};
  const X = v => v * D.s * D.fx, Y = v => v * D.s;
  const next = () => { const k = D.i++; return D.dry ? 0 : clamp(D.p * D.n - k, 0, 1); };
  D.line = (x1, y1, x2, y2, st) => { const p = next(); if (!D.dry) D.R.line(X(x1), Y(y1), X(x2), Y(y2), p, st); };
  D.arc = (cx, cy, rx, ry, a0, a1, st) => { const p = next(); if (!D.dry) D.R.arc(X(cx), Y(cy), D.s * rx, D.s * ry, D.fx < 0 ? Math.PI - a0 : a0, D.fx < 0 ? Math.PI - a1 : a1, p, st); };
  D.circle = (cx, cy, r, st) => { const p = next(); if (!D.dry) D.R.circle(X(cx), Y(cy), D.s * r, p, st); };
  D.poly = (pts, closed, st) => { const p = next(); if (!D.dry) D.R.poly(pts.map(q => [X(q[0]), Y(q[1])]), closed, p, st); };
  /* ink dots (eyes, pepperoni): they pop in on their turn */
  D.dots = (list, r = .06, color = INK) => { const p = next(); if (D.dry || p <= 0) return; const c = D.ctx; c.save(); c.fillStyle = color; for (const q of list) { c.beginPath(); c.arc(X(q[0]), Y(q[1]), Math.max(.6, D.s * r * (.4 + .6 * p)), 0, TAU); c.fill(); } c.restore(); };
  /* a flat colour accent under the outline that follows it */
  D.tint = (pts, color) => { const p = next(); if (D.dry || p <= 0) return; const c = D.ctx; c.save(); c.globalAlpha = p; D.R.fill(pts.map(q => [X(q[0]), Y(q[1])]), color); c.restore(); };
  D.skip = (k = 1) => { for (let j = 0; j < k; j++) next(); };
  return D;
}
const pen = makePen(), counts = {};
function strokes(key, fn, a) { if (counts[key] == null) { pen.dry = true; pen.i = 0; fn(pen, a || {}); counts[key] = Math.max(1, pen.i); pen.dry = false; } return counts[key]; }
/* run one glyph or mark with progress p at the current transform */
function run(key, fn, p, a) { pen.n = strokes(key, fn, a); pen.p = p; pen.i = 0; fn(pen, a || {}); }

// ---- the vocabulary is filled in below and in doodle2.js ----
const def = VP.glyph = (name, words, fn, o) => { G[name] = Object.assign({fn, name}, o); for (const w of (name + ' ' + (words || '')).split(/\s+/)) if (w) WORDS[w] = name; };
const mark = VP.mark = (name, words, fn, o) => { M[name] = Object.assign({fn, name}, o); for (let w of (words || '').split(/\s+/)) if (w) { if (w[0] === '>') { w = w.slice(1); AHEAD.add(w); } MODS[w] = name; } };

// ---- where things sit on the paper: centre x, centre y, half size (all in paper widths) ----
const SLOTS = {
  1: [[.5, .57, .3]],
  2: [[.27, .56, .225], [.73, .58, .21]],
  3: [[.26, .36, .19], [.74, .38, .18], [.5, .78, .175]],
  4: [[.26, .33, .17], [.74, .33, .165], [.26, .77, .16], [.74, .77, .155]],
  5: [[.19, .32, .14], [.5, .3, .135], [.81, .32, .13], [.33, .77, .14], [.68, .77, .135]],
};
const STOP = new Set('the a an and or but so to of in on at is was it its that this then with for from up out over just like really very whole all some got get had has have did do does be been am are were will would again'.split(' '));
const norm = w => String(w).toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9':]/g, '');
const stem = w => WORDS[w] || MODS[w] ? w : [w.replace(/'s$/, ''), w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ies$/, 'y')].find(x => WORDS[x] || MODS[x])
  || [w.replace(/ed$/, ''), w.replace(/d$/, ''), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/(.)\1ing$/, '$1'), w.replace(/(.)\1ed$/, '$1')].find(x => MODS[x]) || w;

function scene(seed = 1) {
  const rnd = Kit.rng(seed * 7919 + 13);
  const sc = {seed, now: 0, glyphs: [], pending: null, words: [], unknown: 0, heard: 0, loud: 0};
  const place = () => {
    const n = sc.glyphs.length + (sc.pending ? 1 : 0), slots = SLOTS[clamp(n, 1, 5)];
    sc.glyphs.forEach((g, i) => { const s = slots[Math.min(i, slots.length - 1)]; g.x.to = s[0] + g.jx; g.y.to = s[1] + g.jy; g.s.to = s[2]; if (g.fresh) { g.x.set(g.x.to); g.y.set(g.y.to); g.s.set(g.s.to); g.fresh = false; } });
    if (sc.pending) { const s = slots[Math.min(n - 1, slots.length - 1)]; sc.pending.x = s[0]; sc.pending.y = s[1]; sc.pending.s = s[2]; }
  };
  const add = (name, a) => {
    const sp = () => Kit.spring(0, {k: 150, d: 17});
    const g = {name, a: a || {}, born: sc.now, seed: Math.floor(rnd() * 1e5), jx: (rnd() - .5) * .03, jy: (rnd() - .5) * .04, rot: (rnd() - .5) * .12, x: sp(), y: sp(), s: sp(),
      tilt: Kit.spring(0, {k: 90, d: 14}), pop: Kit.spring(0, {k: 300, d: 24}), marks: [], loud: sc.loud, loudAt: sc.now + .3, fresh: true};
    sc.glyphs.push(g); place(); return g;
  };
  const shout = g => { if (sc.loud > .7 && g.loud <= .7) { g.loud = sc.loud; g.loudAt = sc.now; } };
  const attach = (g, name, born, loud = sc.loud) => {             /* a mark keeps the loudness of the word that named it, and a loud one shouts at its thing */
    if (g.marks.some(m => m.name === name)) { g.pop.vel += 5; return; }
    g.marks.push({name, born: born ?? sc.now, loud}); const mk = M[name]; if (loud > .7 && g.loud <= .7) { g.loud = loud; g.loudAt = sc.now + .2; }
    if (mk.tilt) { g.dir = g.x.to > .5 ? -1 : 1; g.tilt.to = mk.tilt * g.dir; g.a.down = true; }
    g.pop.vel += 4;
  };
  const settle = () => {                    /* a mark that waited for its thing and never got one lands on the last thing */
    const pd = sc.pending; if (!pd) return; sc.pending = null; if (pd.name === 'x' && !sc.glyphs.length) { place(); return; }
    const g = (M[pd.name].feel && sc.glyphs.slice().reverse().find(x => G[x.name].alive)) || sc.glyphs[sc.glyphs.length - 1] || add('scribble'); attach(g, pd.name, undefined, pd.loud); place();
  };
  sc.feed = (raw, o = {}) => {
    const w0 = norm(raw); if (!w0) return {kind: null}; sc.heard++; if (o.loud != null) sc.loud = o.loud;
    const prev = sc.prev || ''; sc.prev = w0;
    /* an hour sets the clock: "6pm", "6:30", or a bare number after "at" */
    let hr = w0.match(/^(1[0-2]|0?[1-9])(:[0-5]\d)?(am|pm)?$/);
    if (hr && !hr[2] && !hr[3] && !/^(at|by|till|until|around|before|after|like)$/.test(prev) && !sc.glyphs.some(x => x.name === 'clock')) hr = null;
    if (hr && G.clock) { let g = sc.glyphs.find(x => x.name === 'clock'); if (!g && sc.glyphs.length < 5) g = add('clock'); if (g) { g.a.hour = +hr[1]; g.pop.vel += 6; shout(g); if (sc.pending) { attach(g, sc.pending.name, sc.pending.born, sc.pending.loud); sc.pending = null; place(); } } sc.words.push(w0); return {kind: 'thing', name: 'clock'}; }
    const w = stem(w0), broke = w0 === 'broke' && /^(i'm|im|am|so|totally|flat|we're|still)$/.test(prev);       /* "i'm broke" is about money, "i broke my phone" is not */
    const name = broke ? 'money' : WORDS[w], mod = MODS[w];
    if (name) {
      let g = sc.glyphs.find(x => x.name === name);
      if (g) { g.pop.vel += 6; shout(g); } else if (sc.glyphs.length < 5) g = add(name); else return {kind: null};
      if (sc.pending) { attach(g, sc.pending.name, sc.pending.born, sc.pending.loud); sc.pending = null; place(); }
      if (!sc.words.includes(w0)) sc.words.push(w0); return {kind: 'thing', name};
    }
    if (mod === 'x' && w0 === 'no' && /^(oh|uh|hell|omg|nope)$/.test(prev)) return {kind: null};                 /* "oh no" is not a no */
    if (mod) {
      const last = sc.glyphs[sc.glyphs.length - 1], who = M[mod].feel && (sc.glyphs.slice().reverse().find(x => G[x.name].alive) || (sc.glyphs.length < 5 && G.person ? add('person') : null));
      if (sc.pending) settle();
      if (AHEAD.has(w) && sc.glyphs.length < 5) { sc.pending = {name: mod, born: sc.now, left: 3, x: .5, y: .5, s: .2, loud: sc.loud}; place(); }
      else attach(who || sc.glyphs[sc.glyphs.length - 1] || add(G.person ? 'person' : 'scribble'), mod);
      if (!sc.words.includes(w0)) sc.words.push(w0); return {kind: 'mod', name: mod};
    }
    if (/^(i|i'm|im|i've|i'd|my|me|we|our)$/.test(w0)) { if (!sc.glyphs.length && !sc.pending && G.person) { add('person'); return {kind: 'thing', name: 'person'}; } return {kind: null}; }
    if (STOP.has(w0)) return {kind: null};
    if (sc.pending && --sc.pending.left <= 0) settle();
    if (w0.length >= 5 && ++sc.unknown % 4 === 0 && sc.glyphs.length < 5) { add('scribble'); return {kind: 'thing', name: 'scribble'}; }
    return {kind: null};
  };
  sc.finish = () => { settle(); if (!sc.glyphs.length) { add('scribble').a.what = true; sc.blank = !sc.heard; } return sc; };   /* words but nothing to draw: a mystery. no words: blank */
  sc.unblank = () => { sc.glyphs.length = 0; sc.blank = false; place(); };
  sc.skip = (t = 5) => { sc.now += t; for (const g of sc.glyphs) { g.x.set(g.x.to); g.y.set(g.y.to); g.s.set(g.s.to); g.tilt.set(g.tilt.to); g.pop.set(0); } return sc; };
  return sc;
}

// ---- paint: every thing with its marks, boiling ----
const DUR = .5, MDUR = .4;
function draw(ctx, W, sc, dt = 0, o = {}) {
  sc.now += dt; const boil = o.still ? 0 : Math.floor(sc.now / .15), R = Kit.rough(ctx, {color: o.ink || INK});
  pen.R = R; pen.ctx = ctx;
  const style = loud => { R.width = W * .0155 * (.84 + .5 * loud) * (o.thick || 1); R.wobble = W * .0058 * (.55 + 1.15 * loud); };
  for (const g of sc.glyphs) {
    g.x.step(dt); g.y.step(dt); g.s.step(dt); g.tilt.step(dt); g.pop.step(dt);
    const gl = G[g.name] || G.scribble, dur = clamp(strokes(g.name, gl.fn, g.a) * .07, .32, .62), p = clamp((sc.now - g.born) / dur, 0, 1), s = g.s.v * W * (1 + clamp(g.pop.v, -.25, .4) * .35);
    ctx.save(); ctx.translate(g.x.v * W, g.y.v * W);
    ctx.save(); ctx.rotate(g.rot + g.tilt.v); style(g.loud); R.begin(g.seed + boil * 31); pen.s = s; pen.fx = 1; run(g.name, gl.fn, p, g.a); ctx.restore();
    g.marks.forEach((m, k) => { const mk = M[m.name]; style(m.loud); R.begin(g.seed + 977 * (k + 1) + boil * 17); pen.s = s; pen.fx = mk.nofx ? 1 : g.dir || (g.x.v > .6 ? -1 : 1); run('m:' + m.name, mk.fn, clamp((sc.now - m.born) / MDUR, 0, 1), {wet: gl.wet, alive: gl.alive}); });
    if (g.loud > .7 && M.loud) { style(g.loud); R.begin(g.seed + 5 + boil * 13); pen.s = s; pen.fx = g.dir || (g.x.v > .6 ? 1 : -1); run('m:loud', M.loud.fn, clamp((sc.now - g.loudAt) / .25, 0, 1)); }
    ctx.restore();
  }
  const pd = sc.pending;
  if (pd) { ctx.save(); ctx.translate(pd.x * W, pd.y * W); style(pd.loud); R.begin(sc.seed + 4242 + boil * 17); pen.s = pd.s * W; pen.fx = pd.x > .5 ? -1 : 1; run('m:' + pd.name, M[pd.name].fn, clamp((sc.now - pd.born) / MDUR, 0, 1), {ghost: true}); ctx.restore(); }
}
VP.Doodle = {scene, draw, G, M, WORDS, MODS, INK, YEL, PINK, SKY, norm, stem};
})();

/* ---------- the first eight: six things and two marks that the three sample lines need ---------- */
(function () {
'use strict';
const VP = window.VP, {glyph, mark} = VP, {YEL, SKY, INK} = VP.Doodle, PI = Math.PI, TAU = PI * 2;

glyph('cat', 'kitten kitty', D => {
  D.circle(0, -.34, .4);
  D.poly([[-.37, -.5], [-.36, -.98], [-.1, -.72]]);
  D.poly([[.1, -.72], [.36, -.98], [.37, -.5]]);
  D.poly([[-.26, .02], [-.45, .45], [-.47, .93], [.47, .93], [.45, .45], [.26, .02]]);
  D.arc(.62, .6, .26, .34, PI * .5, -PI * .6);
  D.dots([[-.15, -.4], [.15, -.4]], .055);
  D.poly([[-.13, -.2], [-.05, -.13], [0, -.23], [.05, -.13], [.13, -.2]]);
  D.line(-.22, -.24, -.7, -.34); D.line(-.22, -.17, -.68, -.1);
  D.line(.22, -.24, .7, -.34); D.line(.22, -.17, .68, -.1);
}, {alive: true});

glyph('cup', 'coffee tea drink glass water mug latte thing vase', (D, a) => {
  D.arc(-.08, -.42, .5, .13, 0, TAU);
  D.poly([[-.58, -.4], [-.46, .74], [.3, .74], [.42, -.4]]);
  D.arc(.38, .12, .3, .3, -PI * .5, PI * .5);
  if (a.down) D.skip(2); else { D.poly([[-.24, -.68], [-.33, -.84], [-.17, -1], [-.26, -1.16]]); D.poly([[.1, -.68], [.01, -.84], [.17, -1], [.08, -1.16]]); }
}, {wet: true});

glyph('pizza', 'slice', D => {
  D.poly([[-.7, -.44], [0, .98], [.7, -.44]]);
  D.arc(0, -.5, .76, .2, PI, TAU);
  D.arc(0, -.52, .66, .1, .05, PI - .05);
  D.circle(-.24, -.1, .13); D.circle(.2, -.02, .12); D.circle(-.03, .4, .11);
  D.dots([[.02, -.2], [-.3, .22], [.22, .3]], .03);
});

glyph('person', 'he she guy girl man woman someone dude him her they', D => {
  D.circle(0, -.56, .33);
  D.line(0, -.23, 0, .32);
  D.poly([[-.48, .08], [0, -.1], [.48, .08]]);
  D.poly([[-.34, .96], [0, .32], [.34, .96]]);
  D.dots([[-.12, -.6], [.12, -.6]], .05);
  D.arc(0, -.48, .12, .07, .2, PI - .2);
}, {alive: true});

glyph('boss', 'teacher manager professor landlord fired doctor dentist', D => {
  D.circle(0, -.6, .32);
  D.poly([[-.24, -.78], [0, -.64], [.24, -.78]]);
  D.dots([[-.12, -.56], [.12, -.56]], .05);
  D.line(-.1, -.4, .1, -.4);
  D.poly([[-.4, -.28], [.4, -.28], [.35, .4], [-.35, .4]], true);
  D.tint([[0, -.28], [-.12, -.02], [0, .22], [.12, -.02]], VP.Doodle.INK);
  D.poly([[-.4, -.2], [-.7, .08], [-.37, .2]]); D.poly([[.4, -.2], [.7, .08], [.37, .2]]);
  D.line(-.17, .4, -.22, .96); D.line(.17, .4, .22, .96);
}, {alive: true});

glyph('clock', 'late time meeting deadline friday monday oclock hour hours alarm early overtime minutes', (D, a) => {
  const hr = a.hour ?? 10; a.hh = a.hh == null ? hr : a.hh + (hr - a.hh) * .16;
  const ha = a.hh / 12 * TAU - PI / 2, ma = a.hour == null ? TAU * 10 / 60 - PI / 2 : -PI / 2;
  D.circle(0, .04, .78);
  D.arc(-.52, -.74, .2, .16, PI, TAU); D.arc(.52, -.74, .2, .16, PI, TAU);
  D.line(0, -.74, 0, -.6); D.line(.78, .04, .64, .04); D.line(0, .82, 0, .68); D.line(-.78, .04, -.64, .04);
  D.line(0, .04, Math.cos(ha) * .4, .04 + Math.sin(ha) * .4); D.line(0, .04, Math.cos(ma) * .58, .04 + Math.sin(ma) * .58);
  D.dots([[0, .04]], .07);
});

glyph('scribble', '', (D, a) => {
  const pts = []; for (let i = 0; i <= 56; i++) { const t = i / 56, an = t * TAU * 3.3 + .4, r = .22 + .5 * Math.abs(Math.sin(t * PI * 2.3 + .7)); pts.push([Math.cos(an) * r * 1.15, .12 + Math.sin(an) * r * .8]); }
  D.poly(pts);
  if (!a.what) return D.skip(9);
  for (const x of [-.66, 0, .66]) { const y = x ? -.92 : -1.12; D.arc(x, y, .15, .15, PI, PI * 2.6); D.line(x + .02, y + .14, x + .02, y + .3); D.dots([[x + .02, y + .46]], .045); }
});

/* knocked over: the thing tips about 70 degrees, something comes out of it, and a bang star */
mark('knock', '>knocked >spilled >spilt >dropped >broke >smashed >crashed fell tripped broken slipped', (D, a) => {
  const star = []; for (let i = 0; i < 14; i++) { const r = i % 2 ? .13 : .3, t = i / 14 * TAU; star.push([-.86 + Math.cos(t) * r, -.82 + Math.sin(t) * r]); }
  D.poly(star, true);
  if (a.ghost) return D.skip(4);
  if (a.wet) { const pud = []; for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; pud.push([1.02 + Math.cos(t) * .56, .95 + Math.sin(t) * .13]); }
    D.poly([[.5, .26], [.62, .56], [.7, .86]]); D.tint(pud, SKY); D.poly(pud, true); D.line(1.3, .62, 1.42, .5); }
  else if (a.alive) { D.arc(.2, -.9, .2, .12, 0, TAU * 1.4); D.line(.62, -.7, .78, -.86); D.line(-.2, -1.02, -.26, -1.2); D.skip(1); }
  else { D.poly([[-.3, -.5], [.02, -.12], [-.14, .06], [.16, .44]]); D.line(.5, -.6, .7, -.78); D.line(.62, -.38, .86, -.46); D.skip(1); }
}, {tilt: 1.22});

/* burnt: three tongues of flame licking up from its top, and a curl of smoke */
const flame = (x, b, hh, w) => [[x - w, b], [x - w * 1.25, b - hh * .3], [x - w * .62, b - hh * .52], [x - w * .3, b - hh * .82], [x + w * .22, b - hh], [x + w * .2, b - hh * .7], [x + w * .8, b - hh * .46], [x + w * 1.2, b - hh * .24], [x + w, b]];
mark('burn', '>burnt >burned >burn >burning fire flames', D => {
  for (const [x, hh, w] of [[-.46, .66, .22], [.5, .52, .2], [.02, .98, .3]]) { const f = flame(x, -.74, hh, w); D.tint(f, YEL); D.poly(f); }
  D.poly([[-.06, -.86], [-.12, -1.06], [.06, -1.28], [.14, -1.04], [.08, -.86]]);
  D.poly([[.7, -1.3], [.58, -1.46], [.78, -1.6], [.66, -1.76]]);
});

/* again: a loop arrow beside it */
mark('again', 'again always every', D => {
  const head = [[.9, -.67], [1.17, -.61], [1.07, -.35]];
  D.arc(1.16, -.2, .36, .36, -.6, 4.2);
  D.tint(head, INK); D.poly(head, true);
});

/* said loudly: two exclamation marks */
mark('loud', '', D => {
  D.line(.88, -1.2, .9, -.78); D.line(1.08, -1.24, 1.08, -.8);
  D.dots([[.9, -.6], [1.08, -.62]], .05);
});
})();

/* voice-polaroid / doodle2.js: more things to draw. Each is a few strokes in a unit box (-1..1, y down).
   glyph(name, 'other words that mean it', pen => {...}, {wet, alive})   wet things spill, alive things get dizzy. */
(function () {
'use strict';
const VP = window.VP, {glyph} = VP, {INK, YEL, PINK, SKY} = VP.Doodle, PI = Math.PI, TAU = PI * 2, cos = Math.cos, sin = Math.sin;
const oval = VP.oval = (cx, cy, rx, ry, n = 12) => Array.from({length: n}, (_, i) => [cx + cos(i / n * TAU) * rx, cy + sin(i / n * TAU) * ry]);

glyph('dog', 'puppy doggo', D => {
  D.circle(0, -.36, .38);
  D.arc(-.47, -.28, .15, .32, 0, TAU); D.arc(.47, -.28, .15, .32, 0, TAU);
  D.poly([[-.26, 0], [-.43, .45], [-.45, .93], [.45, .93], [.43, .45], [.26, 0]]);
  D.poly([[.45, .8], [.74, .56], [.82, .18]]);
  D.dots([[-.14, -.46], [.14, -.46]], .05); D.dots([[0, -.3]], .085);
  D.poly([[-.15, -.2], [-.05, -.13], [0, -.22], [.05, -.13], [.15, -.2]]);
  D.tint([[-.06, -.13], [.06, -.13], [.05, .04], [-.05, .04]], PINK);
}, {alive: true});

glyph('runner', 'run running ran rush rushed rushing hurry gym jog jogging race marathon chase chased chasing sprint sprinted', D => {
  D.circle(.32, -.64, .25);
  D.line(.22, -.4, -.06, .22);
  D.poly([[.62, -.42], [.46, -.1], [.14, -.26], [-.24, -.24], [-.42, .04]]);
  D.poly([[.3, .92], [.38, .4], [-.06, .22], [-.4, .52], [-.82, .4]]);
  D.line(-.98, -.52, -.5, -.52); D.line(-1.04, -.2, -.62, -.2); D.line(-.98, .12, -.66, .12);
}, {alive: true});

glyph('family', 'mom mum mother dad father sister brother roommate friend friends girlfriend boyfriend wife husband neighbor neighbour kid kids grandma grandpa aunt uncle cousin', D => {
  D.circle(0, -.56, .33);
  D.poly([[-.36, -.4], [-.42, -.8], [-.2, -.98], [.2, -.98], [.42, -.8], [.36, -.4]]);
  D.line(-.38, -.46, -.46, -.06); D.line(.38, -.46, .46, -.06);
  D.line(0, -.23, 0, .32);
  D.poly([[-.48, .1], [0, -.08], [.48, .1]]);
  D.poly([[-.34, .96], [0, .32], [.34, .96]]);
  D.dots([[-.12, -.58], [.12, -.58]], .05);
  D.arc(0, -.46, .12, .07, .2, PI - .2);
}, {alive: true});

glyph('baby', 'babies toddler newborn', D => {
  D.circle(0, -.3, .5);
  D.arc(.04, -.88, .1, .1, PI * .5, PI * 2.6);
  D.dots([[-.19, -.36], [.19, -.36]], .055);
  D.circle(0, -.1, .1);
  D.arc(0, .52, .4, .4, -PI * .12, PI * 1.12);
  D.line(-.36, .42, -.68, .24); D.line(.36, .42, .68, .24);
}, {alive: true});

glyph('phone', 'call called calling text texted texting message dm iphone screen', D => {
  D.poly([[-.42, -.9], [.42, -.9], [.44, .9], [-.44, .9]], true);
  D.line(-.14, -.75, .14, -.75);
  D.poly([[-.31, -.6], [.31, -.6], [.31, .56], [-.31, .56]], true);
  D.circle(0, .73, .07);
});

glyph('laptop', 'computer keyboard email zoom work working slack job office interview', D => {
  D.poly([[-.62, -.68], [.62, -.68], [.62, .2], [-.62, .2]], true);
  D.poly([[-.62, .2], [-.92, .68], [.92, .68], [.62, .2]]);
  D.line(-.56, .36, .56, .36); D.line(-.68, .52, .68, .52);
});

glyph('pan', 'cook cooking cooked dinner food lunch breakfast kitchen stove eggs egg toast pasta rice soup meal', D => {
  D.circle(-.22, .1, .64);
  D.poly([[.4, 0], [1, -.08], [1.02, .16], [.42, .2]]);
  D.arc(-.22, .12, .36, .28, 0, TAU);
  D.tint(oval(-.2, .1, .13, .13), YEL); D.circle(-.2, .1, .13);
});

glyph('bed', 'sleep sleeping slept asleep nap tired exhausted overslept bedtime insomnia woke', D => {
  D.line(-.9, -.4, -.9, .86);
  D.poly([[-.9, .24], [.9, .24], [.9, .86]]);
  D.line(-.9, .58, .9, .58);
  D.arc(-.56, .12, .25, .13, 0, TAU);
  D.arc(.24, .24, .58, .36, PI, TAU);
  D.poly([[.06, -.5], [.34, -.5], [.06, -.22], [.34, -.22]]);
  D.poly([[.48, -.86], [.7, -.86], [.48, -.64], [.7, -.64]]);
  D.poly([[.8, -1.14], [.96, -1.14], [.8, -.98], [.96, -.98]]);
});

glyph('rain', 'raining rained rainy wet storm soaked umbrella weather drizzle pouring', D => {
  D.poly([[-.62, -.04], [-.84, -.24], [-.66, -.52], [-.42, -.5], [-.3, -.8], [0, -.9], [.28, -.76], [.38, -.5], [.64, -.54], [.84, -.3], [.66, -.04]], true);
  D.line(-.44, .2, -.58, .56); D.line(-.08, .2, -.22, .56, {color: SKY}); D.line(.26, .2, .12, .56); D.line(.58, .2, .44, .56, {color: SKY});
  D.line(-.26, .66, -.36, .92, {color: SKY}); D.line(.12, .66, .02, .92);
}, {wet: true});

glyph('sun', 'hot sunny summer heat sweating sweat heatwave', D => {
  D.tint(oval(0, 0, .42, .42), YEL); D.circle(0, 0, .42);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; D.line(cos(a) * .6, sin(a) * .6, cos(a) * .9, sin(a) * .9); }
});

glyph('car', 'uber drive driving drove taxi lyft traffic parking parked cab', D => {
  D.poly([[-.56, .36], [-.92, .34], [-.88, -.02], [-.5, -.08], [-.3, -.52], [.34, -.52], [.56, -.08], [.9, 0], [.92, .34], [.56, .36]]);
  D.line(-.26, .36, .26, .36);
  D.circle(-.5, .4, .2); D.circle(.5, .4, .2);
  D.poly([[-.36, -.12], [-.22, -.4], [.26, -.4], [.4, -.12]], true);
});

glyph('bus', 'train subway metro commute tram', D => {
  D.poly([[-.94, -.52], [.94, -.52], [.94, .4], [-.94, .4]], true);
  D.poly([[-.78, -.34], [-.4, -.34], [-.4, 0], [-.78, 0]], true); D.poly([[-.26, -.34], [.12, -.34], [.12, 0], [-.26, 0]], true);
  D.poly([[.3, .4], [.3, -.34], [.74, -.34], [.74, .4]]);
  D.circle(-.54, .46, .19); D.circle(.02, .46, .19);
});

glyph('bike', 'bicycle cycling cycle scooter biking', D => {
  D.circle(-.56, .42, .36); D.circle(.56, .42, .36);
  D.poly([[-.56, .42], [-.2, -.22], [.36, -.22], [.02, .42]], true);
  D.poly([[.56, .42], [.36, -.22], [.3, -.52], [.52, -.58]]);
  D.poly([[-.2, -.22], [-.26, -.44], [-.42, -.44], [-.1, -.44]]);
});

glyph('plane', 'flight airport flying flew fly travel trip airplane vacation holiday', D => {
  D.poly([[-.9, .1], [-.5, -.16], [.5, -.2], [.92, .02], [.5, .22], [-.6, .24]], true);
  D.poly([[-.06, .04], [-.5, .74], [-.2, .74], [.32, .06]]);
  D.poly([[-.84, .06], [-1, -.52], [-.78, -.52], [-.54, -.14]]);
  D.dots([[.08, -.04], [.3, -.04], [.52, -.02]], .045);
});

glyph('house', 'home apartment flat place building room window roof', D => {
  D.poly([[-.66, -.1], [-.66, .9], [.66, .9], [.66, -.1]]);
  D.poly([[-.88, -.04], [0, -.88], [.88, -.04]]);
  D.poly([[-.16, .9], [-.16, .36], [.16, .36], [.16, .9]]);
  D.poly([[.3, .1], [.54, .1], [.54, .34], [.3, .34]], true);
});
})();

/* voice-polaroid / doodle3.js: the rest of the things, and the marks that change a thing (an X, tears, steam, ha ha). */
(function () {
'use strict';
const VP = window.VP, {glyph, mark, oval} = VP, {INK, YEL, PINK, SKY} = VP.Doodle, PI = Math.PI, TAU = PI * 2, cos = Math.cos, sin = Math.sin;

glyph('key', 'keys door locked lock lockout', D => {
  D.circle(-.52, 0, .36); D.circle(-.6, 0, .1);
  D.line(-.16, 0, .92, 0);
  D.line(.52, 0, .52, .3); D.line(.78, 0, .78, .24);
});

glyph('money', 'rent paid pay paying expensive cash dollars bill bills bank salary price cost fee bucks tip ticket', D => {
  D.poly([[-.9, -.46], [.9, -.46], [.9, .46], [-.9, .46]], true);
  D.circle(0, 0, .31);
  D.poly([[.13, -.15], [-.08, -.19], [-.13, -.04], [.11, .04], [.09, .19], [-.13, .16]]);
  D.line(0, -.25, 0, .25);
  D.dots([[-.66, 0], [.66, 0]], .05);
});

glyph('book', 'exam test homework class school study studying essay lecture reading read library quiz finals midterm', D => {
  D.poly([[0, -.5], [-.3, -.62], [-.88, -.52], [-.88, .56], [-.3, .46], [0, .6]]);
  D.poly([[0, -.5], [.3, -.62], [.88, -.52], [.88, .56], [.3, .46], [0, .6]]);
  D.line(0, -.5, 0, .6);
  D.line(-.68, -.24, -.2, -.3); D.line(-.68, .04, -.2, -.02); D.line(.2, -.3, .68, -.24); D.line(.2, -.02, .68, .04);
});

glyph('heart', 'love loves loved crush date dating kiss kissed ex valentine', D => {
  const hp = [[0, .82], [-.7, .12], [-.84, -.36], [-.54, -.72], [-.16, -.62], [0, -.34], [.16, -.62], [.54, -.72], [.84, -.36], [.7, .12]];
  D.tint(hp, PINK); D.poly(hp, true);
});

glyph('ghost', 'haunted scary spooky boo', D => {
  D.poly([[-.6, .66], [-.6, -.2], [-.42, -.7], [0, -.9], [.42, -.7], [.6, -.2], [.6, .9], [.36, .66], [.12, .9], [-.12, .66], [-.36, .9]], true);
  D.dots([[-.2, -.3], [.2, -.3]], .08);
  D.arc(0, .08, .12, .16, 0, TAU);
}, {alive: true});

glyph('poop', 'shit crap pooped poo', D => {
  D.arc(0, .62, .74, .26, 0, TAU); D.arc(0, .2, .5, .24, 0, TAU); D.arc(0, -.18, .3, .2, 0, TAU);
  D.poly([[-.12, -.36], [.04, -.76], [.14, -.38]]);
  D.dots([[-.16, .16], [.16, .16]], .05);
  D.poly([[-.66, -.4], [-.78, -.58], [-.62, -.74]]); D.poly([[.66, -.4], [.78, -.58], [.62, -.74]]);
});

glyph('bug', 'spider cockroach roach mosquito ant bugs insect bee wasp moth', D => {
  D.arc(0, .16, .4, .52, 0, TAU);
  D.circle(0, -.56, .22);
  D.line(-.1, -.76, -.3, -1.02); D.line(.1, -.76, .3, -1.02);
  for (const y of [-.1, .2, .5]) { D.poly([[-.36, y], [-.7, y - .14], [-.9, y + .08]]); D.poly([[.36, y], [.7, y - .14], [.9, y + .08]]); }
}, {alive: true});

glyph('fish', 'sushi fishing salmon tuna', D => {
  D.arc(-.14, 0, .62, .4, 0, TAU);
  D.poly([[.44, 0], [.92, -.4], [.92, .4]], true);
  D.dots([[-.44, -.08]], .06);
  D.arc(-.12, 0, .2, .3, -PI * .4, PI * .4);
  D.circle(-.92, -.5, .07); D.circle(-.78, -.78, .05);
}, {alive: true});

glyph('plant', 'tree flower flowers plants garden leaf cactus', D => {
  D.poly([[-.42, .3], [-.3, .92], [.3, .92], [.42, .3]], true);
  D.line(0, .3, 0, -.36);
  D.arc(-.28, .02, .27, .13, 0, TAU); D.arc(.28, -.12, .27, .13, 0, TAU);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2; D.circle(cos(a) * .25, -.62 + sin(a) * .25, .13); }
  D.tint(oval(0, -.62, .12, .12), YEL);
});

glyph('cake', 'birthday bday party candle cupcake', D => {
  D.poly([[-.76, .9], [-.76, .2], [.76, .2], [.76, .9]], true);
  D.poly([[-.76, .44], [-.5, .62], [-.24, .42], [0, .62], [.24, .42], [.5, .62], [.76, .44]]);
  D.poly([[-.46, .2], [-.46, -.2], [.46, -.2], [.46, .2]]);
  D.line(0, -.2, 0, -.56);
  const f = [[0, -.94], [-.11, -.72], [0, -.58], [.11, -.72]]; D.tint(f, YEL); D.poly(f, true);
});

glyph('bottle', 'beer wine drunk drinks drinking bar vodka hangover hungover shots tequila', D => {
  D.poly([[-.12, -.95], [-.12, -.5], [-.36, -.16], [-.36, .9], [.36, .9], [.36, -.16], [.12, -.5], [.12, -.95]], true);
  D.line(-.36, .1, .36, .1); D.line(-.36, .56, .36, .56);
  D.circle(.64, -.6, .08); D.circle(.8, -.88, .06);
}, {wet: true});

glyph('shower', 'bath showering bathroom washing bathtub', D => {
  D.poly([[-.72, .95], [-.72, -.82], [-.1, -.82], [.08, -.62]]);
  D.poly([[-.16, -.42], [.5, -.7], [.58, -.52], [-.06, -.24]], true);
  D.line(-.02, -.1, -.14, .3); D.line(.2, -.2, .1, .22, {color: SKY}); D.line(.42, -.3, .36, .14); D.line(.62, -.4, .62, .06, {color: SKY});
  D.line(.0, .44, -.08, .8, {color: SKY}); D.line(.36, .34, .32, .72);
}, {wet: true});

glyph('shoe', 'shoes sneaker sneakers heel heels boots boot sock socks', D => {
  D.poly([[-.88, .5], [-.86, -.34], [-.42, -.34], [-.3, -.02], [.3, .12], [.8, .3], [.92, .5]], true);
  D.line(-.92, .64, .94, .64);
  D.line(-.3, -.04, -.08, -.22); D.line(-.06, .04, .16, -.14);
});

glyph('bag', 'shopping bags groceries store mall bought backpack suitcase luggage amazon package', D => {
  D.poly([[-.6, -.3], [-.72, .9], [.72, .9], [.6, -.3]], true);
  D.arc(-.2, -.3, .2, .42, PI, TAU); D.arc(.2, -.3, .2, .42, PI, TAU);
});

glyph('note', 'music song sing singing sang concert playlist karaoke dance dancing', D => {
  D.tint(oval(-.5, .62, .22, .16), INK); D.tint(oval(.4, .46, .22, .16), INK);
  D.line(-.3, .62, -.3, -.6); D.line(.6, .46, .6, -.76);
  D.line(-.3, -.6, .6, -.76); D.line(-.3, -.4, .6, -.56);
});

glyph('wifi', 'internet signal online offline connection router', D => {
  D.arc(0, .5, .92, .92, PI * 1.25, PI * 1.75); D.arc(0, .5, .62, .62, PI * 1.25, PI * 1.75); D.arc(0, .5, .32, .32, PI * 1.25, PI * 1.75);
  D.dots([[0, .5]], .09);
});

glyph('toilet', 'loo restroom pee plumber', D => {
  D.poly([[-.72, -.9], [-.2, -.9], [-.2, -.1], [-.72, -.1]], true);
  D.arc(.2, -.06, .56, .16, 0, TAU);
  D.poly([[-.3, 0], [-.14, .5], [.5, .5], [.72, .02]]);
  D.poly([[-.06, .5], [-.14, .92], [.5, .92], [.4, .5]]);
}, {wet: true});

/* ---- marks ---- */
mark('x', ">no >not >never >forgot >forget >can't >cant >cannot >lost >lose >without >missed >miss >didn't >didnt >don't >dont >won't >wont dead died gone missing stolen cancelled canceled", D => {
  const w = D.R ? D.R.width * 1.5 : 1;
  D.line(-.86, -.86, .86, .86, {width: w}); D.line(.86, -.86, -.86, .86, {width: w});
});
mark('tears', 'cry crying cried sad sobbing sobbed upset tears depressed', D => {
  for (const [x, y] of [[-.44, -.36], [.44, -.36], [-.62, .04], [.62, .04]]) { const t = [[x, y - .17], [x - .1, y + .04], [x, y + .14], [x + .1, y + .04]]; D.tint(t, SKY); D.poly(t, true); }
}, {feel: true});
mark('steam', 'angry mad furious annoyed pissed >hate >hates screaming yelling yelled screamed rage raging', D => {
  for (const x of [-.56, .56]) { D.poly([[x, -1], [x - .13, -1.14], [x + .1, -1.26], [x - .04, -1.42]]); D.circle(x + .06, -1.58, .1); }
}, {feel: true});
mark('haha', 'laugh laughing laughed lol funny haha lmao hilarious joke', D => {
  for (const [x, y, s] of [[-1.02, -1.4, .3], [.46, -1.52, .3]]) {
    D.line(x, y, x, y + s); D.line(x + s * .6, y, x + s * .6, y + s); D.line(x, y + s * .5, x + s * .6, y + s * .5);
    D.poly([[x + s * .9, y + s], [x + s * 1.25, y], [x + s * 1.6, y + s]]); D.line(x + s * 1.06, y + s * .62, x + s * 1.44, y + s * .62);
  }
}, {nofx: true, feel: true});
})();

/* ---- what the chat needs from it: a 200 x 172 paper instead of a square one ---- */
const D = window.VP.Doodle, ZH = [['person', /有人|别人|路人|陌生|朋友|同事/], ['family', /妈|爸|姐|妹|哥|弟/], ['boss', /老板|领导|老师|面试|上司/], ['cat', /猫/], ['dog', /狗/], ['dropped', /摔|掉|洒|打翻|吐/], ['burnt', /烧|糊了|着火/], ['phone', /手机|电话|微信|消息/], ['coffee', /咖啡|奶茶|水/], ['pizza', /披萨/], ['dinner', /外卖|吃|饭|面条|做菜/], ['toilet', /厕所|马桶|拉屎/], ['rain', /下雨|淋/], ['shower', /洗澡/], ['bus', /地铁|公交|火车|高铁/], ['bed', /睡|床|起/], ['key', /门|钥匙/], ['money', /钱|付款|工资/], ['heart', /前任|喜欢的人|约会|暗恋|分手/], ['laptop', /电脑|开会|会议|邮件/], ['fish', /鱼/], ['ghost', /鬼|吓/], ['cake', /蛋糕|生日/], ['clock', /迟到|闹钟/], ['book', /考试|作业|书|上课/], ['car', /车(?!厢)|打车/], ['bug', /虫|蟑螂|蜘蛛/], ['crying', /哭/], ['angry', /生气/]];
let seed = 1 + Math.floor(Math.random() * 900);
const Doodle = window.Doodle = {
  fresh: () => Object.assign(D.scene(seed++), {zh: new Set()}),
  /* one more word. all = everything said so far, for languages that do not split into words */
  hear(sc, word, all) { let hit = false; if (/[\u3400-\u9fff]/.test(all || word)) { for (const [w, r] of ZH) if (!sc.zh.has(w) && r.test(all || word)) { sc.zh.add(w); hit = !!sc.feed(w).kind || hit; } return hit; } return !!sc.feed(word, {loud: /[A-Z]{2,}|!/.test(word) ? .95 : .45}).kind; },
  /* a finished drawing from a few words */
  of(words) { const sc = Doodle.fresh(); (Array.isArray(words) ? words : words.split(' ')).forEach(w => Doodle.hear(sc, w)); return sc.finish().skip(); },
  known: w => { const x = D.stem(D.norm(w)); return !!(D.WORDS[x] || D.MODS[x]); },
  /* a new thing, drawn by Claude: any later line can use it */
  learn(word, fn, alive, sc) { const zh = /[\u3400-\u9fff]/.test(word), k = D.norm(word); if (zh ? ZH.some(z => z[2] === word) : !k || Doodle.known(word)) return false; const name = 'zz' + Object.keys(D.G).length; window.VP.glyph(name, zh ? '' : k, fn, {alive}); if (zh) ZH.push([name, new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), word]);
    if (sc) { Doodle.clean(sc); if (sc.zh && zh) sc.zh.add(name); sc.feed(name); } return true; },
  clean(sc) { for (let i = sc.glyphs.length; i--;) if (sc.glyphs[i].name === 'scribble') sc.glyphs.splice(i, 1); },
  things: sc => sc.glyphs.filter(g => g.name !== 'scribble').length,
  names: () => [...Object.keys(D.G).filter(n => !/^(scribble|zz\d+)$/.test(n)), 'knocked', 'burnt', 'no', 'crying', 'angry', 'laughing', 'again'],
  paint(cv, sc, dt = 0, thick = 1) { const c = cv.getContext('2d'), k = cv.width / 200; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k, 0, 0, k, 7 * k, -8 * k); D.draw(c, 186, sc, dt, {thick}); },
  canvas(cls) { const c = document.createElement('canvas'); c.width = 600; c.height = 516; c.className = cls || ''; return c; },
  /* a still copy, for the pieces a punch makes */
  still(sc) { const c = Doodle.canvas(); Doodle.paint(c, sc, 0, 1.15); return `url("${c.toDataURL()}")`; }
};
/* drawings in the chat keep wobbling a little, as his do */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (!calm) setInterval(() => { if (document.hidden) return; const seen = new Set(); for (const c of document.querySelectorAll('canvas.boil')) { if (!c.sc || !c.offsetParent) continue; if (!seen.has(c.sc)) { seen.add(c.sc); c.sc.now += .15; } Doodle.paint(c, c.sc, 0, 1.15); } }, 160);
})();
