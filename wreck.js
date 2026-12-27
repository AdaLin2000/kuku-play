/* One picture that can be wrecked, over and over, with four tools. Every hit lands where you tap, is louder and shakes
   harder than the one before, and stays. At 100 nothing is left. heal() puts it all back, and only a paid price calls it.
   The picture is 200 wide and h high; everything is drawn once on `art` and copied to every phone that shows it. */
{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, R = Math.random;
/* made of noise and mid tones: a phone speaker cannot play anything below about 300 Hz */
const SOUND = {
  bite: i => { noisy(.07, 3200, 900, .5 + i * .3); noisy(.12, 2200, 500, .6 + i * .3, .09); beep(900, 260, .12, .22, 'sawtooth', .08); },
  tear: i => { for (let n = 0; n < 6; n++) noisy(.05, 2400 + R() * 2600, 1500, .35 + i * .25, n * .035); noisy(.2, 4200, 900, .5 + i * .3, .2); },
  spill: i => { noisy(.4, 900, 2600, .4 + i * .2); [0, .07, .13, .22].forEach(d => beep(520 + R() * 300, 300, .08, .2, 'sine', d)); },
  punch: i => { noisy(.16, 1500, 350, .8 + i * .3); beep(420, 130, .16, .36, 'square'); for (let n = 0; n < 4; n++) beep(2400 + R() * 2600, 1800, .1, .1, 'triangle', .04 + n * .04); }};
const BUZZ = {bite: [25, 30, 60], tear: [15, 15, 15, 15, 15, 15, 70], spill: [60], punch: [90]};
window.TOOLS = [['bite', '🦷', 'Bite'], ['tear', '✋', 'Tear'], ['spill', '☕', 'Spill'], ['punch', '👊', 'Punch']];
/* how bad it is, and what it costs to undo */
window.RANK = d => d >= 100 ? 'TOTALLY WRECKED' : d >= 75 ? 'Monster' : d >= 50 ? 'Savage' : d >= 25 ? 'Ouch' : d ? 'Just a scratch' : 'Not a scratch';
window.OWES = d => d >= 100 ? 2 : d >= 40 ? 1 : 0;

window.Wreck = (c, img, h = 172) => {
  const art = make('canvas', {width: 600, height: h * 3}), x = art.getContext('2d'), on = [], full = h === 172;
  const photo = (q, a = 1) => { const k = Math.max(200 / img.naturalWidth, h / img.naturalHeight), w = img.naturalWidth * k, t = img.naturalHeight * k; q.save(); q.setTransform(3, 0, 0, 3, 0, 0); q.globalAlpha = a; q.globalCompositeOperation = 'source-over'; q.drawImage(img, (200 - w) / 2, (h - t) / 2, w, t); q.restore(); };
  const paint = () => on.forEach(cv => { const q = cv.getContext('2d'); q.clearRect(0, 0, 600, h * 3); q.drawImage(art, 0, 0); });
  const clean = document.createElement('canvas'); clean.width = 600; clean.height = h * 3; photo(clean.getContext('2d')); photo(x);
  const s = {dmg: 0, hits: 0, bits: [], used: new Set(), last: 0, views: []};
  /* a div on purpose: the switch that an iPhone can feel does nothing inside a real button */
  s.view = (w, label) => { const cv = make('canvas', {width: 600, height: h * 3, style: 'display:block;width:100%;border-radius:14px'}), el = make('div.wrk', {style: 'width:' + w}, cv); if (label) { el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', label); feel(el); } on.push(cv); s.views.push(el); paint(); return el; };
  s.at = (el, e) => { const r = el.getBoundingClientRect(); return e.detail || e.type !== 'keydown' ? [clamp((e.clientX - r.left) / r.width * 200, 4, 196), clamp((e.clientY - r.top) / r.height * h, 4, h - 4)] : [30 + R() * 140, 25 + R() * (h - 50)]; };
  const stroke = (p, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.stroke(p); };
  const DO = {
    bite(a, b) { biteOut(x, biteAt(a, b * (full ? 1 : 1), Math.floor(R() * 900))); },
    punch(a, b) { const P = new Path2D(), n = 13; for (let i = 0; i < n; i++) { const w = i / n * 6.283, r = i % 2 ? 9 + R() * 5 : 19 + R() * 9; P.lineTo(a + Math.cos(w) * r, b + Math.sin(w) * r); } P.closePath(); x.globalCompositeOperation = 'source-atop'; x.lineJoin = 'round';
      for (let i = 0; i < 10; i++) { const w = i / 10 * 6.283 + R() * .4, q = new Path2D(); let u = a, v = b; q.moveTo(u, v); for (let j = 0; j < 6; j++) { const z = w + (R() - .5) * .9; u += Math.cos(z) * 13; v += Math.sin(z) * 13; q.lineTo(u, v); } stroke(q, 2.4, 'rgba(20,8,50,.5)'); stroke(q, 1.1, '#fff'); } stroke(P, 3.4, '#fff'); x.globalCompositeOperation = 'destination-out'; x.fill(P); },
    /* one side slides away from the other, and the paper shows along the rip */
    tear(a) { const L = []; let w = clamp(a, 14, 186); for (let y = -2; y <= h + 4; y += 4) { L.push([w, y]); w = clamp(w + (R() - .5) * 9, 8, 192); } const was = document.createElement('canvas'); was.width = 600; was.height = h * 3; was.getContext('2d').drawImage(art, 0, 0); x.clearRect(0, 0, 200, h); const d = R() < .5 ? 1 : -1;
      for (const k of [-1, 1]) { const P = new Path2D(); P.moveTo(k < 0 ? -40 : 240, -40); L.forEach(q => P.lineTo(...q)); P.lineTo(k < 0 ? -40 : 240, h + 40); P.closePath(); x.save(); x.translate(k * 4, k * d * 3); x.rotate(k * d * .022); x.save(); x.clip(P); x.drawImage(was, 0, 0, 200, h); x.restore(); const E = new Path2D(); L.forEach(q => E.lineTo(...q)); x.globalCompositeOperation = 'source-atop'; stroke(E, 5, '#FBF7EC'); x.restore(); } },
    spill(a, b) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(92,50,18,.62)'; const blob = (u, v, r) => { x.beginPath(); for (let i = 0; i <= 18; i++) { const w = i / 18 * 6.283, q = r * (1 + .13 * Math.sin(w * 3 + u) + .08 * Math.sin(w * 5 + v)); x.lineTo(u + Math.cos(w) * q, v + Math.sin(w) * q); } x.fill(); x.strokeStyle = 'rgba(60,28,8,.55)'; x.lineWidth = 1.2; x.stroke(); }; blob(a, b, 24 + R() * 10); for (let i = 0; i < 9; i++) { const w = R() * 6.283, d = 26 + R() * 34; blob(a + Math.cos(w) * d, b + Math.sin(w) * d, 2 + R() * 7); } for (let i = 0; i < 3; i++) { const u = a - 16 + i * 15, l = 26 + R() * 50; x.beginPath(); x.roundRect ? x.roundRect(u, b, 5 + R() * 3, l + 18, 4) : x.rect(u, b, 6, l + 18); x.fill(); } }};
  const nudge = (el, a) => { if (!calm) el.animate([{transform: 'none'}, {transform: `translate(${a}px,${-a * .7}px) rotate(${a * .35}deg)`}, {transform: `translate(${-a * .8}px,${a * .5}px) rotate(${-a * .35}deg)`}, {transform: 'none'}], 200 + a * 6); };
  /* boxes: [[view, floor]]. quake: what shakes with it */
  s.hit = (kind, a, b, boxes, quake = []) => { if (s.dmg >= 100) return; const now = performance.now(), fast = now - s.last < 420, i = s.dmg / 100; s.last = now; s.hits++; s.dmg = Math.min(100, Math.round(s.dmg + 5 + (s.used.has(kind) ? 0 : 4) + (fast ? 2 : 0))); s.used.add(kind);
    SOUND[kind](i); vib(BUZZ[kind].map(v => Math.round(v * (1 + i))));
    x.save(); x.setTransform(3, 0, 0, 3, 0, 0); DO[kind](a, b); x.restore(); paint();
    for (const [el, fl] of boxes) { if (!el.offsetWidth) continue; nudge(el, 6 + i * 12); if (fl && full && kind !== 'spill' && fl.L.length < 110) { const pts = kind === 'tear' ? Array.from({length: 20}, (_, j) => [a, j * 8]) : [[a, b], [a + 14, b + 8], [a - 14, b - 8]]; s.bits.push(...fl.crumbs(kind === 'tear' ? null : clean, el, pts, 7 + Math.round(i * 7), kind === 'tear' ? 4 : 8).map(p => [fl, p, el])); }
      const f = make('span.fist', {ariaHidden: true, style: `left:${a / 2}%;top:${b / h * 100}%;font-size:${52 + i * 30}px;line-height:84px;text-align:center`}, TOOLS.find(t => t[0] === kind)[1]); el.append(f); f.animate([{transform: 'translate(50px,50px) scale(.6)'}, {transform: 'scale(1.25)', offset: .3}, {transform: 'scale(1)', offset: .6}, {transform: 'translate(40px,60px)', opacity: 0}], 340); setTimeout(() => f.remove(), 330); }
    if (!calm) for (const q of quake) if (q) { const m = 2 + i * 11; q.animate([{translate: `${m}px ${-m}px`}, {translate: `${-m}px ${m * .6}px`}, {translate: `${m * .5}px 0`}, {translate: '0 0'}], 160 + i * 160); }
    if (s.dmg >= 100) gone(boxes, quake); };
  /* the end of it: everything that was left comes down at once */
  function gone(boxes, quake) { const src = clean, G = []; for (let u = 0; u < 6; u++) for (let v = 0; v < 5; v++) { const a = u * 33.3, b = v * h / 5, w = 33.3, t = h / 5; if (R() < .5) G.push([[a, b], [a + w, b], [a, b + t]], [[a + w, b], [a + w, b + t], [a, b + t]]); else G.push([[a, b], [a + w, b], [a + w, b + t]], [[a, b], [a + w, b + t], [a, b + t]]); }
    x.save(); x.setTransform(3, 0, 0, 3, 0, 0); x.clearRect(0, 0, 200, h); x.setLineDash([5, 5]); x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,255,255,.4)'; x.strokeRect(3, 3, 194, h - 6); x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '900 17px ui-rounded,"SF Pro Rounded",Nunito,sans-serif'; x.textAlign = 'center'; x.fillText('nothing left', 100, h / 2 + 5); x.restore(); paint();
    for (const [el, fl] of boxes) if (fl && full && el.offsetWidth) s.bits.push(...fl.drop(src, G, el, [100, 86]).map(p => [fl, p, el]));
    noisy(.7, 2600, 300, 1.1); noisy(.4, 5000, 1500, .6, .1); beep(520, 90, .5, .4, 'sawtooth'); for (let i = 0; i < 12; i++) beep(1800 + R() * 3000, 1400, .09, .1, 'triangle', .1 + i * .05); vib([200, 40, 120, 40, 300]);
    for (const q of quake) if (q) { const f = make('div.wflash', {ariaHidden: true}); q.append(f); f.animate([{opacity: .85}, {opacity: 0}], 420); setTimeout(() => f.remove(), 410); if (!calm) q.animate(Array.from({length: 9}, (_, i) => ({translate: `${(i % 2 ? 1 : -1) * (16 - i * 2)}px ${(i % 3 - 1) * (12 - i)}px`})).concat({translate: '0 0'}), 620); } }
  /* paid. The pieces fly back and it is whole again */
  s.heal = async () => { const fl = new Set(s.bits.map(b => b[0])); snd.tick(); await Promise.race([Promise.all(s.bits.map(([f, p, el]) => f.back(p, el, 260 + R() * 420))), new Promise(r => setTimeout(r, 900))]); s.bits = []; for (const f of fl) if (!f.L.length) f.sweep();
    for (let i = 1; i <= 10; i++) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = i / 10; if (i === 10) x.clearRect(0, 0, 600, h * 3); x.drawImage(clean, 0, 0); x.restore(); paint(); beep(400 + i * 60, 460 + i * 66, .06, .12); await new Promise(r => setTimeout(r, 45)); } s.dmg = s.hits = 0; s.used.clear(); snd.win(); s.views.forEach(v => v.isConnected && jolt(v, true)); };
  return s;
};
}
