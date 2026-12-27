/* One Key: watch the move, then do it. A phone shows the move over and over until you have done it yourself.
   With motion allowed it listens to the real phone; otherwise the drawn phone takes the move by hand.
   trial(c, how, onOk) -> {el, set(move, withVoice), rest()}. rest() stops listening until the next set. how(move) gives the instruction. */
{
const k = l => l.map(([offset, transform]) => ({offset, transform}));
const SHOW = {
  knock: [[0, 'none'], [.18, 'none'], [.24, 'scale(.9)'], [.32, 'none'], [.42, 'scale(.9)'], [.5, 'none'], [1, 'none']],
  tilt: [[0, 'none'], [.2, 'none'], [.38, 'rotate(32deg)'], [.72, 'rotate(32deg)'], [.86, 'none'], [1, 'none']],
  shake: [[0, 'none'], [.15, 'none'], ...[0, 1, 2, 3, 4, 5].map(i => [.2 + i * .07, `translateX(${i % 2 ? -26 : 26}px) rotate(${i % 2 ? -10 : 10}deg)`]), [.66, 'none'], [1, 'none']],
  hold: [[0, 'none'], [.2, 'none'], [.28, 'scale(.93)'], [.75, 'scale(.93)'], [.82, 'none'], [1, 'none']],
  down: [[0, 'rotateX(0deg)'], [.2, 'rotateX(0deg)'], [.5, 'rotateX(180deg)'], [.85, 'rotateX(180deg)'], [1, 'rotateX(0deg)']],
  up: [[0, 'rotateX(180deg)'], [.25, 'rotateX(180deg)'], [.55, 'rotateX(0deg)'], [1, 'rotateX(0deg)']]};
const HAND = {
  knock: ['✊', [[0, 'translate(46px,30px)'], [.17, 'translate(46px,30px)'], [.24, 'translate(14px,6px)'], [.32, 'translate(40px,24px)'], [.42, 'translate(14px,6px)'], [.55, 'translate(46px,30px)'], [1, 'translate(46px,30px)']]],
  hold: ['👍', [[0, 'translate(50px,60px)'], [.24, 'translate(4px,14px)'], [.75, 'translate(4px,14px)'], [1, 'translate(50px,60px)']]]};
const NAME = {knock: 'a double knock', tilt: 'a tilt', shake: 'a shake', hold: 'a hold', down: 'face down', up: 'turning it back'};

window.trial = (c, how, onOk) => {
  const face = make('b', {}), ph1 = make('div.fon', {tabIndex: 0, role: 'button'}, face), hand = make('i.thand', {ariaHidden: true}), tag = make('span.ttag', {}), cap = make('div.tcap', {ariaLive: 'polite'});
  const small = {style: 'height:46px;font-size:15px'}, realB = make('button.gb', small, 'Use my real phone'), voiceB = make('button.gb', small, 'Use my real voice'), el = make('div.trial', {}, make('div.tst', {}, ph1, hand, tag), cap, make('div.rw', {}, realB, voiceB));
  let g = 'knock', voice = false, seen = false, id = null, t0 = 0, x0 = 0, y0 = 0, lx = 0, dir = 0, turns = 0, hold = 0, held = false, side = 0, tapped = 0, rec = null, anims = [], again = 0, idle = false;
  const still = () => { clearTimeout(again); anims.forEach(a => a.cancel()); anims = []; hand.textContent = ''; };
  const demo = () => { still(); tag.textContent = 'Like this'; face.textContent = ''; const t = {duration: 2300, easing: 'ease-in-out', iterations: Infinity}; anims.push(ph1.animate(k(SHOW[g]), t)); if (HAND[g]) { hand.textContent = HAND[g][0]; anims.push(hand.animate(k(HAND[g][1]), t)); } };
  const later = ms => { clearTimeout(again); again = setTimeout(() => { if (el.isConnected) { cap.textContent = how(g); demo(); } }, ms); };
  const buttons = () => { realB.hidden = !Motion.can || Motion.on || g === 'hold'; voiceB.hidden = !voice || g !== 'hold' || Rec.ok || !navigator.mediaDevices; };
  const set = (move, v) => { seen = true; idle = false; g = move; voice = !!v; el.classList.remove('got'); ph1.style.transform = ''; fillTo(ph1, 0); cap.textContent = how(g); ph1.setAttribute('aria-label', 'Try it: ' + how(g)); buttons(); demo(); };
  /* what you just did, from the sensors or by hand */
  let lone = 0; const miss = t => { clearTimeout(lone); still(); snd.no(); jolt(el, false); el.classList.remove('got'); el.classList.add('bad'); setTimeout(() => el.classList.remove('bad'), 500); face.textContent = '✕'; tag.textContent = 'Not yet'; fillTo(ph1, 0); cap.textContent = t; later(1500); };
  const did = (x, sound) => { if (!el.isConnected || (x === 'up' && g !== 'up') || (g === 'up' && x === 'down')) return;
    clearTimeout(lone); if (x !== g) return miss(`That was ${NAME[x]}`);
    still(); fillTo(ph1, 1); ph1.style.transform = ''; face.textContent = '✓'; tag.textContent = Motion.on && g !== 'hold' ? 'Felt it' : 'You did it'; el.classList.add('got'); cap.textContent = sound ? 'That’s your voice' : 'That’s the move'; snd.yes(); jolt(ph1, true); onOk(g); };

  /* the real phone */
  const off = Motion.hear((type, x) => { if (!c.ok || (seen && !el.isConnected)) { still(); return off(); } if (!Motion.on || !el.isConnected || idle) return;
    if (type === 'fill') { if (x.g === g && !el.classList.contains('got')) { if (x.f) { still(); later(2500); } fillTo(ph1, x.f, x.ms); } return; }
    if (type === 'lean') { if (anims.length && Math.abs(x) > 14) { still(); later(2500); } if (!anims.length && !el.classList.contains('got')) ph1.style.transform = `rotate(${x * .6}deg)`; return; }
    if (type === 'knock') { still(); later(2000); snd.tick(); ph1.animate([{transform: 'scale(.92)'}, {transform: 'none'}], 160); if (g === 'knock' && x === 1) { cap.textContent = 'Felt one. Once more'; clearTimeout(lone); lone = setTimeout(() => el.isConnected && g === 'knock' && !el.classList.contains('got') && miss('Only one knock. Do two, quickly'), 900); } }
    if (type === 'back2') { clearTimeout(lone); did('knock'); } if (['shake', 'tilt', 'down', 'up'].includes(type)) did(type); });
  realB.addEventListener('click', async () => { realB.disabled = true; realB.textContent = 'Asking your phone…'; const r = await Motion.start(); realB.disabled = false; realB.textContent = 'Use my real phone'; if (r === 'ok') { snd.yes(); buttons(); cap.textContent = how(g); demo(); } else { snd.no(); still(); cap.textContent = Motion.why(r); realB.textContent = 'Try again'; } });
  voiceB.addEventListener('click', async () => { voiceB.disabled = true; const r = await Rec.ask(); voiceB.disabled = false; buttons(); cap.textContent = r ? 'Ready. Hold the phone and speak' : 'No microphone here. The hold still works'; });

  /* the drawn phone */
  const rest = () => { fillTo(ph1, 0); clearTimeout(hold); clearTimeout(side); side = 0; held = false; id = null; ph1.style.transition = 'transform .2s'; ph1.style.transform = ''; };
  feel(ph1); ph1.addEventListener('contextmenu', e => e.preventDefault());
  ph1.addEventListener('pointerdown', e => { if (id !== null || idle) return; still(); tag.textContent = 'Your turn'; face.textContent = ''; el.classList.remove('got'); id = e.pointerId; try { if (e.pointerType !== 'touch') ph1.setPointerCapture(id); } catch (x) {} t0 = performance.now(); x0 = lx = e.clientX; y0 = e.clientY; dir = turns = 0; ph1.style.transition = 'none'; if (g === 'hold') fillTo(ph1, 1, 420);
    hold = setTimeout(() => { held = true; if (voice && g === 'hold' && Rec.ok) { cap.textContent = 'Recording. Let go to stop'; rec = Rec.start(); } const n = () => { if (!held) return; face.textContent = '0:0' + Math.min(9, Math.floor((performance.now() - t0) / 1000)); setTimeout(n, 200); }; n(); }, 420); });
  ph1.addEventListener('pointermove', e => { if (e.pointerId !== id || held) return; const dx = clamp(e.clientX - x0, -90, 90), dy = clamp(e.clientY - y0, -60, 60), d = e.clientX - lx; if (Math.hypot(dx, dy) > 12) clearTimeout(hold); ph1.style.transform = `translate(${dx * .5}px,${dy * .4}px) rotate(${dx * .35}deg)`; if (Math.abs(d) > 10) { const s = Math.sign(d); if (dir && s !== dir) { turns++; if (g === 'shake') fillTo(ph1, turns / 3); } dir = s; lx = e.clientX; }
    if (g === 'down' || g === 'up') fillTo(ph1, (g === 'up' ? -dy : dy) / 40, 40);
    if (turns >= 3) { rest(); return did('shake'); } if (Math.abs(dy) > 40 && Math.abs(dx) < 50) { rest(); return did(dy > 0 ? 'down' : 'up'); }
    const w = Math.abs(dx) > 45; if (w && !side && g === 'tilt') fillTo(ph1, 1, 550); if (!w && side) fillTo(ph1, 0); if (w && !side) side = setTimeout(() => { if (id !== null) { rest(); did('tilt'); } }, 550); if (!w && side) { clearTimeout(side); side = 0; } });
  const up = async e => { if (e.pointerId !== id) return; const long = held, near = Math.hypot(e.clientX - x0, e.clientY - y0) < 14; rest(); if (e.type === 'pointercancel') { if (rec) { const r = await rec; rec = null; if (r) r.stop(); } return demo(); }
    if (long) { let sound = ''; if (rec) { const r = await rec; rec = null; sound = r ? await r.stop() : ''; if (sound) new Audio(sound).play().catch(() => {}); } return did('hold', sound); }
    if (near) { snd.tick(); if (performance.now() - tapped < 450) { tapped = 0; return did('knock'); } if (g === 'knock') fillTo(ph1, .5); tapped = performance.now(); if (g === 'knock') { cap.textContent = 'Once more, quickly'; clearTimeout(lone); lone = setTimeout(() => el.isConnected && !el.classList.contains('got') && miss('Only one tap. Do two, quickly'), 700); return; } return miss(g === 'hold' ? 'Too short. Keep holding' : 'Move it, don’t tap it'); } miss({tilt: 'Hold it there a bit longer', shake: 'Faster, side to side', knock: 'Tap it, don’t push it', hold: 'Keep it still and hold', down: 'Pull it further down', up: 'Push it further up'}[g]); };
  ph1.addEventListener('pointerup', up); ph1.addEventListener('pointercancel', up); ph1.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); did(g); } });
  return {el, set, rest() { idle = true; clearTimeout(lone); clearTimeout(again); }};
};
}
