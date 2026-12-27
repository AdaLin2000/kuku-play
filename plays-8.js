/* Voice Polaroid in the group: one says a line, it draws itself on the board, the others race to guess it.
   You draw, then Mia, then Max. The guesser and the one who drew both score. */
{
const low = t => t.replace(/[A-Z]{2,}/g, x => x.toLowerCase()), WHO = {you: 'Joy', mia: 'Mia', theo: 'Max'}, mix = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const WRONG = {'missed the bus': ['won a race', 'late for the gym'], 'the dog ate my homework': ['the dog can read', 'book club for dogs'], 'spider in the shower': ['washed my pet', 'the pipe broke']};
/* typed guesses do not have to be word for word */
const STOP = new Set('the a an my your his her in on at of to for with and it is was i you'.split(' ')), key = t => low(t).toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(w => w && !STOP.has(w)).map(w => w.slice(0, 4)), near = (t, ok) => { const a = new Set(key(t)), b = key(ok); return b.length && b.filter(w => a.has(w)).length / b.length >= .5; };

PLAYS.guess = {t: 'Say it. It draws itself.', s: 'Who gets it first?', emo: '🖍️', bg: '#FFDE3B', with: ['theo', 'mia'], group: true, room: 'us three', scene: 'Three friends, three drawings. First right guess gets the point.', steps: ['Say what happened. It draws on the board', 'Mia and Max race to guess it', 'Then they draw, and you race'],
async go(c) { c.now('guess');
  const pts = {you: 0, mia: 0, theo: 0}, cv = Doodle.canvas(), top = make('div.bt', {}), foot = make('div.pts', {}), board = make('div.bd', {}, top, make('div.bc', {}, cv), foot); let round = 0, live = 0;
  const score = who => { foot.replaceChildren(...['you', 'mia', 'theo'].map(w => { const s = make('span', {style: 'background:' + TINT[w]}, WHO[w] + ' ' + pts[w]); if (who && who.includes(w)) s.animate([{transform: 'scale(1.5)'}, {transform: 'none'}], 420); return s; })); };
  const clear = () => c.dock.replaceChildren(c.hintEl);
  /* the drawing comes one word at a time, for everybody at once */
  const reveal = (words, who, lang) => { const me = ++live, sc = Doodle.fresh(); sc.lang = lang; top.textContent = who === 'you' ? 'You are drawing' : WHO[who] + ' is drawing'; board.classList.add('on'); setTimeout(() => c.ok && c.down(), 60); c.raf(dt => { if (live !== me) return false; Doodle.paint(cv, sc, dt); }); (async () => { for (const w of words) { await c.wait(620); if (live !== me) return; if (Doodle.hear(sc, w)) for (let i = 0; i < 4; i++) beep(1500 + i % 2 * 500, 900, .05, .018, 'sawtooth', i * .085); } await c.wait(300); sc.finish(); })(); return sc; };
  /* the finished drawing goes into the chat and stays there */
  const keep = (who, sc, say) => { live++; board.classList.remove('on'); const k = Doodle.canvas('boil'); k.sc = sc.skip(); Doodle.paint(k, sc, 0, 1.15); c.last = null; c.put(who, make('div.vn.big', {style: 'background:' + TINT[who]}, make('div.cv', {}, k), make('div.say', {style: 'padding:8px 4px 0;font-size:16px'}, '“' + low(say) + '”'))); };
  const shout = (who, t, ok) => { const m = c.put(who, t); m.querySelector('.bub').classList.add(ok ? 'right' : 'miss'); ok ? snd.yes() : snd.tick(); return m; };
  const win = (by, from) => { pts[by]++; pts[from]++; score([by, from]); c.note(`${WHO[by]} got it. +1 for ${by === 'you' ? 'you' : WHO[by]}, +1 for the drawing`); };

  /* inside Start here: Mia draws, you guess, and then the paper goes round */
  const quick = !!c.tour, duo = quick && !c.grp; c.scr.insertBefore(board, c.th); if (!duo) score(); await c.wait(300); if (quick) { c.note('Draw & guess'); if (!duo) await c.say('theo', 'don’t tell us. we guess'); } else { await c.say('theo', 'draw and guess. now'); await c.say('mia', 'joy first'); }
  for (;;) {
    const shown = [];
    /* ---------- you draw, they race ---------- */
    if (!duo) { const d = c.first || await sayLine(c, {hint: round ? 'New round. Say what happened' : 'Tap and say what happened today', send: 'Let them guess'}); c.first = null; clear(); if (d.wait) { c.hint('Drawing it on the board'); await Promise.race([d.wait, new Promise(r => setTimeout(r, 14000))]); }
      const sc = reveal(d.say.split(' '), 'you', d.lang); c.hint('They only see the drawing'); await c.wait(1900); shout('theo', d.no[0] || 'a ghost', false); await c.wait(1500); shout('mia', d.no[1] || 'an earthquake', false); await c.wait(1300); shout('theo', 'give me a hint', false); await c.wait(1500); shout('mia', d.ok, true); await c.wait(400); keep('you', sc, d.say); win('mia', 'you'); await c.say('mia', d.mia || 'only you. only ever you'); shown.push({who: 'you', say: low(d.say), sc}); await c.wait(500); }
    /* ---------- they draw, you race the other one ---------- */
    for (const by of duo ? ['mia'] : ['mia', 'theo']) {
      const pool = THEIRS.filter(x => x.by === by), t = pool[round % pool.length], rival = by === 'mia' ? 'theo' : 'mia'; await c.say(by, t.intro); const no = WRONG[t.ok] || t.no; clear();
      const sc = reveal(t.draw.split(' '), by), who = await new Promise(done => { let over = false; const end = w => { if (!over) { over = true; done(w); } };
        const guess = (text, b) => { if (over) return; const ok = near(text, t.ok); shout('you', text, ok); if (ok) return end('you'); vib([15, 40, 15]); if (b) { b.disabled = true; b.className = 'no'; } c.hint(duo ? 'Not that. Look again' : 'Not that. Quick, before ' + WHO[rival]); };
        const chips = make('div.gs', {}, ...mix([t.ok, ...t.no, ...no]).filter((x, i, l) => l.indexOf(x) === i).slice(0, 5).concat([]).map(x => { const b = make('button', {onclick: () => guess(x, b)}, x); return b; })); if (![...chips.children].some(b => b.textContent === t.ok)) chips.firstChild.replaceWith((() => { const b = make('button', {onclick: () => guess(t.ok, b)}, t.ok); return b; })());
        const inp = make('input', {type: 'text', placeholder: 'Or type your guess', maxLength: 60, ariaLabel: 'Your guess', enterKeyHint: 'send'}), form = make('form.gf', {onsubmit: e => { e.preventDefault(); const v = inp.value.trim(); inp.value = ''; if (v) guess(v); }}, inp, make('button', {ariaLabel: 'Guess'}, '↑'));
        c.dock.replaceChildren(c.hintEl, chips, form); c.hint(duo ? 'What happened to Mia? Guess it' : `Guess it before ${WHO[rival]} does`); c.down();
        (async () => { if (duo) return; await c.wait(4200); if (over) return; shout(rival, t.no[0], false); await c.wait(5200); if (over) return; shout(rival, t.no[1], false); c.hint(WHO[rival] + ' is close. Hurry'); await c.wait(6500); if (over) return; shout(rival, t.ok, true); end(rival); })(); });
      clear(); c.hint(who === 'you' ? 'You were first' : WHO[who] + ' was faster'); await c.wait(400); keep(by, sc, t.say); if (!duo) win(who, by); await c.say(by, t.right); shown.push({who: by, say: low(t.say), sc}); await c.wait(500);
    }
    if (duo) { board.remove(); clear(); return PLAYS.relay.go(c); }
    /* ---------- who won ---------- */
    const best = Math.max(...Object.values(pts)), top3 = Object.keys(pts).filter(w => pts[w] === best); c.last = null; c.th.append(make('div.sum', {}, make('small', {}, 'After ' + (round + 1) + (round ? ' rounds' : ' round')), make('b', {}, top3.length > 1 ? 'It’s a tie. Nobody is happy' : WHO[top3[0]] + ' wins'), make('small', {}, Object.keys(pts).map(w => WHO[w] + ' ' + pts[w]).join('   ')))); snd.yes(); c.down(); await c.wait(700); await c.say(top3.includes('theo') ? 'theo' : 'theo', top3.includes('theo') ? 'i am an artist' : 'again. i was not ready'); round++;
    if (quick) { const again = await new Promise(r => { c.dock.replaceChildren(c.hintEl, make('div.rw', {}, make('button.yb', {onclick: () => r(false)}, 'Next: Pass it on'), make('button.gb', {style: 'height:58px', onclick: () => r(true)}, 'One more round'))); c.hint('Again, or on to the next game?'); }); if (again) continue; board.remove(); clear(); return PLAYS.relay.go(c); }
    for (;;) { const w = await nextUp(c, 'relay', 'Pass it on', {'Share': 's', 'Play again': 'a'}, 'Can your other friends guess them?'); if (w === 'a') break; if (await shareIt(c, shown, {title: 'Our night, badly drawn.', first: ' drew', rest: ' drew'})) break; }
    clear(); c.hint('');
  }
}};
}
