/* Mood Swing: one line from GONE to AMAZING, with "fine" in the middle. Shake side to side and it goes down, nod up and
   down and it goes up. Harder moves it further. It starts with your own face: the camera guides you through six of them. */
{
const L = [['gone', 'dead', '#C58BFF'], ['losing it', 'sad', '#FF9ADF'], ['not great', 'awk', '#88E1FF'], ['fine', 'side', '#E9E4FF'], ['good', 'aura', '#FFDE3B'], ['excellent', 'delulu', '#FFB43D'], ['amazing', 'dying', '#FF8A3D']];
L.forEach(l => shot(`photos/you-${l[1]}.webp`));
/* what Theo says, what you say at each level (gone first), and what he answers */
const Q = [
  {ask: ['the boss wants a quick call', 'how are we feeling'], say: ['I LIVE IN THE FOREST NOW', 'i already packed my bag', 'it is 5:58', 'this is fine', 'could be good news', 'i love a friday call', 'BEST DAY OF MY LIFE'], re: ['take me with you', 'RUN. take the stairs', 'say your wifi died', 'too calm. suspicious', 'who are you', 'you LIKE meetings??', 'blink if he is behind you']},
  {ask: ['new plan. we quit', 'and open a noodle shop'], say: ['NO NO NO NO', 'please no', 'not sure', 'ok i guess', 'i’m listening', 'YES. THIS.', 'TAKE MY MONEY'], re: ['ok. no noodles', 'it was a GOOD plan', 'rude', 'that is not a yes', 'i’ll take it', 'i’m buying the pots', 'WE OPEN MONDAY']},
  {ask: ['mia is making dinner tonight', 'she found a recipe online'], say: ['CALL SOMEONE', 'i’m not hungry anymore', 'again?', 'sure', 'nice', 'i’m so hungry', 'SAVE ME A PLATE. TWO PLATES'], re: ['the smoke alarm already did', 'too late. you’re invited', 'she says it’s soup. it’s blue', 'brave', 'you don’t know yet', 'remember you said that', 'i’m telling her you said that']}];
const own = k => FACEPIC ? FACEPIC : k === 3 ? null : k > 3 ? FACES.yes[k - 4] : FACES.no[2 - k], face = k => { const src = own(k); return src ? {who: 'joy', src} : {who: 'joy', mood: L[k][1]}; };
const CAP = 'position:absolute;left:8px;right:8px;bottom:14px;font-weight:900;line-height:1.05;color:#fff;-webkit-text-stroke:7px #241961;paint-order:stroke fill;text-align:center;pointer-events:none;';
const film = c => filmFaces(c);

PLAYS.mood = {t: 'Shake it or nod it.', s: 'Harder means more.', emo: '🫨', bg: '#FFDE3B', with: ['theo'], face: 'dying', scene: 'Friday, 5:58pm. Theo has news. How do you feel?', steps: ['Film your own faces first, good and bad', 'Shake side to side: it gets worse', 'Nod up and down: it gets better'],
async go(c) {
  await c.wait(c.next ? 300 : 50); let i = 0, seen = false;
  if (cameBack() === 'mood' && !c.next) await film(c);
  for (;;) {
    const q = Q[i++ % Q.length]; if (c.next || i > 1) for (const t of q.ask) await c.say('theo', t); else { await lockOn(c, '5:58').enter('theo', q.ask); for (const t of q.ask) c.put('theo', t, true); c.down(); }
    const has = FACES.yes.some(Boolean) || FACES.no.some(Boolean);
    if (!has && !seen && !window.TOURING) await filmFaces(c, {intro: true}); seen = true;
    const k = await swing(c, q); c.dock.replaceChildren(); await c.wait(800); await c.say('theo', q.re[k]); await c.wait(500); if (c.grp) await all(c, k);
    if (i === 1 && k < 3) { const p = ph(['raccoon', 'scream', 'shock'][k], null, 200); p.append(make('div', {style: CAP + 'font-size:20px'}, ['day 5', 'fine. all fine', 'he said MY name'][k])); c.put('theo', p); await c.say('theo', 'this is me'); }
    if (c.next) return c.next(); await c.wait(900);
  }
}};

/* the group: Mia and Theo swing too, and the chat gets one mood of its own */
const MIA = ['i have been crying since lunch', 'i ate my feelings. two portions', 'could be worse. could be monday', 'i’m asleep', 'i found 5 euros', 'i’m dancing in the lift', 'I AM ON THE TABLE'];
async function all(c, k) {
  const m = clamp(6 - k + any([-1, 0, 1]), 0, 6), t = clamp(k + any([-1, 1]), 0, 6), card = (w, n, s) => { const p = ph(w + '-face', null, 190); p.style.background = L[n][2]; const i = p.querySelector('img'); if (i) { i.style.filter = n === 3 ? '' : TONE[n > 3 ? 'yes' : 'no'][Math.abs(n - 3) - 1]; i.style.transform = n === 3 ? '' : WARP[n > 3 ? 'yes' : 'no'][Math.abs(n - 3) - 1]; } if (s) p.append(make('div', {style: CAP + 'font-size:18px'}, s)); return p; };
  await c.wait(300); snd.pop(); c.put('mia', card('mia', m, MIA[m])); await c.wait(900); const avg = Math.round((k + m + t) / 3), you = own(k), tile = (src, n) => make('div', {style: `background:${L[n][2]}`}, make('img', {src, alt: ''}), make('b', {}, L[n][0]));
  c.last = null; const g = make('div.gmood', {}, make('small', {}, 'us three, right now'), make('div', {}, tile(you || `photos/you-${L[k][1]}.webp`, k), tile('photos/theo-face.jpg', t), tile('photos/mia-face.jpg', m)), make('strong', {}, L[avg][0].toUpperCase())); c.th.append(g); g.animate([{transform: 'scale(.6) rotate(-4deg)', opacity: 0}, {transform: 'none', opacity: 1}], 320); snd.win(); vib(40); c.down(); await c.wait(1500);
}

function swing(c, q) { return new Promise(done => {
  c.unfinger(); const cv = make('canvas', {style: 'width:100%;height:100%;display:block'}), cap = make('div', {style: CAP + 'font-size:25px'}), card = make('div.mcard', {tabIndex: 0, role: 'slider', ariaLabel: 'Your mood. Left and right for worse, up and down for better'}, cv, cap), h = make('h3', {}), scale = make('div.mscale', {ariaHidden: true}, ...L.map(l => make('i', {style: '--c:' + l[2]}))), ends = make('div.mends', {}, make('span', {}, '↔ Shake = worse'), make('span', {}, 'Nod = better ↕')), send = make('button.yb', {}), mot = make('button.gb', {hidden: !Motion.can}, 'Use my real phone');
  const cam = make('button.gb', {onclick: async () => { l.style.display = 'none'; await film(c); l.style.display = ''; const n = k; k = -1; set(n); }}, FACES.yes.length || FACES.no.length ? 'Film again' : 'Film my face'); const l = c.layer(h, card, make('div', {style: 'width:min(300px,calc(var(--pw,100vw)*.78));display:grid;gap:8px'}, scale, ends), facePick(() => { const n = k; k = -1; set(n); }), send, make('div.rw', {}, cam, mot));
  let m = 0, k = -1, g = null, x = 0, y = 0, r = 0, vx = 0, vy = 0, vr = 0, e = 0, ax = 0, ay = 0, over = false, moved = false, F = face(3);
  const set = n => { if (n === k) return; const up = n > k; k = n; F = {...face(n), open: 0}; card.style.background = L[n][2]; const w = n === 3 || !FACEPIC ? null : n > 3 ? ['yes', n - 4] : ['no', 2 - n]; cv.style.scale = w ? 1 + w[1] * .16 : ''; cv.style.filter = w ? TONE[w[0]][w[1]] : ''; h.textContent = L[n][0][0].toUpperCase() + L[n][0].slice(1); h.style.fontSize = 24 + Math.abs(n - 3) * 5 + 'px'; cap.textContent = q.say[n]; send.textContent = `Send “${L[n][0]}”`; [...scale.children].forEach((s, i) => { s.className = i === n ? 'on' : i > 3 ? i < n ? 'way' : '' : i < 3 && i > n ? 'way' : ''; }); if (moved) { up ? beep(300 + n * 90, 420 + n * 120, .11, .09, 'triangle') : beep(120 + n * 70, 90 + n * 50, .14, .1, 'square'); vib(12 + Math.abs(n - 3) * 14); h.animate([{transform: 'scale(1.25)'}, {transform: 'none'}], 200); } };
  const level = () => set(m > .8 ? 6 : m > .42 ? 5 : m > .1 ? 4 : m < -.8 ? 0 : m < -.42 ? 1 : m < -.1 ? 2 : 3); level();
  /* every push counts for the direction it goes in: sideways pulls the line down, up and down lifts it */
  const kick = (dx, dy) => { if (over) return; moved = true; c.unfinger(); ax = ax * .85 + Math.abs(dx); ay = ay * .85 + Math.abs(dy); const d = Math.hypot(dx, dy), nod = ay > ax; vx += dx * 9; vy += dy * 9; vr += dx * (nod ? .015 : .07); e = Math.min(1, e + d / 900); m = clamp(m + (nod ? 1 : -1) * Math.pow(d, 1.15) / 2600, -1, 1); level(); };
  card.addEventListener('pointerdown', p => { g = [p.clientX, p.clientY]; try { card.setPointerCapture(p.pointerId); } catch (z) {} }); card.addEventListener('pointermove', p => { if (g) { kick(p.clientX - g[0], p.clientY - g[1]); g = [p.clientX, p.clientY]; } }); for (const n of ['pointerup', 'pointercancel']) card.addEventListener(n, () => { g = null; });
  card.addEventListener('keydown', p => { const v = {ArrowUp: .34, ArrowDown: .34, ArrowLeft: -.34, ArrowRight: -.34}[p.key]; if (!v) return; p.preventDefault(); moved = true; m = clamp(m + v, -1, 1); if (v > 0) vy += 260; else vx += 260; level(); });
  /* the real phone: nodding moves it along its height or towards you, shaking moves it sideways */
  const dm = p => { if (!c.ok || over) return removeEventListener('devicemotion', dm); const a = p.acceleration; if (!a || a.x == null) return; const u = Math.abs(a.y) > Math.abs(a.z) ? a.y : a.z; if (Math.max(Math.abs(a.x), Math.abs(u)) > 3) Math.abs(a.x) > Math.abs(u) ? kick(a.x * 2, 0) : kick(0, u * 2); };
  const real = () => { addEventListener('devicemotion', dm); mot.disabled = true; mot.textContent = 'Now move your phone'; }; if (Motion.on) real(); mot.addEventListener('click', async () => { mot.textContent = 'Asking your phone…'; const s = await Motion.start(); s === 'ok' ? real() : (mot.textContent = 'Not available. Drag the face instead'); });
  c.finger(card, 'shake'); setTimeout(() => { if (c.ok && !moved && !over) c.finger(card, 'nod'); }, 2200);
  c.raf((dt, t) => { if (over) return false; vx -= x * 190 * dt; vy -= y * 190 * dt; vr -= r * 160 * dt; const d = Math.exp(-6 * dt); vx *= d; vy *= d; vr *= d; x = clamp(x + vx * dt, -40, 40); y = clamp(y + vy * dt, -30, 30); r = clamp(r + vr * dt, -.6, .6); e = Math.max(0, e - dt * .9); card.style.transform = `translate(${x}px,${y}px) rotate(${r * .35}rad)`; F.open = e + (k === 6 ? .5 + Math.sin(t * 9) * .3 : 0); drawFace(cv, F, {x: x * .6, y: y * .5, r: r * .5, t}); });
  send.addEventListener('click', () => { over = true; c.unfinger(); l.remove(); const b = make('canvas'), p = make('div.pc', {style: `background:${L[k][2]};--z:210px`}, b, make('div', {style: CAP + 'font-size:20px'}, q.say[k])), f = {...face(k), open: 0}, i = shot(faceSrc(f)), go = () => drawFace(b, f, {w: 240}); go(); if (!i.complete) i.addEventListener('load', go, {once: true}); c.put('you', p); done(k); });
}); }
}
