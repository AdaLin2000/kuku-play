/* Make your face the emoji. The camera shows one emoji at a time; you copy it, a line runs around your photo as your face gets
   closer, and when it has gone all the way round the picture takes itself. Six faces: three that agree, three that do not, each stronger
   than the last. Reading the face happens in this browser (Google's MediaPipe): no picture leaves the phone. The faces
   are kept until this tab is closed. Where the reader cannot load, the same emojis run on a 3, 2, 1. */
window.FACES = {yes: [], no: []};
{
const STORE = 'kuku-faces'; try { const f = JSON.parse(sessionStorage.getItem(STORE) || 'null'); if (f && f.yes && f.no) FACES = f; } catch (e) {}
const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(FACES)); } catch (e) {} };
const SAMPLE = {yes: ['aura', 'delulu', 'dying'], no: ['awk', 'sad', 'dead']};
const n = (v, a) => clamp(v / a, 0, 1), two = (b, k) => (b[k + 'Left'] + b[k + 'Right']) / 2;
/* how close a face is to each emoji, 0 to 1, from the 52 muscle readings */
const EMO = [
  {d: 'yes', e: '🙂', t: 'Small smile', like: b => n(two(b, 'mouthSmile'), .5) * (1 - .6 * n(b.jawOpen - .15, .3))},
  {d: 'yes', e: '🤩', t: 'Big smile, mouth open', like: b => .4 * n(two(b, 'mouthSmile'), .6) + .35 * n(b.jawOpen, .3) + .25 * n(Math.max(two(b, 'browOuterUp'), b.browInnerUp), .35)},
  {d: 'yes', e: '😆', t: 'Laugh. Squeeze your eyes shut', like: b => .45 * n(two(b, 'mouthSmile'), .65) + .55 * n(Math.max(two(b, 'eyeSquint'), two(b, 'eyeBlink')), .6)},
  {d: 'no', e: '😬', t: 'Show your teeth', like: b => (.6 * n(two(b, 'mouthStretch'), .4) + .4 * n(two(b, 'mouthUpperUp'), .35)) * (1 - .7 * n(two(b, 'mouthSmile'), .5))},
  {d: 'no', e: '☹️', t: 'Pull your mouth down', like: b => (.75 * n(Math.max(two(b, 'mouthFrown'), b.mouthShrugLower * .6, b.mouthPucker * .3), .27) + .25 * n(Math.max(b.browInnerUp, two(b, 'browDown')), .4)) * (1 - n(two(b, 'mouthSmile'), .4))},
  {d: 'no', e: '😱', t: 'Scream. No sound needed', like: b => (.6 * n(b.jawOpen, .45) + .4 * n(Math.max(b.browInnerUp, two(b, 'browOuterUp'), two(b, 'eyeWide')), .35)) * (1 - .7 * n(two(b, 'mouthSmile'), .5))}];
