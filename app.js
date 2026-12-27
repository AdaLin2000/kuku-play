{
const $ = i => document.getElementById(i), ORDER = ['pressure', 'mood', 'onekey', 'puzzle', 'voice', 'punch', 'catch', 'dupe', 'haptics', 'side', 'drop'];
const NAME = {voice: 'Voice Polaroid', pressure: 'Pressure Camera', onekey: 'One Key', puzzle: 'Puzzle Reply', mood: 'Mood Swing', punch: 'Prank It', dupe: 'Dupe This', haptics: 'Haptics', side: 'Side Quest', outside: 'Lock Screen & Widget', catch: 'Catch', drop: 'Drop It', evening: 'One evening', relay: 'Voice Polaroid', guess: 'Voice Polaroid', week: 'Voice Polaroid'};
const LATER = 'dupe';
/* four ways to use one thing, switched at the top of the chat */
const WAYS = [['voice', 'Voice note', 'Send one to Mia'], ['guess', 'Draw & guess', 'Group chat game'], ['relay', 'Pass it on', 'One drawing, three people'], ['week', 'Our week', 'Everything you said, to share']];
/* yellow is for things to tap, so no picture sits on yellow */
const tile = p => make('i', {style: 'overflow:hidden;background:' + p.bg, ariaHidden: true}, p.ph ? make('img', {src: `photos/${p.ph}.jpg`, alt: ''}) : p.face ? make('img', {src: `photos/you-${p.face}.webp`, alt: ''}) : p.emo);
/* the small pictures: each one shows the thing you do, with our own photos */
const ph = (n, css) => `<img src="photos/${n}" alt="" style="${css}">`, say = (t, css) => `<b class="tb" style="${css}">${t}</b>`, em = (e, css) => `<s style="${css}">${e}</s>`;
const half = (k, css) => `<img src="torn/legs.jpg" alt="" style="left:5px;top:5px;width:66px;height:66px;${css}">`, RIP = [[52, 0], [45, 16], [55, 30], [46, 47], [56, 62], [47, 80], [53, 100]].map(q => q.join('% ') + '%');
const PICS = {
  break: ['#6E2F86', half(0, `clip-path:polygon(0 0,${RIP.join(',')},0 100%);translate:-4px 2px;rotate:-6deg`) + half(1, `clip-path:polygon(100% 0,${RIP.join(',')},100% 100%);translate:5px -2px;rotate:6deg`) + em('👊', 'left:24px;top:25px;font-size:28px')],
  react: ['#FF9ADF', say('<del>lol</del>', 'left:7px;top:9px;font-size:16px') + ph('you-delulu.webp', 'right:-3px;bottom:-5px;width:56px;rotate:8deg')],
  pressure: ['#C58BFF', say('we broke up', 'left:5px;top:8px;font-size:10px;padding:5px 0;width:66px;text-align:center;transform:perspective(60px) rotateX(-14deg)') + em('👆', 'left:27px;top:20px;font-size:25px') + ph('you-dead.webp', 'left:2px;bottom:3px;width:21px') + ph('you-dying.webp', 'right:-3px;bottom:-4px;width:43px')],
  onekey: ['#6FCB6A', '<b class="tp"></b>' + em('✊', 'left:25px;top:23px;font-size:30px;rotate:-14deg') + '<b class="kn" style="left:15px;top:14px;width:46px;height:46px"></b><b class="kn" style="left:7px;top:6px;width:62px;height:62px;opacity:.5"></b>'],
  puzzle: ['#88E1FF', ph('cafe.jpg', 'left:7px;top:7px;width:33px;height:36px;border:2px solid #fff;rotate:-4deg') + ph('cat.jpg', 'right:6px;top:9px;width:31px;height:27px;border:2px solid #fff;rotate:5deg') + ph('drink.jpg', 'left:9px;bottom:6px;width:27px;height:27px;border:2px solid #fff;rotate:4deg') + ph('rain.jpg', 'right:6px;bottom:7px;width:35px;height:33px;border:2px solid #fff;rotate:-3deg')],
  punch: ['#241961', ph('dessert.jpg', 'inset:0;width:100%;height:100%') + em('👊', 'left:18px;top:20px;font-size:36px')],
  catch: ['#FF9ADF', em('🎈', 'left:22px;top:0;font-size:30px;rotate:10deg') + say('not it!', 'left:3px;top:6px;font-size:9px;padding:3px 5px') + ['mia', 'theo', 'liv'].map((n, i) => ph(n + '-face.jpg', `left:${4 + i * 23}px;bottom:${i === 1 ? 5 : 11}px;width:23px;height:23px;border-radius:50%;border:2px solid #fff`)).join('')],
  side: ['#241961', ph('cat.jpg', 'inset:0;width:100%;height:100%') + '<b class="ps"></b>' + say('come look', 'left:6px;bottom:6px;font-size:10px')],
  drop: ['#241961', ph('dessert.jpg', 'inset:0;width:100%;height:100%;filter:brightness(.75)') + '<b class="sl"></b>' + ph('raccoon.jpg', 'left:28px;top:12px;width:34px;height:38px;border:2px solid #fff;border-radius:6px;rotate:9deg') + em('👆', 'left:42px;top:40px;font-size:25px')]};
const art = k => { const [bg, html] = PICS[k], i = make('i.pi', {ariaHidden: true, style: 'background:' + bg}); i.innerHTML = html; return i; };
const INFO = PLAYS;
/* the front page: a picture, a name, one short line. Everything else waits inside */
const LINE = {voice: 'Say it. It draws itself.', pressure: 'Tap their text. Harder, bigger face.', onekey: 'Hands full? Knock on your phone.', puzzle: '“wyd?” Send your day as a collage.', mood: 'Shake it or nod it.', punch: 'Wreck it. She’ll owe you.', dupe: 'Make yours worse.', haptics: 'A buzz for each answer.', side: 'Mid-game, Mia yells: come look!', outside: 'Answer without opening it.', catch: 'Drop it and you have to do it.', drop: '“Who was your date?” Drop in a raccoon.'};
const wideOne = (k, pic, t) => $('gr').append(make('button.big', {onclick: () => { at(0); go(k); }}, pic, make('span', {}, make('b', {}, t), make('span', {}, '7 unhinged ways to text back'))));
/* two ways in. Break It is its own page, torn/, and has a way back to here. It is a whole thing of its own. Prank It stays in React, played in the chat */
$('gr').append(make('button.big', {onclick: () => { location.href = 'torn/'; }}, art('break'), make('span', {}, make('b', {}, 'Break It'), make('span', {}, 'POV: you ruin your bestie’s 3AM'))));
wideOne('evening', art('react'), 'Don’t just say lol');
$('gr').append(make('div.ltr', {}, make('b', {}, 'Pick your chaos')));
for (const k of ORDER) { if (k === LATER) { $('gr').append(make('div.ltr', {}, make('b', {}, 'Still thinking'))); } $('gr').append(make('button', {onclick: () => go(k)}, PICS[k] ? art(k) : tile(INFO[k]), make('span', {}, make('b', {}, NAME[k]), make('span', {}, LINE[k])))); }
/* React: the seven plays as one evening in one group chat. One short round of each, always the newest version, then
   the next one starts by itself and the chat so far stays above it. One lock screen at the start. The yellow button skips */
const TOUR = ORDER.slice(0, 7), KEEP = 'kuku-tour'; let step = 0, past = [], trio = true; try { step = Math.min(TOUR.length - 1, +sessionStorage.getItem(KEEP) || 0); } catch (e) {}
const TALE = {pressure: 'Friday, 5:58pm. Max and Mia keep texting.', mood: '6:30pm. How is everybody?', onekey: '7:15pm. A drink in one hand.', puzzle: '9pm. They want to know about your day.', voice: '10:20pm. Too much to type.', punch: '11pm. Mia had dessert. Without you AND Max.', catch: '11:40pm. Liv and Jas are here too. And nobody has booked Saturday.'};
const ONLY = {pressure: 'Friday, 5:58pm. Max keeps texting.', puzzle: '9pm. Mia wants to know about your day.', punch: '11pm. Mia had dessert. Without you.'};
const onward = () => { past = [...$('scr').querySelectorAll('.th>*')].filter(e => !e.querySelector('.dots')).slice(-16); at(step + 1); open('evening'); };
/* every one of these also lives in a group chat. The switch sits at the top, like the one in Voice Polaroid */
const BOTH = {pressure: ['theo', 'Max and Mia keep texting.'], mood: ['theo', 'Friday, 5:58pm. How is everybody?'], onekey: ['theo', 'One hand free. Two friends asking.'], puzzle: ['mia', 'Three days, three people. One picture.'], punch: ['mia', 'Mia went for dessert. Without you AND Max.']}; let grp = false, same = false;
const at = i => { step = i; try { sessionStorage.setItem(KEEP, i); } catch (e) {} };
let cur = null, form = 'chat', sub = ''; /* sub: in React one step can walk on into the next game. Switching the screen stays in that game */
/* where you play it: in the chat, on the lock screen (with the Dynamic Island), or in a widget. Every one you finish gets a
   tick, and the next one lights up */
const PLAYED = {}, TRY = {chat: 'Now in the chat', lock: 'Now on your lock screen', widget: 'Now in a widget'};
const fbar = make('nav.fbr', {ariaLabel: 'Where you play it'}); $('play').querySelector('.in').before(fbar);
const show = v => { document.body.classList.toggle('dark', v !== 'home'); for (const i of ['home', 'play', 'group']) $(i).hidden = i !== v; };
function open(k) { if (!same || k !== 'evening') sub = ''; document.querySelectorAll('.fcall').forEach(e => e.remove());
  cur = k; const tour = k === 'evening'; if (tour) k = TOUR[step]; const old = tour && trio ? past : []; past = []; window.TOURING = (tour && step > 0) || same; same = false; TURN++; Group.stop(); document.querySelectorAll('body>.pc,body>.cutg,#play .her').forEach(e => e.remove());
  $('play').classList.remove('two', 'peek'); document.body.classList.add('dark'); $('pn').classList.toggle('go', tour); $('scr').style.cssText = ''; try { speechSynthesis.cancel(); } catch (e) {}
  if (k === 'together') { show('group'); Group.start('all'); return; }
  let p = PLAYS[k]; /* Catch needs the whole group, so it has no version for two */
  const G = p && p.group ? null : tour ? [(BOTH[k] || ['mia'])[0], TALE[k]] : BOTH[k], all = tour ? trio : grp; if (tour) p = {...p, scene: ONLY[k] || TALE[k]}; if (G && all) p = {...p, with: k === 'pressure' ? ['theo', 'mia', 'liv'] : ['theo', 'mia'], group: true, room: k === 'pressure' ? 'the group' : 'us three', scene: G[1]}; if (!p) { cur = null; show('home'); return; }
  show('play'); $('pt').textContent = p.t; $('ps').textContent = tour ? `${step + 1} of ${TOUR.length} · ${NAME[k]}` : p.s; $('pn').textContent = tour && step === TOUR.length - 1 ? 'Done' : 'Next'; $('scr').style.transform = '';
  $('sd').replaceChildren(make('div', {style: 'color:#FFDE3B;font-weight:800;font-size:18px;margin-bottom:8px'}, NAME[k]), make('h2', {}, p.t, make('em', {}, p.s)), make('p', {}, p.scene), make('ol', {}, ...p.steps.map(s => make('li', {}, s)))); if (WAYS.some(w => w[0] === k)) $('sd').querySelector('ol').after(make('nav.wayc', {ariaLabel: 'Ways to play'}, ...WAYS.map(([w, n, s]) => make('button', {onclick: () => go(w), ariaPressed: String(w === k)}, make('b', {}, n), make('small', {}, s))))); const st = new Stage(p, $('scr')); st.grp = !!(G && all);
  if (tour) { const sc = st.th.firstChild; old.forEach(e => { e.inert = true; }); sc.before(...old); if (old.length) { const end = () => { st.th.scrollTop = st.th.scrollHeight; }; end(); requestAnimationFrame(end); } let gone = false;
    st.tour = async () => { if (gone) return; gone = true; st.unfinger(); await st.wait(1100); if (step < TOUR.length - 1) { st.dock.replaceChildren(st.hintEl); st.hint('Next: ' + NAME[TOUR[step + 1]]); await st.wait(1500); return onward(); }
      st.note('One evening. Seven ways to answer'); await st.say(all || p.group ? 'theo' : 'mia', 'best chat of my day'); at(0); st.dock.replaceChildren(st.hintEl, make('div.rw', {}, make('button.yb', {onclick: () => open('evening')}, 'Play again'), make('button.gb', {style: 'height:58px', onclick: () => go('all')}, 'See them all'))); st.hint('Go deeper into any of them'); }; }
  if (G) { const h = $('scr').firstChild; h.style.flexWrap = 'wrap'; h.append(make('nav.tabs.duo', {ariaLabel: 'Who you play with'}, ...[[NAMES[G[0]], false], ['Group', true]].map(([n, v]) => make('button', {ariaPressed: String(v === all), onclick: () => { if (v === all) return; if (tour) trio = v; else grp = v; same = true; snd.tick(); open(cur); }}, n)))); } if (!tour && WAYS.some(w => w[0] === k)) { const h = $('scr').firstChild; h.style.flexWrap = 'wrap'; h.append(make('nav.tabs', {ariaLabel: 'Ways to play'}, ...WAYS.map(([w, n]) => make('button', {onclick: () => go(w), ariaPressed: String(w === k)}, n)))); }
  const can = hasForm(k) && !p.lone; fbar.hidden = !can; if (can) fbar.replaceChildren(...FORMS.map(([f, n]) => make('button', {ariaPressed: String(f === form), onclick: () => { if (f === form) return; form = f; same = true; snd.tick(); open(cur); }}, n)));
  const seen = PLAYED[k] = PLAYED[k] || new Set(), left = () => FORMS.map(f => f[0]).filter(f => !seen.has(f)), tabs = () => FORMS.forEach(([f, n], i) => { const b = fbar.children[i]; b.classList.toggle('dn', seen.has(f)); b.ariaLabel = n + (seen.has(f) ? ', played' : ''); }); if (can) tabs();
  const NEXT = () => { const w = WAYS.findIndex(x => x[0] === k); if (w >= 0 && w < 2) return WAYS[w + 1][0]; const i = ORDER.indexOf(WAYS.some(w => w[0] === k) ? 'voice' : k); return i >= 0 && NAME[ORDER[i + 1]] ? ORDER[i + 1] : ''; };
  /* quiet: the end card has its own button, so nothing pops up. In the chat a small label points at the tab */
  if (can && !tour) st.did = quiet => { if (!st.ok) return; const fresh = !seen.has(form); seen.add(form); tabs(); const f = left()[0], b = fbar.children[FORMS.findIndex(x => x[0] === f)];
    if (!f) { const n = NEXT(); return {all: true, t: n ? 'Next: ' + (WAYS.some(x => x[0] === n) && n !== 'voice' ? WAYS.find(x => x[0] === n)[1] : NAME[n]) : 'See them all', go: () => { form = 'chat'; go(n || 'all'); }}; } if (!quiet && fresh) { [...fbar.children].forEach(x => x.classList.toggle('nx', x === b)); const r = b.getBoundingClientRect(), t = make('button.fcall', {onclick: () => b.click()}, TRY[f]); document.body.append(t); const w = t.offsetWidth; t.style.top = r.bottom + 12 + 'px'; const L = clamp(r.left + r.width / 2 - w / 2, 10, innerWidth - w - 10); t.style.left = L + 'px'; t.style.setProperty('--at', r.left + r.width / 2 - L + 'px'); setTimeout(() => t.remove(), 9000); }
    return {t: TRY[f], go: () => b.click()}; };
  st.now = w => { if (!tour || !st.ok) return; sub = w === k ? '' : w; $('pt').textContent = PLAYS[w].t; };
  const run = tour && sub ? sub : k; if (run !== k) $('pt').textContent = PLAYS[run].t; can && form !== 'chat' ? playForm(st, run, form) : PLAYS[run].go(st);
}
function go(k) { if (location.hash.slice(1) === k) open(k); else location.hash = k; }
addEventListener('hashchange', () => open(location.hash.slice(1)));
document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', () => go('all')));
$('pr').addEventListener('click', () => open(cur)); $('pn').addEventListener('click', () => { if (cur === 'evening') { if (step < TOUR.length - 1) return onward(); at(0); return go('all'); } const i = ORDER.indexOf(WAYS.some(w => w[0] === cur) ? 'voice' : cur); go(i < ORDER.length - 1 ? ORDER[i + 1] : 'all'); });
const wasAt = micBack(); if (!location.hash && wasAt) location.hash = wasAt; else if (!location.hash && cameBack()) location.hash = cameBack(); else open(location.hash.slice(1));
}
