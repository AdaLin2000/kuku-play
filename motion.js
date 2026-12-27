/* The real phone as an input: two knocks on its back, a shake, a tilt that you hold, face down.
   Motion.start() must be called from a tap. It answers 'ok', 'denied' or 'none' (no sensor data arrives here). */
{
let perm = null, state = '', on = false, heard = 0, touch = 0; const fns = new Set(), say = (type, x) => [...fns].forEach(f => f(type, x));
const read = async () => { try { state = perm ? String(await perm.state('motion')) : ''; } catch (e) { state = ''; } };
if (window.claude && claude.use) claude.use('permissions').then(p => { perm = p; return read(); }).catch(() => {});
let low = 0, knocks = [], quiet = 0, last = 0, shakes = [], sign = 0, axis = 'x', pose = '', since = 0, told = false;
function moved(e) { const a = e.acceleration; if (!a || a.x === null || a.x === undefined) return; heard++; const now = performance.now(), x = a.x || 0, y = a.y || 0, z = a.z || 0, hz = z - low; low += (z - low) * .3;
  /* a shake: big swings that keep changing direction */
  const m = Math.abs(x) > Math.abs(y) ? x : y; if (Math.abs(m) > 9) { const s = Math.sign(m); if (s !== sign) { sign = s; shakes.push(now); shakes = shakes.filter(t => now - t < 1300); if (shakes.length >= 5) { shakes = []; knocks = []; say('shake'); } } }
  /* a knock: one sharp push through the back, while the phone is otherwise still and no finger is on the glass */
  if (Math.abs(hz) > 2 && Math.abs(hz) > 1.2 * Math.hypot(x, y) && now - last > 120 && now - touch > 350) { last = now; knocks = knocks.filter(t => now - t < 650); knocks.push(now); say('knock', knocks.length); quiet = now; }
  if (knocks.length === 2 && now - quiet > 320) { knocks = []; if (!shakes.length) say('back2'); } else if (knocks.length > 2 && now - quiet > 320) knocks = []; }
function turned(e) { if (e.gamma === null || e.beta === null || e.gamma === undefined) return; heard++; const now = performance.now(), b = e.beta, g = e.gamma, p = Math.abs(b) > 150 ? 'down' : Math.abs(b) < 100 && g > 26 ? 'right' : Math.abs(b) < 100 && g < -26 ? 'left' : 'flat'; say('lean', clamp(g, -60, 60)); if (p !== pose) { const was = pose; pose = p; since = now; told = false; if (was === 'down') say('up'); } else if (!told && p !== 'flat' && now - since > (p === 'down' ? 500 : 650)) { told = true; say(p === 'down' ? 'down' : 'tilt', p); } }
addEventListener('pointerdown', () => { touch = performance.now(); }, true); addEventListener('pointerup', () => { touch = performance.now(); }, true);
window.Motion = {
  /* a phone, by its touch screen and its sensors */
  get can() { return navigator.maxTouchPoints > 1 && 'DeviceMotionEvent' in window; }, get on() { return on; },
  async start() { if (on) return 'ok';
    try { if (perm && state !== 'granted') { if (state === 'unavailable') return 'none'; await perm.request(['motion']); await read(); if (state === 'denied') return 'denied'; } } catch (e) { return 'denied'; }
    try { if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission && await DeviceMotionEvent.requestPermission() !== 'granted') return 'denied'; } catch (e) { return 'none'; }
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (e) {}
    heard = 0; addEventListener('devicemotion', moved); addEventListener('deviceorientation', turned); await new Promise(r => setTimeout(r, 1000)); if (heard) { on = true; return 'ok'; } removeEventListener('devicemotion', moved); removeEventListener('deviceorientation', turned); return 'none'; },
  hear(f) { fns.add(f); return () => fns.delete(f); }};
}
