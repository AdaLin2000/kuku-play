/* The real phone as an input: two knocks on its back, a shake, a tilt that you hold, face down.
   Motion.start() must be called from a tap. It answers 'ok', 'denied' or 'none' (no sensor data arrives here). */
{
let perm = null, state = '', on = false, heard = 0, touch = 0; const fns = new Set(), say = (type, x) => [...fns].forEach(f => f(type, x));
const read = async () => { try { state = perm ? String(await perm.state('motion')) : ''; } catch (e) { state = ''; } };
if (window.claude && claude.use) claude.use('permissions').then(p => { perm = p; return read(); }).catch(() => {});
let low = 0, knocks = [], quiet = 0, last = 0, shakes = [], sign = 0, pose = '', since = 0, told = false, G = null;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), WECHAT = /MicroMessenger/i.test(navigator.userAgent);
/* 'fill' tells how far along a move is: {g: the move, f: 0 to 1, ms: how long it takes to get there} */
function moved(e) { const q = e.accelerationIncludingGravity, has = e.acceleration && e.acceleration.x != null; if (!has && (!q || q.x == null)) return; heard++; const now = performance.now(), s = IOS ? -1 : 1;
  const v = q && q.x != null ? [q.x * s, q.y * s, q.z * s] : null; if (v) G = G ? G.map((g, i) => g + (v[i] - g) * .14) : v; const [x, y, z] = has ? [e.acceleration.x, e.acceleration.y, e.acceleration.z] : v.map((n, i) => n - G[i]), hz = z - low; low += (z - low) * .3;
  /* a shake: swings that keep changing direction */
  const m = Math.abs(x) > Math.abs(y) ? x : y; if (Math.abs(m) > 5.5) { const w = Math.sign(m); if (w !== sign) { sign = w; shakes = shakes.filter(t => now - t < 1300); shakes.push(now); if (shakes.length > 1) say('fill', {g: 'shake', f: shakes.length / 4, ms: 90}); if (shakes.length >= 4) { shakes = []; knocks = []; since = now + 500; say('shake'); } } }
  if (shakes.length && now - shakes[shakes.length - 1] > 900) { if (shakes.length > 1) say('fill', {g: 'shake', f: 0, ms: 200}); shakes = []; }
  /* a knock: one sharp push through the back, while the phone is otherwise still and no finger is on the glass */
  if (Math.abs(hz) > 2 && Math.abs(hz) > 1.2 * Math.hypot(x, y) && now - last > 120 && now - touch > 350) { last = now; knocks = knocks.filter(t => now - t < 650); knocks.push(now); say('knock', knocks.length); quiet = now; }
  if (knocks.length === 2 && now - quiet > 320) { knocks = []; if (shakes.length < 2) say('back2'); } else if (knocks.length > 2 && now - quiet > 320) knocks = [];
  if (G) turned(now); }
/* which way down is, from gravity: it works however the phone is held */
function turned(now) { const l = Math.hypot(...G) || 1, r = -G[0] / l, z = G[2] / l, side = pose === 'left' || pose === 'right' ? .17 : .28, p = z < (pose === 'down' ? -.7 : -.85) ? 'down' : r > side ? 'right' : r < -side ? 'left' : 'flat'; say('lean', Math.asin(clamp(r, -1, 1)) * 57);
  if (shakes.length > 1) since = now;
  if (p !== pose) { const was = pose; pose = p; since = now; told = false; if (was && was !== 'flat') say('fill', {g: was === 'down' ? 'down' : 'tilt', f: 0, ms: 150}); if (p !== 'flat') say('fill', {g: p === 'down' ? 'down' : 'tilt', f: 1, ms: 450}); if (was === 'down') say('up'); } else if (!told && p !== 'flat' && now - since > 450) { told = true; say(p === 'down' ? 'down' : 'tilt', p); } }
addEventListener('pointerdown', () => { touch = performance.now(); }, true); addEventListener('pointerup', () => { touch = performance.now(); }, true);
/* a drawn phone fills up while the move is going right */
window.fillTo = (el, f, ms = 120) => { el.style.setProperty('--ft', ms + 'ms'); el.style.setProperty('--f', clamp(f, 0, 1) * 100 + '%'); };
window.Motion = {
  /* why nothing arrives, and what to do about it */
  why: r => !window.isSecureContext ? 'Motion needs an https link. Use your finger on the phone below' : r === 'denied' ? 'Motion was not allowed. Reopen this page and tap Allow, or use your finger' : WECHAT ? 'WeChat gives no motion. Open this page in Safari, or use your finger' : 'No motion arrives here. Use your finger on the phone below',
  /* a phone, by its touch screen and its sensors */
  get can() { return navigator.maxTouchPoints > 1 && 'DeviceMotionEvent' in window; }, get on() { return on; },
  async start() { if (on) return 'ok';
    try { if (perm && state !== 'granted') { if (state === 'unavailable') return 'none'; await perm.request(['motion']); await read(); if (state === 'denied') return 'denied'; } } catch (e) { return 'denied'; }
    try { if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission && await DeviceMotionEvent.requestPermission() !== 'granted') return 'denied'; } catch (e) { return 'none'; }
    heard = 0; addEventListener('devicemotion', moved); await new Promise(r => setTimeout(r, 1000)); if (heard) { on = true; return 'ok'; } removeEventListener('devicemotion', moved); return 'none'; },
  hear(f) { fns.add(f); return () => fns.delete(f); }};
}
