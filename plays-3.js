/* Voice Polaroid as the cover of a voice note. You talk, a drawing goes on top. Your friend can look and guess
   where she cannot listen, answers right away, and plays your voice later. */
{
const low = t => t.replace(/[A-Z]{2,}/g, x => x.toLowerCase()), once = (el, ev = 'click') => new Promise(r => el.addEventListener(ev, r, {once: true}));
const secs = t => Math.max(2, Math.round(t.split(' ').length * .42 + .6)), clock = s => '0:' + String(s).padStart(2, '0');
/* a waveform that always looks the same for the same words */
const wave = (key, n) => make('span.wv', {ariaHidden: true}, ...Array.from({length: n}, (_, i) => make('i', {style: `height:${22 + Math.abs(Math.sin(i * 1.7 + key.length) * Math.cos(i * .6 + key.length * .3)) * 78}%`})));
const player = (key, s, n) => { const b = make('button.pl', {ariaLabel: 'Play'}, '▶'), w = wave(key, n); return {el: make('div.vr', {}, b, w, make('small', {}, clock(s))), b, w}; };
const cover = sc => { const cv = Doodle.canvas('boil'); cv.sc = sc; Doodle.paint(cv, sc, 0, 1.15); return make('div.cv', {}, cv); };
/* read the words out loud, and fill the waveform while it plays */
function play(c, pl, text, s, d = {}) { if (d.src) return mineOut(c, pl, s, d.src); return new Promise(done => { const bars = [...pl.w.children]; const t0 = performance.now(); let t = 0, talk = false, ended = false; pl.b.textContent = '❚❚';
  try { if (!window.MUTE && window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = /[\u3400-\u9fff]/.test(text) ? 'zh-CN' : d.lang ? TALK[d.lang][1] : 'en-US'; u.rate = 1.05; u.pitch = 1.15; u.onstart = () => { talk = true; }; u.onend = u.onerror = () => { ended = true; }; speechSynthesis.speak(u); } } catch (e) {}
  c.raf(() => { t = (performance.now() - t0) / 1000; const p = Math.min(1, t / s); bars.forEach((b, i) => b.classList.toggle('on', i / bars.length < p)); if (p >= 1 && (!talk || ended || t > s + 4)) { pl.b.textContent = '▶'; done(); return false; } }); }); }

/* what you said yourself is played in your own voice */
let going = null; const mineOut = (c, pl, s, src) => new Promise(done => { if (going) going(); const a = new Audio(src), bars = [...pl.w.children]; let over = false; const end = () => { if (over) return; over = true; going = null; a.pause(); pl.b.textContent = '▶'; bars.forEach(b => b.classList.add('on')); done(); }; going = end; a.onended = a.onerror = end; pl.b.textContent = '❚❚'; try { speechSynthesis.cancel(); } catch (e) {} a.play().catch(end); const iv = setInterval(() => { if (!c.ok || a.currentTime >= s) end(); if (over) return clearInterval(iv); bars.forEach((b, i) => b.classList.toggle('on', i / bars.length < a.currentTime / s)); }, 60); });
/* hold and say it: the drawing appears word by word. o = {hint, list, send}. Resolves with the line and its drawing */
window.SAID = [];
/* one round is over: the next way to play opens by itself, unless you pick something else. o = {label: value} */
window.nextUp = (c, key, name, o, hint) => new Promise(r => { const nx = c.did(true), way = nx && !nx.all, go = make(way ? 'button.yb' : 'button.yb.auto', {}, make('span', {}, way ? nx.t : 'Next: ' + name)), end = () => { clearTimeout(t); if (!c.ok) return; if (way) nx.go(); else location.hash = key; }, t = way ? 0 : setTimeout(end, 6000); go.addEventListener('click', end);
  const rest = Object.entries(o).map(([k, v]) => make('button.gb', {style: 'height:46px;padding:0 18px', onclick: () => { clearTimeout(t); c.unfinger(); r(v); }}, k)); if (way) rest.push(make('button.gb', {style: 'height:46px;padding:0 18px', onclick: () => { location.hash = key; }}, name)); c.dock.replaceChildren(c.hintEl, go, make('div.rw', {}, ...rest)); c.hint(way ? 'Same game, without opening the app' : hint || 'It goes on by itself'); });
window.sayLine = (c, o = {}) => { const list = o.list || READY; return new Promise(done => {
    const key = make('button.yb', {}, 'Tap to talk'), tongue = () => /fr|es|ru/.test(Ear.lang) ? Ear.lang : '', inp = make('input', {type: 'text', placeholder: 'Or type it', maxLength: 140, ariaLabel: 'Type what happened', enterKeyHint: 'go'}), lang = make('select.lgs', {ariaLabel: 'Language you speak', onchange: () => { Ear.lang = lang.value; snd.tick(); }}, ...Object.keys(TALK).map(k => make('option', {value: k}, TALK[k][0]))), talk = make('div.tlk', {}, key, lang), form = make('form.gf.sf', {}, inp, make('button', {ariaLabel: 'Draw it'}, '↑')), more = make('div.ch', {style: 'width:calc(100% + 28px);margin:0 -14px'}); let l = null, sc = null, said = [], live = false, turn = 0;
    list.forEach(d => more.append(make('button', {onclick: () => sample(d)}, low(d.say)))); lang.value = Ear.lang; c.dock.replaceChildren(c.hintEl, talk, form, more); c.hint(o.hint || 'Your hands are full. Tap and just say it'); setTimeout(() => c.ok && !l && c.finger(key, 'tap'), 350);
    const words = make('p.wd', {}), cap = make('div.cap', {}), acts = make('div.rw', {style: 'min-height:58px'});
    const paint = () => { c.unfinger(); sc = Doodle.fresh(); words.textContent = '…'; cap.textContent = ''; acts.textContent = ''; const cv = Doodle.canvas(), pol = make('div.pol', {}, cv, cap), me = sc; l = c.layer(pol, words, acts); l.classList.add('say'); c.raf(dt => { if (sc !== me) return false; Doodle.paint(cv, me, dt); }); };
    const word = (w, hit) => { if (!words.querySelector('span')) words.textContent = ''; words.append(make('span' + (hit ? '.hit' : ''), {}, low(w)), ' '); if (hit) for (let i = 0; i < 4; i++) beep(1500 + i % 2 * 500, 900, .05, .018, 'sawtooth', i * .085); };
    const close = () => { turn++; sc = null; if (l) l.remove(); l = null; live = false; key.classList.remove('on'); };
    const land = d => { sc.finish(); d.sc = sc; live = false; l.classList.remove('live'); l.classList.add('done'); acts.textContent = ''; cap.textContent = low(d.say); snd.yes(); const s = make('button.yb', {}, o.send || 'Send'), a = make('button.gb', {style: 'height:58px'}, 'Say it again'); acts.append(s, a); s.addEventListener('click', () => { close(); SAID.push({say: d.say, sc: d.sc, src: d.src}); done(d); }); a.addEventListener('click', close); };
    /* a ready line says itself, at talking speed */
    async function sample(d) { if (l) return; paint(); const me = ++turn; await c.wait(350); for (const w of d.say.split(' ')) { if (me !== turn) return; word(w, Doodle.hear(sc, w)); beep(180 + Math.random() * 80, 150, .09, .05); await c.wait(140 + 45 * Math.min(9, w.length)); } await c.wait(600); if (me === turn) land({...d}); }
    /* your own voice: every word lands on the paper as you say it. Tap to start; tap Done or go quiet to finish */
    key.addEventListener('click', async () => { if (l) return; if (!Group.mic) { if (Ear.state === 'wait') return c.hint('Getting the microphone ready. Try again in a second'); c.hint('No microphone here. Type it, or tap a line'); return inp.focus(); }
      paint(); l.classList.add('live'); words.textContent = 'Getting ready…'; sc.lang = tongue(); live = true; said = []; const me = ++turn; let got = '', quiet = 0, tape = null, t0 = 0;
      /* your voice is kept while it listens. Some phones cannot do both at once: then the order changes, and in the end listening wins */
      const roll = async () => { if (!await Rec.ask()) return; const t = await Rec.start(); if (!t) return; if (me !== turn || !live) return void t.stop(); tape = t; t0 = performance.now(); const iv = setInterval(() => { if (!tape) return clearInterval(iv); if (!c.ok || me !== turn) { tape.stop(); tape = null; Group.hush(); } }, 400); };
      const finish = async auto => { clearTimeout(quiet); if (me !== turn || !live) return; live = false; end.disabled = true; await Group.hush(); const long = (performance.now() - t0) / 1000 - (auto === true ? 1.6 : 0), tp = tape; tape = null; const src = tp ? await tp.stop() : ''; if (me !== turn) return; if (!got) { if (tp) Rec.mode = Math.min(2, Rec.mode + 1); close(); return c.hint('Didn’t catch that. Tap and say it again'); } own(got, src ? {src, secs: Math.max(1, Math.round(long))} : {}); };
      const end = make('button.gb', {style: 'height:58px;padding:0 34px', onclick: () => finish()}, 'Done'); acts.append(end);
      try { if (Rec.mode === 0) await roll(); if (me !== turn) return; quiet = setTimeout(() => finish(true), 15000); await Group.listen(t => { if (me !== turn) return; t = t.trim(); if (!t || t === got) return; got = t; if (live) { clearTimeout(quiet); quiet = setTimeout(() => finish(true), 2200); }
        if (/[\u3400-\u9fff]/.test(t)) { Doodle.hear(sc, t, t); words.textContent = t; return; }
        const ws = t.split(/\s+/), had = Doodle.things(sc); ws.forEach((w, i) => { if (said[i] === undefined || (said[i] !== w && Doodle.known(w, sc.lang) && !Doodle.known(said[i], sc.lang))) { said[i] = w; Doodle.hear(sc, w); } }); if (Doodle.things(sc) > had) for (let i = 0; i < 4; i++) beep(1500 + i % 2 * 500, 900, .05, .018, 'sawtooth', i * .085);
        words.textContent = ''; ws.forEach(w => words.append(make('span' + (Doodle.known(w, sc.lang) ? '.hit' : ''), {}, w), ' ')); }); if (me === turn && live && !got) words.textContent = 'Listening. Say what happened'; if (Rec.mode === 1) await roll(); }
      catch (x) { clearTimeout(quiet); if (tape) { tape.stop(); tape = null; Rec.mode = Math.min(2, Rec.mode + 1); } if (me === turn) { close(); c.hint(Ear.why(x)); } } });
    /* a line of your own, said or typed. What the pen does not know, Claude adds while you look */
    const own = (t, voice = {}) => { const lg = sc.lang, d = Object.assign(Group.own(t, lg), voice, {lang: lg}), none = lg && !Doodle.things(sc); land(d); if (none && !Group.ai) acts.before(make('p.dst', {}, 'No picture for that yet. Name a thing you can see')); const miss = Group.ai || lg ? [] : missing(t).slice(0, 3); if (miss.length) acts.before(make('p.dst', {}, 'Can’t draw yet: ' + miss.join(', '))); const more = make('p.dst', {}, 'Drawing the rest…'), rest = drawRest(t, d.sc, Group.ai); let ok = false; const box = acts; setTimeout(() => { if (!ok && box.isConnected && Group.ai) box.before(more); }, 250); d.wait = Promise.all([Group.think(t), rest]).then(([r]) => Group.merge(d, r)); rest.then(() => { ok = true; more.remove(); }); };
    form.addEventListener('submit', async e => { e.preventDefault(); const t = inp.value.trim(); if (!t || l) return; inp.value = ''; inp.blur(); paint(); sc.lang = tongue(); const me = ++turn; for (const w of /[\u3400-\u9fff]/.test(t) ? [t] : t.split(/\s+/)) { if (me !== turn) return; word(w, Doodle.hear(sc, w)); await c.wait(190); } await c.wait(350); if (me === turn) own(t); });
  }); };

PLAYS.voice = {t: 'Voice notes', s: 'your friends actually open.', emo: '🎙️', bg: '#FF9ADF', with: ['mia'], scene: 'Takeout in both hands. The cat did something. Mia is in a meeting.', steps: ['Tap and say it. It draws itself', 'Mia can’t listen, but she can look and guess', 'She answers now and plays it later'],
async go(c) {
  const head = c.scr.firstChild, tag = make('em', {}, 'Your phone'); head.append(tag); if (!c.grp) head.querySelector('small').textContent = 'in a meeting'; let first = true;
  /* the same thread seen from either phone */
  const row = (mine, el, foot) => { const m = make('div.m' + (mine ? '.me' : ''), {}, make('div'), ava(mine ? pov : pov === 'you' ? 'mia' : 'you'), make('div.c', {}, el, foot || null)); c.th.append(m); snd.pop(); c.down(); setTimeout(() => c.ok && c.down(), 80); return m; };
  let pov = 'you'; const bub = (mine, t) => row(mine, make('div.bub', {}, t)), st = t => make('div.st', {}, t);
  const phone = (who, scene) => { pov = who; const you = who === 'you'; head.children[0].replaceChildren(ava(you ? 'mia' : 'you')); head.querySelector('b').textContent = you ? 'Mia' : 'Joy'; head.querySelector('small').textContent = you ? 'in a meeting' : 'online'; tag.textContent = you ? 'Your phone' : 'Mia’s phone'; tag.style.background = TINT[who]; c.th.replaceChildren(make('div.scn', {}, scene)); c.dock.replaceChildren(c.hintEl); c.unfinger(); c.scr.animate([{transform: 'translateY(26px) scale(.96)', opacity: .2}, {transform: 'none', opacity: 1}], 320); };
  const typing = async (mine, t) => { const d = row(mine, make('div.bub.dots', {}, make('i'), make('i'), make('i'))); await c.wait(900); d.remove(); return bub(mine, t); };
  const OLD = 42, old = mine => { const p = player('an ordinary long voice note', OLD, 22); return {p, el: make('div.vn' + (mine ? '.mine' : ''), {}, p.el)}; };

  /* ---------- the note itself ---------- */
  const note = (d, mine) => { const pl = player(d.say, d.len, 16); return {pl, el: make('div.vn.big' + (mine ? '.mine' : ''), {}, cover(d.sc), pl.el)}; };

  for (;;) {
    if (first) { await c.wait(300); const o = old(true); row(true, o.el, st('Sent this morning. Not played')); o.p.b.addEventListener('click', () => c.hint('An ordinary voice note. Mia never got to it')); await c.wait(500); bub(false, 'in a meeting til 4. can’t listen to anything'); await c.wait(600); }
    const d = await sayLine(c); d.sc.skip(); d.len = d.secs || secs(d.say); const mineN = note(d, true); row(true, mineN.el, st('Sent')); mineN.pl.b.addEventListener('click', () => play(c, mineN.pl, low(d.say), d.len, d));
    /* Start here, in the group: nobody has heard it yet, so they guess it from the drawing, and the games go on from there */
    if (c.tour && c.grp) { c.dock.replaceChildren(c.hintEl); c.hint(''); await c.wait(700); tag.remove(); c.first = d; return PLAYS.guess.go(c); }
    if (c.tour) { c.dock.replaceChildren(c.hintEl); c.hint('No sound needed. They can see it'); await c.wait(900); await c.say('mia', 'in a meeting. but i can SEE it'); await c.say('mia', 'hahaha “' + low(d.say) + '”'); await c.wait(500); tag.remove(); return PLAYS.guess.go(c); }
    const over = make('button.yb', {}, 'See it on Mia’s phone'); c.dock.replaceChildren(c.hintEl, over); c.hint('A voice note, with a drawing on top'); setTimeout(() => c.ok && over.isConnected && c.finger(over, 'tap'), 500); await once(over);

    /* ---------- Mia's phone ---------- */
    phone('mia', 'You are Mia now. You are in a meeting. No sound.'); await c.wait(350);
    const o2 = old(false); row(false, o2.el, st('Not played')); o2.p.b.addEventListener('click', () => { o2.el.animate([{transform: 'translateX(-6px)'}, {transform: 'translateX(6px)'}, {transform: 'none'}], 160); snd.no(); c.hint('42 seconds of sound, in a meeting? No'); });
    await c.wait(700); const n = note(d, false), ops = make('div.op', {}), q = make('div.q', {}, 'What happened?'); n.el.prepend(q); n.pl.b.disabled = true; n.el.append(ops); const foot = st('No sound needed'); row(false, n.el, foot); snd.pop();
    if (d.wait) await Promise.race([d.wait, c.wait(7000)]);
    c.hint('You can’t listen. But you can look. Tap a guess');
    const opts = [d.ok, ...d.no.slice(0, 2)].map(t => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const got = await new Promise(r => { const bs = opts.map(t => make('button', {onclick: () => { bs.forEach(b => { b.disabled = true; }); r([t, bs]); }}, t)); ops.append(...bs); setTimeout(() => c.ok && c.down(), 60); });
    const hit = got[0] === d.ok, b0 = got[1][opts.indexOf(got[0])], b1 = got[1][opts.indexOf(d.ok)]; b0.className = hit ? 'ok' : 'no'; hit ? snd.yes() : snd.no(); vib(hit ? 20 : [15, 40, 15]); await c.wait(hit ? 500 : 800); b1.className = 'ok';
    await c.wait(500); ops.replaceWith(make('div.say', {}, '“' + low(d.say) + '”')); q.textContent = hit ? 'You got it' : 'So close'; foot.textContent = 'Read, without a sound'; c.hint('She gets it, so she can answer now'); c.down();
    await typing(true, d.mia || 'only you. only ever you'); await c.wait(1300);
    c.note('4:00. The meeting is over'); await c.wait(500); n.pl.b.disabled = false; n.pl.b.classList.add('go'); n.el.scrollIntoView({block: 'center', behavior: 'smooth'}); c.hint('Now you want to hear it. Press play'); setTimeout(() => c.ok && n.pl.b.classList.contains('go') && c.finger(n.pl.b, 'tap'), 450);
    await once(n.pl.b); c.unfinger(); n.pl.b.classList.remove('go'); await play(c, n.pl, low(d.say), d.len, d); foot.textContent = 'Played'; n.pl.b.addEventListener('click', () => play(c, n.pl, low(d.say), d.len, d));
    const back = make('button.yb', {}, 'Back to your phone'); c.dock.replaceChildren(c.hintEl, back); c.hint('The other one is still waiting'); await once(back);

    /* ---------- your phone again: one was opened, one was not ---------- */
    phone('you', 'Same friend, same day.'); head.querySelector('small').textContent = 'online'; row(true, old(true).el, st('Not played')); await c.wait(500); const e = note(d, true); row(true, e.el, make('div.st.hot', {}, 'Mia guessed, answered and played it')); e.pl.b.addEventListener('click', () => play(c, e.pl, low(d.say), d.len, d)); await c.wait(500); bub(false, d.mia || 'only you. only ever you'); await c.wait(500); await typing(false, 'send me these from now on');
    await nextUp(c, 'guess', 'Draw & guess', {'Say something else': 1}, 'One of them got opened'); first = false; phone('you', 'Your turn again. Say anything.'); head.querySelector('small').textContent = 'online'; await c.wait(300);
  }
}};
}