window.EMOLIKE = EMO.map(x => x.like);
const idx = i => i % 3, got = i => FACES[EMO[i].d][idx(i)];
/* drawn big, so it stays sharp at any size */
const big = x => { const a = make('canvas', {width: 320, height: 320, role: 'img', ariaLabel: x.e}), k = a.getContext('2d'); k.font = '256px "Apple Color Emoji","Noto Color Emoji",sans-serif'; k.textAlign = 'left'; k.textBaseline = 'alphabetic'; const m = k.measureText(x.e); k.fillText(x.e, 160 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, 160 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); return a; };
window.haveFaces = () => FACES.yes.some(Boolean) || FACES.no.some(Boolean);
/* any picture from the chat can take the place of your face: then it is the picture that gets happier or worse */
const CHAT = ['theo', 'mia-face', 'raccoon', 'party', 'cat', 'scream', 'dog', 'shock', 'yawn']; window.FACEPIC = null;
window.WARP = {yes: ['none', 'rotate(-7deg) scale(1.14)', 'rotate(9deg) scale(1.5,1.16)'], no: ['rotate(3deg)', 'scale(1.12,.82) rotate(-5deg)', 'scale(1.6,.72) rotate(9deg)']}; window.TONE = {yes: ['none', 'saturate(1.5) brightness(1.06)', 'saturate(2.6) contrast(1.35)'], no: ['saturate(.7)', 'saturate(.35) brightness(.85)', 'hue-rotate(150deg) contrast(1.6) brightness(.8)']};
window.facePick = on => { const own = make('input', {type: 'file', accept: 'image/*', hidden: true}), box = make('div.fpk', {role: 'group', ariaLabel: 'Your face, or a photo from the chat'}); const draw = () => box.replaceChildren(...[null, ...CHAT.map(k => `photos/${k}.jpg`), ...(FACEPIC && !FACEPIC.startsWith('photos/') ? [FACEPIC] : [])].map(src => make('button', {ariaPressed: String(FACEPIC === src), ariaLabel: src ? 'Photo from the chat' : 'Your face', onclick: () => { FACEPIC = src; snd.tick(); vib(10); draw(); on(); }}, make('img', {src: src || FACES.yes[0] || 'photos/you-delulu.webp', alt: '', draggable: false}))), make('button.add', {ariaLabel: 'A photo of your own', onclick: () => own.click()}, '+'), own); own.addEventListener('change', () => { const f = own.files[0]; own.value = ''; if (!f) return; const r = new FileReader(); r.onload = () => { FACEPIC = r.result; draw(); on(); }; r.readAsDataURL(f); }); draw(); return box; };
window.faceOf = (dir, k) => FACEPIC ? make('div.fcam', {}, make('img', {src: FACEPIC, alt: 'A photo from the chat', draggable: false, style: `transform:${WARP[dir][k]};filter:${TONE[dir][k]}`})) : FACES[dir][k] ? make('div.fcam', {}, make('img', {src: FACES[dir][k], alt: 'Your face', draggable: false})) : make('img.fst', {src: `photos/you-${SAMPLE[dir][k]}.webp`, alt: 'Joy’s face', draggable: false});
/* allowing the camera can reload the page, so remember that you were on your way here */
const KEY = 'kuku-cam', keep = v => { try { v ? sessionStorage.setItem(KEY, Date.now() + '|' + location.hash.slice(1)) : sessionStorage.removeItem(KEY); } catch (e) {} };
window.cameBack = () => { try { const [t, h] = (sessionStorage.getItem(KEY) || '').split('|'); return Date.now() - (+t || 0) < 60000 ? h || 'pressure' : ''; } catch (e) { return ''; } };

/* the reader, loaded once, the first time the camera opens */
const LIB = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0', MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'; let reader = null;
const read = () => reader = reader || (async () => { const m = await import(LIB + '/vision_bundle.mjs'), f = await m.FilesetResolver.forVisionTasks(LIB + '/wasm'); return m.FaceLandmarker.createFromOptions(f, {baseOptions: {modelAssetPath: MODEL}, outputFaceBlendshapes: true, runningMode: 'VIDEO', numFaces: 1}); })().catch(() => { reader = null; return null; });

