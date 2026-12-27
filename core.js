/* The small kit behind every prototype: one phone, a chat, a hint, a finger that shows the gesture. */
const NAMES = {you: 'You', theo: 'Max', mia: 'Mia', liv: 'Liv'}, TINT = {you: '#FFDE3B', theo: '#88E1FF', mia: '#FF9ADF', liv: '#C58BFF'}, PLAYS = {};
let AC, OUT; const awake = () => { try { if (!AC) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} AC = new (window.AudioContext || window.webkitAudioContext)(); const g = AC.createGain(), k = AC.createDynamicsCompressor(); g.gain.value = 2.4; g.connect(k).connect(AC.destination); OUT = g; } if (AC.state !== 'running') AC.resume(); } catch (e) {} };
/* iPhone only lets a page make sound from a finished tap, so listen for the end of one too. "playback" plays with the ringer off */
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, awake, true);
const beep = (f, g, t, v = .1, ty = 'triangle', at = 0) => { if (window.MUTE || !AC) return; const o = AC.createOscillator(), a = AC.createGain(), s = AC.currentTime + at; o.type = ty; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(g, s + t); a.gain.setValueAtTime(v, s); a.gain.exponentialRampToValueAtTime(.001, s + t); o.connect(a).connect(OUT); o.start(s); o.stop(s + t); };
/* a burst of noise that slides from one pitch to another: rips, crunches, smashes. A phone speaker can play these */
let NOISE = null; const noisy = (t, f, g, v = .5, at = 0) => { if (window.MUTE || !AC) return; try { if (!NOISE || NOISE.sampleRate !== AC.sampleRate) { NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const n = AC.createBufferSource(), b = AC.createBiquadFilter(), a = AC.createGain(), s = AC.currentTime + at; n.buffer = NOISE; b.type = 'bandpass'; b.Q.value = .8; b.frequency.setValueAtTime(f, s); b.frequency.exponentialRampToValueAtTime(g, s + t); a.gain.setValueAtTime(v, s); a.gain.exponentialRampToValueAtTime(.001, s + t); n.connect(b).connect(a).connect(OUT); n.start(s, Math.random() * .2, t + .02); } catch (e) {} };
/* iPhone can come back from another app with the sound stuck. Putting it to sleep and waking it on the next tap fixes that */
document.addEventListener('visibilitychange', () => { if (AC && document.hidden) try { AC.suspend(); } catch (e) {} });
/* a buzz. iPhone pages have no vibrate; newer ones give a small tick when a switch flips, so flip a hidden one */
let flick = null; const vib = p => { try { if (navigator.vibrate) { if (navigator.userActivation ? navigator.userActivation.hasBeenActive : true) navigator.vibrate(p); return; } if (!/iPhone|iPad/.test(navigator.userAgent)) return; if (!flick) { flick = document.createElement('label'); flick.style.display = 'none'; flick.innerHTML = '<input type="checkbox" switch>'; document.head.append(flick); } flick.click(); owed = performance.now(); if (Array.isArray(p) && p.length > 1) setTimeout(() => flick.click(), 90); } catch (e) {} };
/* iPhone may only allow that tick once the finger is up, so a press gives it again then */
let owed = 0; addEventListener('touchend', () => { if (flick && performance.now() - owed < 500) { owed = 0; try { flick.click(); } catch (e) {} } }, true);
/* since iOS 26.5 only a real finger on a real switch can be felt, so an invisible one lies over what you press */
const feel = el => { if (!(window.FEELTEST || (/iPhone|iPad/.test(navigator.userAgent) && !navigator.vibrate)) || el.querySelector(':scope>.tk')) return; const i = make('input', {type: 'checkbox', tabIndex: -1, ariaHidden: 'true'}), l = make('label.tk', {ariaHidden: 'true'}, i); i.setAttribute('switch', ''); i.addEventListener('click', e => e.stopPropagation()); el.append(l); };
/* right is bright and goes up, wrong is dull and goes down. Both can be felt */
const snd = {pop: () => beep(520, 760, .09), yes: () => { beep(784, 784, .1, .16); beep(1175, 1175, .22, .18, 'triangle', .09); vib([18, 40, 30]); }, win: () => { [523, 659, 784, 1047].forEach((f, i) => beep(f, f, .2, .16, 'triangle', i * .09)); vib([20, 40, 20, 40, 60]); }, no: () => { beep(170, 110, .16, .3, 'square'); beep(130, 70, .26, .32, 'square', .15); vib([90, 60, 140]); }, hit: () => { noisy(.14, 1500, 350, .7); beep(400, 130, .15, .32, 'square'); vib(28); }, tick: () => beep(420, 520, .05, .1)};
/* the same answer for the eye, for phones that cannot buzz */
const jolt = (el, ok) => el.animate(ok ? [{scale: 1}, {scale: 1.14}, {scale: .97}, {scale: 1}] : [0, -11, 10, -8, 6, 0].map(x => ({translate: x + 'px 0'})), {duration: ok ? 320 : 380, easing: 'ease-out'});
/* make('div.a.b', {props}, ...children) */
function make(sel, p, ...kids) { const [t, ...c] = sel.split('.'), e = document.createElement(t || 'div'); e.className = c.join(' '); for (const k in p || {}) k === 'style' ? e.style.cssText = p[k] : k.startsWith('on') ? e.addEventListener(k.slice(2), p[k]) : k in e ? e[k] = p[k] : e.setAttribute(k, p[k]); e.append(...kids.filter(x => x != null)); return e; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), any = a => a[Math.random() * a.length | 0];
/* a picture: one emoji on a flat colour */
const pic = (emo, bg, tag, z) => make('div.pc', {style: `background:${bg};${z ? '--z:' + z + 'px' : ''}`}, make('span', {ariaHidden: true}, emo), tag ? make('small', {}, tag) : null);
/* a real photo: ph('cat', 'tag', size) */
const ph = (name, tag, z) => make('div.pc', {style: z ? '--z:' + z + 'px' : ''}, make('img', {src: `photos/${name}.jpg`, alt: name, draggable: false}), tag ? make('small', {}, tag) : null);
/* a face on a canvas: photos of you in five moods, or your own photo if you gave one */
const shot = (() => { const m = {}; return s => { if (!m[s]) { m[s] = new Image(); m[s].src = s; } return m[s]; }; })();
const faceSrc = F => F.src ? F.src : F.who === 'theo' ? 'photos/theo-face.jpg' : FACE.you.photo ? FACE.you.src : `photos/you-${F.mood}.webp`;
for (const m of ['aura', 'awk', 'dying', 'dead', 'sad', 'delulu']) shot(`photos/you-${m}.webp`);
function drawFace(cv, F, o = {}) { const d = Math.min(2, devicePixelRatio || 1), w = Math.round((o.w || cv.clientWidth) * d), h = Math.round((o.w || cv.clientHeight) * d), i = shot(faceSrc(F)); if (!w || !i.complete || !i.naturalWidth) return; cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.translate(w / 2 + (o.x || 0) * w / 240, h * .5 + (o.y || 0) * w / 240); x.rotate(o.r || 0); const k = F.who === 'theo' ? 1.06 : .92, s = 1 + (F.open || 0) * .14; x.scale(k * s, k * s); if (F.src) { x.beginPath(); x.arc(0, 0, w / 2, 0, 7); x.clip(); } x.drawImage(i, -w / 2, -w / 2, w, w); }
const faceCard = (mood, bg, z) => { const c = make('canvas'), F = {who: 'joy', mood}, b = make('div.pc', {style: `background:${bg};${z ? '--z:' + z + 'px' : ''}`}, c), i = shot(faceSrc(F)), go = () => drawFace(c, F, {w: 240}); go(); if (!i.complete) i.addEventListener('load', go, {once: true}); return b; };
let TURN = 0;
class Stage {
  constructor(p, scr) {
    this.id = ++TURN; this.scr = scr; scr.textContent = ''; scr.className = 'ph'; this.group = !!p.group; const w = p.with;
    const fs = make('span.faces'); w.forEach(x => fs.append(ava(x)));
    this.th = make('div.th', {role: 'log'}, make('div.scn', {}, p.scene)); this.dock = make('div.dk'); this.hintEl = make('div.ht', {ariaLive: 'polite'});
    scr.append(make('header', {}, fs, make('div', {}, make('b', {}, p.room || w.map(x => NAMES[x]).join(', ')), make('small', {}, 'online'))), this.th, this.dock);
  }
  get ok() { return this.id === TURN; }
  /* waits, and simply never comes back if you left the prototype */
  wait(ms) { return new Promise(r => setTimeout(() => this.ok && r(), ms)); }
  raf(fn) { let last = performance.now(); const f = t => { if (!this.ok) return; const dt = Math.min(.04, (t - last) / 1000); last = t; if (fn(dt, t / 1000) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  hint(t) { if (!this.hintEl.isConnected) this.dock.prepend(this.hintEl); this.hintEl.textContent = t; }
  /* one round is over. The front of the app decides what to point at next */
  did() {}
  /* this play walked on into another one without leaving the page */
  now() {}
  down() { this.th.scrollTo({top: this.th.scrollHeight, behavior: 'smooth'}); }
  put(from, what, quiet) { const same = this.last === from; this.last = from; const c = make('div.c', {}, typeof what === 'string' ? make('div.bub', {}, what) : what), m = make('div.m' + (from === 'you' ? '.me' : '') + (same ? '.same' : ''), {}, this.group ? make('div.n', {}, NAMES[from]) : make('div'), ava(from), c); this.th.append(m); if (!quiet) { snd.pop(); this.down(); setTimeout(() => this.ok && this.down(), 80); } return m; }
  note(t) { this.last = null; this.th.append(make('div.note', {}, t)); this.down(); }
  async say(from, t, ms) { const d = make('div.m', {}, make('div'), ava(from), make('div.c', {}, make('div.bub.dots', {}, make('i'), make('i'), make('i')))); this.th.append(d); this.down(); await this.wait(ms || 700 + Math.min(1200, String(t).length * 34 || 900)); d.remove(); return this.put(from, t); }
  /* a finger that shows what to do until you touch something */
  finger(el, kind) { this.unfinger(); const f = make('div.fing'), b = this.scr.getBoundingClientRect(), r = el.getBoundingClientRect(); f.style.left = r.left - b.left + r.width / 2 + 'px'; f.style.top = r.top - b.top + r.height / 2 + 'px'; this.scr.append(f); this.fg = f;
    const K = {tap: [[{transform: 'scale(1.25)', opacity: 0}, {transform: 'scale(1)', opacity: 1}, {transform: 'scale(.75)', opacity: 1}, {transform: 'scale(1.1)', opacity: 0}], 1200], mash: [[{transform: 'scale(1.15)'}, {transform: 'scale(.75)'}], 180], hold: [[{transform: 'scale(1.3)', opacity: 0}, {transform: 'scale(.8)', opacity: 1, offset: .2}, {transform: 'scale(.8)', opacity: 1, offset: .85}, {transform: 'scale(1.2)', opacity: 0}], 2400], down: [[{transform: 'none', opacity: 0}, {transform: 'scale(.85)', opacity: 1, offset: .2}, {transform: 'translateY(150px) scale(.85)', opacity: 1, offset: .8}, {transform: 'translateY(150px)', opacity: 0}], 1900], up: [[{transform: 'none', opacity: 0}, {transform: 'scale(.85)', opacity: 1, offset: .2}, {transform: 'translateY(-150px) scale(.85)', opacity: 1, offset: .8}, {transform: 'translateY(-150px)', opacity: 0}], 1900], shake: [[{transform: 'translateX(-46px)'}, {transform: 'translateX(46px)'}], 260], nod: [[{transform: 'translateY(-46px)'}, {transform: 'translateY(46px)'}], 260], twice: [[{transform: 'scale(1.2)', opacity: 0}, {transform: 'scale(.75)', opacity: 1, offset: .15}, {transform: 'scale(1.1)', offset: .25}, {transform: 'scale(.75)', opacity: 1, offset: .35}, {transform: 'scale(1.2)', opacity: 0, offset: .55}, {opacity: 0}], 1700]}[kind];
    f.animate(K[0], {duration: K[1], iterations: Infinity, direction: ['shake', 'nod', 'mash'].includes(kind) ? 'alternate' : 'normal', easing: 'ease-in-out'}); this.scr.addEventListener('pointerdown', () => { if (this.fg === f) this.unfinger(); }, {once: true}); }
  unfinger() { if (this.fg) this.fg.remove(); this.fg = null; }
  layer(...k) { const l = make('div.lay', {}, ...k); this.scr.append(l); l.style.top = this.scr.firstChild.offsetHeight + 'px'; return l; }
}
const ava = w => { const i = make('i.av'); i.style.backgroundColor = TINT[w]; i.style.backgroundImage = `url("${FACE[w].photo ? FACE[w].src : AV[w]}")`; if (FACE[w].photo) i.style.backgroundSize = 'cover'; return i; };
/* follow one pointer from press to release */
function grab(el, {start, move, end}) { let id = null, x0, y0; el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => { if (id !== null || el.dataset.off) return; if (start && start(e) === false) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; try { el.setPointerCapture(id); } catch (x) {} });
  el.addEventListener('pointermove', e => { if (e.pointerId === id) move && move(e.clientX - x0, e.clientY - y0, e); });
  const up = e => { if (e.pointerId === id) { id = null; end && end(e.clientX - x0, e.clientY - y0, e); } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); }
/* iPhone lays its keyboard over the page. While you type, the page is only as tall as what is left above it */
if (window.visualViewport) { const vv = visualViewport, fit = () => { const a = document.activeElement, kb = !!a && /INPUT|TEXTAREA/.test(a.tagName) && !/checkbox|file|range/.test(a.type) && innerHeight - vv.height > 120; document.body.classList.toggle('kb', kb); document.body.style.height = kb ? vv.height + 'px' : ''; if (kb || scrollY) scrollTo(0, 0); }; vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); addEventListener('focusout', () => setTimeout(fit, 60)); }
