/* Your own lock screen, drawn here. A message lands on it; one tap goes straight into the way to answer, never past a
   home page, and when the answer is sent you are back here. With key() you can answer without leaving it at all: that is
   the lock screen button an app can really have (App Intents), a press first and then the move. */
window.lockOn = (c, time = '9:41', dock = false) => {
  const list = make('div.lkl', {role: 'log', ariaLabel: 'Notifications'}), foot = make('div.lkf', {}), el = make('div.srf.lk', {ariaLabel: 'Your lock screen'}, make('div.isl', {}), make('div.tm', {}, make('small', {}, 'Friday'), make('b', {}, time)), list, foot); c.scr.append(el); let ro = null;
  if (dock) { c.dock.classList.add('over'); ro = new ResizeObserver(() => { el.style.paddingBottom = c.dock.offsetHeight + 12 + 'px'; }); ro.observe(c.dock); }
  const add = (who, name, what, tap, pic) => { const n = make(tap ? 'button.nt' : 'div.nt', {}, ava(who), make('div', {}, make('b', {}, name), typeof what === 'string' ? make('span', {}, what) : what), pic || null); list.append(n); while (list.children.length > 4) list.firstChild.remove(); n.animate([{transform: 'translateY(-26px) scale(.9)', opacity: 0}, {transform: 'none', opacity: 1}], 260); return n; };
  return {el, list, say(who, t, pic) { snd.pop(); vib(20); return add(who, NAMES[who], t, false, pic); }, mine(x) { return add('you', 'You, from the lock screen', x); }, clear() { list.replaceChildren(); },
    /* resolves when the message is tapped, and grows out of the way */
    async enter(who, texts, pic) { if (window.TOURING) { if (ro) ro.disconnect(); c.dock.classList.remove('over'); el.remove(); return; } let n, hit = false; const tap = new Promise(r => list.addEventListener('click', e => { if (e.target.closest('.nt')) { hit = true; r(); } })); for (const t of texts) { if (hit) break; snd.pop(); vib(20); n = add(who, NAMES[who], t, true, pic); await Promise.race([tap, c.wait(650)]); } if (!hit) { foot.replaceChildren(make('span', {}, 'Tap to answer')); c.finger(n, 'tap'); } await tap; c.unfinger(); snd.yes(); await this.off(); },
    key(f) { const k = make('button.lkk', {ariaLabel: 'Kuku key. Press it, then move your phone', onclick: f}, 'K'); foot.replaceChildren(k); return k; },
    async off() { if (ro) ro.disconnect(); c.dock.classList.remove('over'); const a = el.animate([{transform: 'none', opacity: 1}, {transform: 'scale(1.12)', opacity: 0}], {duration: 240, fill: 'forwards'}); await new Promise(r => { a.onfinish = r; setTimeout(r, 400); }); el.remove(); }};
};
