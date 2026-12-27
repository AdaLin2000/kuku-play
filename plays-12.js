/* On your phone: the same answers without opening the app. A drawn iPhone, played by hand: the lock screen, the Dynamic
   Island above it, and a widget on the home screen. Only taps are used, because taps are what the real ones allow. */
{
const UP = ['yes', 'very yes', 'very very yes'], DOWN = ['no', 'very no', 'very very no'], FY = ['aura', 'delulu', 'dying'], FN = ['awk', 'sad', 'dead'];
const MOOD = [['gone', 'dead'], ['losing it', 'sad'], ['fine', 'awk'], ['good', 'aura'], ['excellent', 'delulu'], ['amazing', 'dying']];
const me = (d, k) => { const own = FACES[d][k]; return own || `photos/you-${(d === 'yes' ? FY : FN)[k]}.webp`; };
const K = () => make('i.kk', {ariaHidden: true}, 'K');
const key = (t, label, f) => { const b = make('div.okey', {role: 'button', tabIndex: 0, ariaLabel: label, onclick: f, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }}, t); feel(b); return b; };

PLAYS.outside = {t: 'Don’t even open it.', s: 'Lock screen, island, widget.', emo: '📱', bg: '#88E1FF', ph: 'rain', with: ['mia'], scene: 'Your phone is on the table. Your friends are already on it.', steps: ['Answer Max on the lock screen', 'Answer Mia in the Dynamic Island', 'Bite her photo in the widget'],
async go(c) {
  const root = make('div.srf.out', {}); c.scr.append(root); let scene = 0;
  const isl = make('div.isl', {}), body = make('div.obody', {}), foot = make('div.osw', {role: 'group', ariaLabel: 'Which screen'}, ...['Lock screen', 'Widget'].map((t, i) => make('button', {onclick: () => run(i)}, t)));
  root.append(make('div.oisl', {}, isl), body, foot);
  /* the island: small, one line, or open */
  const island = (kind, ...kids) => { isl.className = 'isl o' + kind; isl.replaceChildren(...kids); isl.animate([{transform: 'scale(.7,.6)'}, {transform: 'scale(1.03)'}, {transform: 'none'}], {duration: 380, easing: 'ease-out'}); };
  const line = async (who, t, ms = 2400) => { snd.pop(); island('line', ava(who), make('b', {}, t)); await c.wait(ms); };
  const time = t => make('div.tm', {}, make('small', {}, 'Friday'), make('b', {}, t));
  /* every tap says it once more. Stop, and it sends itself */
  const taps = (yes, no, f) => new Promise(r => { let n = 0, side = '', t = 0, over = false; const hit = s => { if (over) return; c.unfinger(); if (s !== side) n = 0; side = s; n++; const k = n > 5 ? 2 : n > 2 ? 1 : 0; s === 'yes' ? beep(420 + n * 60, 560 + n * 70, .09, .18) : beep(210 - n * 8, 90, .14, .28, 'square'); vib(20 + n * 5); f(s, k, n); clearTimeout(t); t = setTimeout(() => { over = true; snd.yes(); r({side, k}); }, 1300); }; no.go = () => hit('no'); yes.go = () => hit('yes'); });

  async function lock(ok) {
    island('dot'); const face = make('div.oface', {}), word = make('div.oword', {}, 'Tap one. More taps, more yes'), no = key('👎', 'No', () => no.go()), yes = key('👍', 'Yes', () => yes.go()), card = make('div.ocard', {}, make('div.orow', {}, ava('theo'), make('div', {}, make('small', {}, 'Max · Kuku'), make('b', {}, 'hotpot on saturday?')), face), word, make('div.okeys', {}, no, yes));
    body.replaceChildren(time('5:58'), card); card.animate([{transform: 'translateY(60px)', opacity: 0}, {transform: 'none', opacity: 1}], 320); snd.pop(); vib(20); setTimeout(() => ok() && c.finger(yes, 'tap'), 700);
    const a = await taps(yes, no, (s, k, n) => { face.replaceChildren(make('img', {src: me(s, k), alt: ''})); face.style.scale = 1 + Math.min(n, 8) * .06; word.textContent = (s === 'yes' ? UP : DOWN)[k]; word.style.fontSize = 19 + k * 5 + 'px'; card.animate([{translate: `${n % 2 ? 4 : -4}px ${2 + n * .4}px`}, {translate: '0 0'}], 120); }); if (!ok()) return;
    word.textContent = `Sent “${(a.side === 'yes' ? UP : DOWN)[a.k]}”`; no.parentNode.remove(); await c.wait(900); if (!ok()) return; card.animate([{opacity: 1}, {opacity: 0, transform: 'translateY(-30px) scale(.9)'}], {duration: 260, fill: 'forwards'}); await line('theo', a.side === 'yes' ? ['ok nice', 'LOUD. booking it', 'calm down. booking it'][a.k] : ['ok, sunday?', 'rude', 'i felt that'][a.k]); if (!ok()) return; card.remove();
    /* the island opens: a question you answer right there */
    let m = 2; const f2 = make('img', {src: 'photos/you-awk.webp', alt: 'Your face'}), w2 = make('b.omood', {}, 'fine'), bad = key('Worse', 'Worse', () => bad.go()), good = key('Better', 'Better', () => good.go());
    snd.pop(); vib(20); island('open', make('div.orow', {}, ava('mia'), make('div', {}, make('small', {}, 'Mia · Kuku'), make('b', {}, 'how was your day?')), f2), w2, make('div.okeys', {}, bad, good)); setTimeout(() => ok() && c.finger(good, 'tap'), 700);
    await taps(good, bad, s => { m = clamp(m + (s === 'yes' ? 1 : -1), 0, 5); f2.src = `photos/you-${MOOD[m][1]}.webp`; w2.textContent = MOOD[m][0]; f2.animate([{transform: s === 'yes' ? 'translateY(-10px) scale(1.15)' : 'rotate(-14deg) scale(.9)'}, {transform: 'none'}], 200); }); if (!ok()) return;
    w2.textContent = 'Sent'; await c.wait(700); if (!ok()) return; await line('mia', m > 2 ? 'tell me EVERYTHING' : 'coming over with cake'); if (!ok()) return; island('dot');
    const up = make('div.oup', {role: 'button', tabIndex: 0, ariaLabel: 'Go to the home screen'}, '↑', make('b', {}, 'Swipe up')); body.append(up); let gone = false; const go = () => { if (!gone && ok()) { gone = true; c.unfinger(); run(1); } }; grab(up, {start: () => c.unfinger(), move: (x, y) => { body.style.transform = `translateY(${Math.min(0, y)}px)`; }, end: (x, y) => { body.style.transform = ''; go(); }}); up.addEventListener('click', go); up.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); setTimeout(() => ok() && c.finger(up, 'up'), 400);
  }

  async function home(ok) {
    island('dot'); const cv = make('canvas', {width: 640, height: 420}), x = cv.getContext('2d'), says = make('b', {}, 'look what you missed'), pic = make('div.opic', {role: 'button', tabIndex: 0, ariaLabel: 'Mia’s photo. Tap to bite it'}, cv), w = make('div.owg', {}, pic, make('div.orow', {}, ava('mia'), make('div', {}, make('small', {}, 'Mia · just now'), says)));
    const APPS = [['📞', '#34C759', 'Phone'], ['🎵', '#FF375F', 'Music'], ['⛅️', '#3A8DF0', 'Weather'], ['🗺️', '#D7F0C8', 'Maps'], ['⏰', '#1C1C1E', 'Clock'], ['📝', '#FFE08A', 'Notes'], ['🎧', '#8E5CF7', 'Podcasts'], ['📚', '#FF9500', 'Books']];
    body.replaceChildren(w, make('small.okn', {}, 'Kuku'), make('div.ap', {ariaHidden: true}, ...APPS.map(([e, bg, n]) => make('div', {}, make('i', {style: 'background:' + bg}, e), make('small', {}, n))))); w.animate([{transform: 'scale(.8)', opacity: 0}, {transform: 'none', opacity: 1}], 320);
    const draw = src => new Promise(r => { const i = new Image(); i.onload = () => { const k = Math.max(640 / i.naturalWidth, 420 / i.naturalHeight), W = i.naturalWidth * k, H = i.naturalHeight * k; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 640, 420); x.drawImage(i, (640 - W) / 2, (420 - H) / 2, W, H); r(); }; i.src = src; }); await draw('photos/dessert.jpg'); if (!ok()) return;
    feel(pic); setTimeout(() => ok() && c.finger(pic, 'tap'), 600); let n = 0;
    await new Promise(r => { const bite = e => { if (n >= 4 || !ok()) return; c.unfinger(); const b = cv.getBoundingClientRect(), px = e && e.clientX ? (e.clientX - b.left) / b.width * 640 : 520 - n * 130, py = e && e.clientY ? (e.clientY - b.top) / b.height * 420 : 80 + n * 80; x.globalCompositeOperation = 'destination-out'; for (let a = 0; a < 9; a++) { x.beginPath(); x.arc(px + Math.cos(a * .7) * 62, py + Math.sin(a * .7) * 62, 27, 0, 7); x.fill(); } x.beginPath(); x.arc(px, py, 68, 0, 7); x.fill(); n++; beep(1100, 160, .09, .22, 'sawtooth'); beep(700, 90, .11, .24, 'sawtooth', .1); vib([25, 40, 45]); w.animate([{rotate: '-2deg', scale: .97}, {rotate: '1.4deg'}, {rotate: '0deg'}], 200); says.textContent = ['', 'hey', 'HEY. that was mine', 'STOP', 'not the cherry'][n]; if (n >= 4) setTimeout(r, 900); };
      pic.addEventListener('click', bite); pic.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bite(); } }); }); if (!ok()) return;
    await draw('photos/mia-face.jpg'); if (!ok()) return; snd.pop(); says.textContent = 'this one is bite proof'; await c.wait(1300); if (!ok()) return; await line('mia', 'you owe me a dessert', 2600); if (!ok()) return; island('dot'); snd.win();
    body.append(make('div.oend', {}, make('b', {}, 'You never opened the app'), make('button.yb', {onclick: () => run(0)}, 'Play again')));
  }
  function run(i) { scene++; const s = scene; c.unfinger(); body.style.transform = ''; [...foot.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i)); root.classList.toggle('home', !!i); (i ? home : lock)(() => c.ok && scene === s && root.isConnected); }
  run(0);
}};
}
