{
const $ = i => document.getElementById(i), ORDER = ['pressure', 'mood', 'onekey', 'puzzle', 'voice', 'punch', 'catch', 'dupe', 'haptics', 'side', 'drop'];
const NAME = {voice: 'Voice Polaroid', pressure: 'Pressure Camera', onekey: 'One Key', puzzle: 'Puzzle Reply', mood: 'Mood Swing', punch: 'Prank It', dupe: 'Dupe This', haptics: 'Haptics', side: 'Side Quest', catch: 'Catch', drop: 'Drop It', evening: 'One evening', relay: 'Voice Polaroid', guess: 'Voice Polaroid', week: 'Voice Polaroid'};
const LATER = 'dupe';
/* four ways to use one thing, switched at the top of the chat */
const WAYS = [['voice', 'Voice note', 'Send one to Mia'], ['guess', 'Draw & guess', 'Group chat game'], ['relay', 'Pass it on', 'One drawing, three people'], ['week', 'Our week', 'Everything you said, to share']];
const tile = p => make('i', {style: 'overflow:hidden;background:' + p.bg, ariaHidden: true}, p.ph ? make('img', {src: `photos/${p.ph}.jpg`, alt: ''}) : p.face ? make('img', {src: `photos/you-${p.face}.webp`, alt: ''}) : p.emo);
const INFO = PLAYS;
/* the front page: a picture, a name, one short line. Everything else waits inside */
const LINE = {voice: 'Say it. It draws itself.', pressure: 'Press what they said.', onekey: 'One hand full? Just knock.', puzzle: 'Your day, in one picture.', mood: 'Shake it or nod it.', punch: 'Ruin her photo. Then fix it.', dupe: 'Make yours worse.', haptics: 'A buzz for each answer.', side: 'Go see what Mia found.', catch: 'It is already in the air.', drop: 'Drop it into the photo.'};
const wideOne = (k, pic, t) => $('gr').append(make('button.big', {onclick: () => { at(0); go(k); }}, pic, make('span', {}, make('b', {}, t), make('span', {}, 'All seven, one after another'))));
wideOne('evening', make('i', {style: 'overflow:hidden', ariaHidden: true}, make('img', {src: 'photos/pier.jpg', alt: ''})), 'Start here');
for (const k of ORDER) { if (k === LATER) { $('gr').append(make('div.ltr', {}, make('b', {}, 'Still thinking'))); } $('gr').append(make('button', {onclick: () => go(k)}, tile(INFO[k]), make('span', {}, make('b', {}, NAME[k]), make('span', {}, LINE[k])))); }
/* Start here: the same seven things as below, always the newest version of each, in order. One lock screen at the start,
   then you stay inside. The yellow button goes on */
const TOUR = ORDER.slice(0, 7), KEEP = 'kuku-tour'; let step = 0, sub = ''; try { step = Math.min(6, +sessionStorage.getItem(KEEP) || 0); } catch (e) {}
/* every one of these also lives in a group chat. The switch sits at the top, like the one in Voice Polaroid */
const BOTH = {pressure: ['theo', 'Theo and Mia keep texting.'], mood: ['theo', 'Friday, 5:58pm. How is everybody?'], onekey: ['theo', 'One hand free. Two friends asking.'], puzzle: ['mia', 'Three days, three people. One picture.'], punch: ['mia', 'Mia went for dessert. Without you AND Theo.']}; let grp = false, same = false;
const at = i => { step = i; sub = ''; try { sessionStorage.setItem(KEEP, i); } catch (e) {} };
let cur = null;
const show = v => { for (const i of ['home', 'play', 'group']) $(i).hidden = i !== v; };
function open(k) {
  cur = k; const tour = k === 'evening'; if (tour) k = sub || TOUR[step]; window.TOURING = (tour && step > 0) || same; same = false; TURN++; Group.stop(); document.querySelectorAll('body>.pc,body>.cutg,#play .her').forEach(e => e.remove());
  $('play').classList.remove('two', 'peek'); $('play').classList.toggle('dark', k === 'punch'); $('pn').classList.toggle('go', tour); $('scr').style.cssText = ''; try { speechSynthesis.cancel(); } catch (e) {}
  if (k === 'together') { show('group'); Group.start('all'); return; }
  let p = PLAYS[k]; const G = BOTH[k]; if (G && grp) p = {...p, with: ['theo', 'mia'], group: true, room: 'us three', scene: G[1]}; if (!p) { cur = null; show('home'); return; }
  show('play'); $('pt').textContent = p.t; $('ps').textContent = tour ? `${step + 1} of ${TOUR.length} · ${NAME[k]}` : p.s; $('pn').textContent = tour && step === TOUR.length - 1 ? 'Done' : 'Next'; $('scr').style.transform = '';
  $('sd').replaceChildren(make('div', {style: 'color:#FFDE3B;font-weight:800;font-size:18px;margin-bottom:8px'}, NAME[k]), make('h2', {}, p.t, make('em', {}, p.s)), make('p', {}, p.scene), make('ol', {}, ...p.steps.map(s => make('li', {}, s)))); if (WAYS.some(w => w[0] === k)) $('sd').querySelector('ol').after(make('nav.wayc', {ariaLabel: 'Ways to play'}, ...WAYS.map(([w, n, s]) => make('button', {onclick: () => go(w), ariaPressed: String(w === k)}, make('b', {}, n), make('small', {}, s))))); const st = new Stage(p, $('scr')); st.grp = !!(G && grp); if (G) { const h = $('scr').firstChild; h.style.flexWrap = 'wrap'; h.append(make('nav.tabs', {ariaLabel: 'Who you play with'}, ...[['Just ' + NAMES[G[0]], false], ['Group chat', true]].map(([n, v]) => make('button', {ariaPressed: String(v === grp), onclick: () => { if (v === grp) return; grp = v; same = true; snd.tick(); open(cur); }}, n)))); } if (WAYS.some(w => w[0] === k)) { const h = $('scr').firstChild; h.style.flexWrap = 'wrap'; h.append(make('nav.tabs', {ariaLabel: 'Ways to play'}, ...WAYS.map(([w, n]) => make('button', {onclick: () => go(w), ariaPressed: String(w === k)}, n)))); } p.go(st);
}
function go(k) { if (cur === 'evening' && k !== 'evening' && WAYS.some(w => w[0] === k)) { sub = k; return open('evening'); } if (location.hash.slice(1) === k) open(k); else location.hash = k; }
addEventListener('hashchange', () => open(location.hash.slice(1)));
document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', () => go('all')));
$('pr').addEventListener('click', () => open(cur)); $('pn').addEventListener('click', () => { if (cur === 'evening') { if (step < TOUR.length - 1) { at(step + 1); return open('evening'); } at(0); return go('all'); } const i = ORDER.indexOf(WAYS.some(w => w[0] === cur) ? 'voice' : cur); go(i < ORDER.length - 1 ? ORDER[i + 1] : 'all'); });
const wasAt = micBack(); if (!location.hash && wasAt) location.hash = wasAt; else if (!location.hash && cameBack()) location.hash = cameBack(); else open(location.hash.slice(1));
}
