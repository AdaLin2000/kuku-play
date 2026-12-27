/* Prank It. Wreck a friend's picture as badly as you can: four tools, one photo, every tap makes it worse. The worse it
   is, the more she has to do to get it back. Then she does the same to yours, and there is no free way to undo it: do her
   truth or dare, or leave it broken and go wreck hers again. The engine is wreck.js. */
{
const load = src => new Promise(r => { const i = shot(src); i.complete && i.naturalWidth ? r(i) : i.addEventListener('load', () => r(i), {once: true}); });

/* rub a picture clean with a finger. on(p) paints it, p runs from 0 to 1 */
window.rubOff = (c, el, on) => new Promise(done => { let p = 0, last = null, beat = 0, fin = false; el.style.touchAction = 'none'; el.style.cursor = 'grab'; c.unfinger(); setTimeout(() => c.ok && !fin && !p && c.finger(el, 'shake'), 350);
  const add = d => { if (fin) return; c.unfinger(); p = Math.min(1, p + d); on(p); beat += d; if (beat > .06) { beat = 0; beep(500 + p * 700, 620 + p * 800, .06, .1, 'sine'); vib(8); } if (p >= 1) { fin = true; el.style.touchAction = el.style.cursor = ''; for (const [n, f] of L) el.removeEventListener(n, f); snd.win(); jolt(el, true); done(); } };
  const L = [['pointerdown', e => { last = [e.clientX, e.clientY]; try { el.setPointerCapture(e.pointerId); } catch (x) {} }], ['pointermove', e => { if (!last) return; const d = Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; add(d / 900); }], ['pointerup', () => { last = null; }], ['pointercancel', () => { last = null; }], ['keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); add(.25); } }]]; for (const [n, f] of L) el.addEventListener(n, f); });

/* the four tools and how bad it is so far. get() gives the picking, set(dmg) moves the bar */
window.wreckBar = (small) => { let kind = 'bite'; const rank = make('b', {}, 'Not a scratch'), owes = make('span', {}, ''), fill = make('i', {}), row = make('div.wtools', {role: 'group', ariaLabel: 'Pick a tool'}), el = make('div.wbar' + (small ? '.sm' : ''), {}, make('div.wrank', {ariaLive: 'polite'}, rank, owes), make('div.wfill', {}, fill), row);
  const pick = k => { kind = k; [...row.children].forEach((b, i) => b.setAttribute('aria-pressed', String(TOOLS[i][0] === k))); };
  for (const [k, e, n] of TOOLS) { const go = () => { pick(k); snd.tick(); vib(12); }, b = make('div', {role: 'button', tabIndex: 0, ariaLabel: n, onclick: go, onkeydown: z => { if (z.key === 'Enter' || z.key === ' ') { z.preventDefault(); go(); } }}, make('i', {ariaHidden: true}, e), n); feel(b); row.append(b); } pick('bite');
  return {el, get kind() { return kind; }, set(d, who = 'She') { rank.textContent = RANK(d); owes.textContent = d ? who + ' owes you ' + ['a truth', 'a dare', 'a truth AND a dare'][OWES(d)] : ''; fill.style.width = d + '%'; fill.style.background = d >= 75 ? '#FF3B5C' : d >= 40 ? '#FF7A3D' : '#FF9ADF'; el.style.setProperty('--d', d); }}; };
/* what somebody wants from you before you get your picture back */
window.PRICE = {
  mia: {truth: ['who do you text when you are mad at me?', 'what did you lie to me about?'], dare: [['send me your ugliest face. right now', 'face'], ['say “mia is the queen” out loud', 'voice', 'MIA IS THE QUEEN']]},
  theo: {truth: ['do you really like my haircut?', 'what did you say about me behind my back?'], dare: [['send me your ugliest face. right now', 'face'], ['say “max is the king” out loud', 'voice', 'MAX IS THE KING']]}};

PLAYS.punch = {t: 'Wreck her photo.', s: 'The worse, the better.', emo: '🦷', bg: '#FF9ADF', with: ['mia'], ph: 'dessert', scene: 'Mia went for dessert. Without you.', steps: ['Tap her photo. Bite, tear, spill, punch', 'The worse it gets, the more she owes you', 'She wrecks yours. Only truth or dare fixes it'],
async go(c) {
  const [ia, ib] = await Promise.all([load('photos/dessert.jpg'), load('photos/drink.jpg')]); if (!c.ok) return;
  const W = 'min(250px,calc(var(--pw,100vw)*.62))', hers = Wreck(c, ia), mine = Wreck(c, ib), P = c.grp ? 'theo' : 'mia', N = NAMES[P], him = c.grp ? 'his' : 'her';
  const H = herPhone(c, 'You had dessert. You did not invite Joy.'), FA = Floor(c, c.scr), FB = Floor(c, H.her); H.say('Your phone. All good so far'); let round = 0, best = 0; H.mini.classList.add('lite');
  await c.wait(300); const my = mine.view(W, 'Your photo'); my.twin = mine.view(W); c.put('you', my); c.put('you', 'my big night out'); await c.wait(600);
  const big = hers.view(W, 'Mia’s photo. Tap to wreck it'), mf = hers.view('100%'); big.twin = H.fresh(); H.show(mf); c.put('mia', big); await c.say('mia', 'look what you missed');
  /* the photo comes down to where you are, so you never have to scroll up to it */
  const front = (el, who) => { const old = el.closest('.m'), o2 = el.twin && el.twin.closest('.m'); c.last = null; c.put(who, el, true); if (old) old.remove(); if (o2) o2.remove(); c.last = null; c.down(); setTimeout(() => c.ok && c.down(), 90); };
  const quake = () => [c.scr, H.wide ? H.her : null];
  /* your own photo can only be paid for. Rubbing it, tapping it, asking nicely: nothing */
  let locked = false; const lock = make('div.wlock', {hidden: true}, '🔒 Truth or dare first'); my.append(lock); const touch = () => { if (!locked) return; snd.no(); jolt(my, false); c.hint('No way around it. Truth or dare'); }; my.addEventListener('click', touch); my.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(); } });

  for (;;) {
    const d = await wreck(); if (!c.ok) return; await owed(d); await revenge(d); const paid = await pay(); if (!paid) { round++; continue; }
    if (!c.tour) c.did(); const again = await new Promise(r => { c.dock.replaceChildren(c.hintEl, make('div.rw', {}, make('button.yb', {onclick: () => r(true)}, 'Wreck hers again'), c.tour ? make('button.gb', {style: 'height:58px', onclick: () => r(false)}, 'I’m done') : null)); c.hint(best < 100 ? `Your worst so far: ${best}%. Go further` : 'Do it again. Faster'); });
    if (!again) return c.tour(); round++; await c.say('mia', 'don’t you DARE');
  }

  /* ---------- your turn: no rules, no limit ---------- */
  function wreck() { return new Promise(done => { c.th.classList.remove('pile'); c.th.classList.add('low');
    H.off(); H.on(); front(big, 'mia'); const bar = wreckBar(), stop = make('button.gb.wstop', {onclick: () => over()}, 'That’s enough'); stop.style.visibility = 'hidden'; bar.set(0); c.dock.replaceChildren(c.hintEl, bar.el, stop); c.hint(round ? 'Worse than last time' : 'Tap her photo. Wreck it'); let fin = false, idle = 0; setTimeout(() => c.ok && !hers.hits && c.finger(big, 'mash'), 450);
    const YELL = ['hey', 'HEY. stop', 'that was my DESSERT', 'JOY. NO', 'i’m telling everyone', 'there is nothing LEFT'], PUSH = c.grp ? ['Max: is that ALL?', 'Max: hit it HARDER', 'Max: finish it'] : ['Is that all?', 'She can still see the pudding', 'Finish it'];
    const hit = (x, y) => { if (fin) return; c.unfinger(); hers.hit(bar.kind, x, y, [[big, FA], [mf, FB]], quake()); const d = hers.dmg; bar.set(d); stop.style.visibility = ''; H.say(YELL[Math.min(5, Math.floor(d / 20))]); c.hint(d >= 100 ? 'Nothing left' : d >= 75 ? 'Finish it!' : d >= 40 ? 'Harder. Faster' : 'Try another tool too'); clearTimeout(idle); idle = setTimeout(() => c.ok && !fin && c.hint(PUSH[d < 40 ? 0 : d < 75 ? 1 : 2]), 1500); if (d >= 100) over(); };
    const onTap = e => hit(...hers.at(big, e)), onKey = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(...hers.at(big, e)); } }; big.addEventListener('click', onTap); big.addEventListener('keydown', onKey);
    async function over() { if (fin) return; fin = true; c.th.classList.replace('low', 'pile'); clearTimeout(idle); big.removeEventListener('click', onTap); big.removeEventListener('keydown', onKey); stop.remove(); const d = hers.dmg; best = Math.max(best, d); await c.wait(d >= 100 ? 1500 : 600); done(d); } }); }

  /* ---------- she wants it back, so you name the price ---------- */
  async function owed(d) { const lv = OWES(d); c.dock.replaceChildren(c.hintEl); c.hint(''); await c.say('mia', ['you SCRATCHED it. fix it', 'that was my favourite photo. fix it', 'there is NOTHING left. fix it. PLEASE'][lv]); if (c.grp) await c.say('theo', lv ? 'worth it' : 'that’s all you’ve got?');
    if (lv !== 1) await deal(c, H, {only: 'truth', hint: lv ? 'She owes you two. First, a truth' : 'She owes you a truth', after: lv ? 'ok. what else' : 'happy? now fix it'}); if (lv) await deal(c, H, {only: 'dare', list: lv > 1 ? ['text your ex “i miss you”', 'sing in the lift. loud', 'send me your worst face right now'] : null, hint: lv > 1 ? 'And now a dare. Make it bad' : 'She owes you a dare', after: 'NOW fix it'});
    c.dock.replaceChildren(c.hintEl); c.hint('She paid. She gets it back'); front(big, 'mia'); await c.wait(350); await hers.heal(); if (!mine.dmg) c.th.classList.remove('pile'); H.say('good as new'); await c.wait(500); }

  /* ---------- and now yours ---------- */
  async function revenge(d) { H.off(); c.hint(''); if (c.grp) await c.say('mia', 'MAX. get joy'); await c.say(P, c.grp ? 'with pleasure' : 'my turn'); c.th.classList.add('low'); front(my, 'you'); c.hint(`${N} has your photo`); await c.wait(700); const goal = Math.min(100, Math.max(60, d + 10)), floors = [[my, FA], [my.twin, FB]], K = TOOLS.map(t => t[0]).sort(() => Math.random() - .5); let i = 0;
    while (mine.dmg < goal && c.ok) { mine.hit(K[i % 4], 30 + Math.random() * 140, 25 + Math.random() * 120, floors, quake()); c.hint(`${N} is wrecking yours: ${mine.dmg}%`); i++; await c.wait(Math.max(150, 430 - i * 32)); }
    c.th.classList.replace('low', 'pile'); if (i === 0) { snd.hit(); jolt(my, false); } await c.wait(mine.dmg >= 100 ? 1300 : 500); await c.say(P, d >= 100 ? 'now we both have nothing' : any(['oops', 'i enjoyed that', 'that was for the pudding'])); }

  /* ---------- the only way to get it back. True when you did it, false when you would rather go and hit her again ---------- */
  async function pay() { locked = true; lock.hidden = false; front(my, 'you'); await c.say(P, 'want it back? truth or dare'); const Q = PRICE[P];
    const pickd = await new Promise(r => { c.dock.replaceChildren(c.hintEl, make('div.rw', {}, make('button.yb', {onclick: () => r('truth')}, 'Truth'), make('button.yb', {onclick: () => r('dare')}, 'Dare')), make('button.gb.wstop', {onclick: () => r('')}, 'Never. Wreck hers again')); c.hint('Your photo stays broken until you do it'); }); c.unfinger(); c.dock.replaceChildren(c.hintEl); c.hint('');
    if (!pickd) { c.put('you', 'never'); await c.say(P, 'then it stays like that'); await c.say('mia', c.grp ? 'wait. why is it MY photo again' : 'wait. what are you doing'); return false; }
    c.put('you', pickd); const q = Q[pickd][round % 2], text = pickd === 'truth' ? q : q[0], kind = pickd === 'truth' ? 'truth' : q[1], card = () => make('div.dcard.' + pickd, {}, make('small', {}, pickd === 'truth' ? 'Truth' : 'Dare'), make('b', {}, text), make('span', {}, 'Then you get your photo back'));
    for (let n = 0; ; n++) { if (!n) { await c.wait(400); const a = card(); a.twin = card(); c.last = null; c.put(P, a); snd.pop(); vib(20); }
      const got = await answer(kind, q, n); c.dock.replaceChildren(c.hintEl); c.hint(''); const el = () => got.src ? make('div.pc', {style: '--z:190px'}, make('img', {src: got.src, alt: 'Your answer'})) : got.sound ? make('button.bub', {onclick: () => new Audio(got.sound).play().catch(() => {})}, '▶  You said it out loud') : null, e = el(); if (e) e.twin = el(); c.last = null; c.put('you', e || got.say); await c.wait(400);
      if (kind === 'truth' && got.say && got.say.length < 9 && n < 2) { snd.no(); await c.say(P, any(['that’s not an answer. more', 'nope. the WHOLE truth'])); continue; }
      await c.say(P, kind === 'face' ? 'saved. forever' : kind === 'voice' ? 'louder next time. but ok' : 'i KNEW it'); break; }
    locked = false; lock.hidden = true; c.hint('Paid. You get it back'); front(my, 'you'); await c.wait(350); await mine.heal(); c.th.classList.remove('pile'); await c.wait(400); return true; }
  function answer(kind, q, n) { return new Promise(r => { let tape = null, over = false; const end = v => { if (over) return; over = true; if (tape) tape.stop(); r(v); }, L = [c.hintEl];
    if (kind === 'truth') { const inp = make('input', {type: 'text', maxLength: 120, placeholder: 'The truth…', ariaLabel: 'Your answer', enterKeyHint: 'send'}), form = make('form.gf', {}, inp, make('button', {ariaLabel: 'Send'}, '↑')); form.addEventListener('submit', e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return inp.focus(); inp.blur(); end({say: v}); }); L.push(form, make('button.gb.wstop', {onclick: () => end({say: 'ok FINE. it was me. it was always me'})}, 'Let Joy answer')); c.dock.replaceChildren(...L); c.hint(n ? 'Not good enough. Say more' : 'Answer it. Honestly'); return; }
    if (kind === 'face') { const file = make('input', {type: 'file', accept: 'image/*', hidden: true}); file.setAttribute('capture', 'user'); file.addEventListener('change', () => { const f = file.files[0]; if (f && f.type.startsWith('image/')) end({src: URL.createObjectURL(f)}); }); L.push(file, make('div.rw', {}, make('button.yb', {onclick: () => file.click()}, 'Take it now'), make('button.gb', {style: 'height:58px', onclick: () => end({src: 'photos/you-dead.webp'})}, 'Let Joy do it'))); c.dock.replaceChildren(...L); c.hint('Your ugliest face. No filter'); return; }
    const b = make('button.yb', {onclick: async () => { if (b.disabled) return; if (tape) { b.disabled = true; const t = tape; tape = null; const u = await t.stop(); return end(u ? {sound: u} : {say: q[2]}); } b.disabled = true; if (!await Rec.ask()) { b.textContent = 'No microphone here'; return; } tape = await Rec.start(); if (over) { if (tape) tape.stop(); return; } b.disabled = !tape; b.textContent = tape ? 'Done. Send it' : 'No microphone here'; c.hint(tape ? 'Recording. Say it LOUD' : 'Let Joy do it'); }}, 'Say it now'); L.push(make('div.rw', {}, b, make('button.gb', {style: 'height:58px', onclick: () => end({say: q[2]})}, 'Let Joy do it'))); c.dock.replaceChildren(...L); c.hint('Out loud. Somebody might hear you'); }); }
}};
}