/* o.intro: a first page that says what is coming, with a way out. Answers true when there are faces to use */
window.filmFaces = async (c, o = {}) => {
  if (o.intro) { const go = await new Promise(r => { const l = c.layer(make('div.fintro', {}, big(EMO[2]), make('b', {}, '→'), make('img', {src: 'photos/you-dying.webp', alt: 'Joy making the same face'})), make('h3', {style: 'font-size:32px'}, 'Make your face the emoji'), make('button.yb', {onclick: () => { l.remove(); r(true); }}, 'Open the camera'), make('button.gb', {onclick: () => { l.remove(); r(false); }}, 'Use Joy’s face')); }); if (!go) return false; }
  return new Promise(done => {
    let at = Math.max(0, EMO.findIndex((x, i) => !got(i))), stream = null, shut = false, bar = 0, busy = true, look = null, state = 'wait', since = 0, mark = 0, one = false; if (EMO.every((x, i) => got(i))) at = 0;
    const v = make('video', {muted: true, playsInline: true, autoplay: true}), num = make('b.fnum', {}), msg = make('div.fmsg', {}, 'Allow the camera'), RING = '<path d="M50 2H86a12 12 0 0 1 12 12V86a12 12 0 0 1-12 12H14a12 12 0 0 1-12-12V14a12 12 0 0 1 12-12z" pathLength="100"/>', track = make('div.fring', {role: 'progressbar', ariaLabel: 'How close you are', innerHTML: `<svg viewBox="0 0 100 100" aria-hidden="true">${RING}${RING}</svg>`}), fill = track.querySelector('path:last-child'), view = make('div.fbox', {}, v, msg, num, track), emo = make('div.femo', {}), h = make('h3', {}), row = make('div.fth.six', {}), dock = make('div.rw', {style: 'min-height:58px'});
    const l = c.layer(row, make('div.fcue', {}, emo, h), view, dock); l.classList.add('fcm'); l.style.top = l.parentNode.firstChild.offsetHeight + 'px';
    const pick = make('input', {type: 'file', accept: 'image/*', hidden: true}); pick.setAttribute('capture', 'user'); l.append(pick);
    const end = ok => { if (shut) return; shut = true; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; keep(false); l.remove(); done(ok); };
    const btn = (t, f, ghost) => make(ghost ? 'button.gb' : 'button.yb', {style: ghost ? 'height:58px' : '', onclick: f}, t);
    const iv = setInterval(() => { if (!c.ok || shut) { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; clearInterval(iv); } }, 400);
    const thumbs = () => row.replaceChildren(...EMO.map((x, i) => make('button' + (i === at ? '.on' : ''), {ariaLabel: x.t, onclick: () => { if (state === 'snap') return; one = state === 'end'; at = i; next(); }}, got(i) ? make('img', {src: got(i), alt: ''}) : big(x))));
    const set = p => { bar = clamp(p, 0, 1); fill.style.strokeDashoffset = 100 - bar * 100; fill.style.opacity = bar > .01 ? 1 : 0; track.ariaValueNow = Math.round(bar * 100); track.classList.toggle('hot', bar > .74); };
    function next() { state = 'go'; busy = false; since = performance.now(); mark = 0; set(0); const x = EMO[at]; emo.replaceChildren(big(x)); emo.animate([{transform: 'scale(.3) rotate(-20deg)'}, {transform: 'scale(1.15)'}, {transform: 'none'}], 320); h.textContent = x.t; view.hidden = false; view.classList.remove('all'); thumbs(); foot(); if (stream && !look) count(); }
    const foot = late => dock.replaceChildren(...(stream ? late ? [btn('Take it anyway', () => shoot(), true)] : [] : state === 'cam' ? [] : [btn('Take a photo', () => pick.click())]), ...(late && stream ? [] : [btn(haveFaces() ? 'That’s enough' : 'Not now', () => end(haveFaces()), true)]));
    function finish() { state = 'end'; view.hidden = true; at = -1; thumbs(); emo.replaceChildren(...EMO.map((x, i) => faceOf(x.d, idx(i)))); emo.classList.add('all'); h.textContent = 'Your face is the emoji'; dock.replaceChildren(btn('Use my faces', () => end(true)), make('div.jsub', {}, 'Tap a small one to redo it')); snd.win(); }
    function store(src, w, hh, flip) { const s = Math.min(w, hh), o = make('canvas', {width: 420, height: 420}), x = o.getContext('2d'); if (flip) { x.translate(420, 0); x.scale(-1, 1); } x.drawImage(src, (w - s) / 2, (hh - s) / 2, s, s, 0, 0, 420, 420); const e = EMO[at]; FACES[e.d][idx(at)] = o.toDataURL('image/jpeg', .84); save(); state = 'snap'; set(1); view.animate([{filter: 'brightness(3)'}, {filter: 'none'}], 320); beep(2400, 900, .05, .16, 'square'); snd.yes(); thumbs();
      emo.replaceChildren(faceOf(e.d, idx(at))); emo.animate([{transform: 'scale(.4)'}, {transform: 'scale(1.25)'}, {transform: 'none'}], 320); h.textContent = any(['Got it', 'That’s the one', 'Perfect']); setTimeout(() => { if (shut || !c.ok) return; emo.classList.remove('all'); const i = one ? -1 : EMO.findIndex((x, i) => !got(i)); one = false; if (i < 0) return finish(); at = i; next(); }, 900); }
    const shoot = () => { if (busy || !v.videoWidth || state !== 'go') return; busy = true; store(v, v.videoWidth, v.videoHeight, true); };
    /* no reader here: a countdown does the same job */
    async function count() { const me = at; await c.wait(1300); for (const k of [3, 2, 1]) { if (shut || look || state !== 'go' || at !== me) { num.textContent = ''; return; } num.textContent = k; set((4 - k) / 3); beep(500 + (3 - k) * 120, 500 + (3 - k) * 120, .08, .1); await c.wait(700); } num.textContent = ''; if (!shut && !look && at === me) shoot(); }
    pick.addEventListener('change', () => { const f = pick.files[0]; pick.value = ''; if (!f) return; const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { store(i, i.naturalWidth, i.naturalHeight); URL.revokeObjectURL(u); }; i.onerror = () => { h.textContent = 'That is not a picture'; }; i.src = u; });
    /* read, compare, fill */
    let last = 0, lost = 0; c.raf((dt, t) => { if (shut) return false; if (!look || state !== 'go' || !v.videoWidth || t - last < .07) return; const gap = Math.min(.25, t - last); last = t; let b = null; try { const r = look.detectForVideo(v, performance.now()), q = r.faceBlendshapes[0]; if (q) b = Object.fromEntries(q.categories.map(k => [k.categoryName, k.score])); } catch (e) {}
      const el = (performance.now() - since) / 1000; if (!b) { lost += gap; if (lost > .8) h.textContent = 'Where is your face?'; set(bar - gap); return; } if (lost > .8) h.textContent = EMO[at].t; lost = 0; if (el < .6) return;
      /* nobody gets stuck: after a while it is less strict */
      const s = EMO[at].like(b), need = .8 - .32 * clamp((el - 6) / 10, 0, 1), near = .75 * n(s, need); set(s >= need ? Math.max(bar, .7) + gap / 1.9 : bar + clamp(near - bar, -gap * 1.4, gap * 2.4)); const m = Math.floor(bar * 8); if (m > mark) beep(360 + m * 90, 400 + m * 100, .07, .09); mark = m; if (el > 9 && dock.dataset.at !== at + 'x') { dock.dataset.at = at + 'x'; foot(true); } if (bar >= 1) shoot(); });
    state = 'cam'; thumbs(); emo.replaceChildren(big(EMO[at])); h.textContent = 'Copy the emoji'; foot(); keep(true);
    (async () => { let s; try { s = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'user', width: {ideal: 720}}}); } catch (e) { if (shut) return; msg.textContent = 'No live camera here. “Take a photo” opens your phone’s own camera'; return next(); }
      keep(false); if (!c.ok || shut) return s.getTracks().forEach(t => t.stop()); stream = s; v.srcObject = s; try { await v.play(); } catch (e) {} msg.textContent = ''; h.textContent = 'Getting ready…'; const r = read(); look = await Promise.race([r, new Promise(k => setTimeout(() => k(null), 9000))]); if (shut || !c.ok) return; next(); if (!look) r.then(x => { look = x; }); })();
  }); };
}
