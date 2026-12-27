/* The other phone, whole and live. Everything said in your chat appears in hers, seen from her side, and the picture
   she sent is the same picture: what you do to it happens there. Wide screen: two phones next to each other.
   On a real phone: a small window in the corner, and a tap opens her whole screen. */
window.herPhone = (c, scene, who = 'mia') => {
  const N = NAMES[who];
  const play = document.getElementById('play'), mq = matchMedia('(min-width:760px)'), row = (mine, el, from = 'you') => { const m = make('div.m' + (mine ? '.me' : ''), {}, make('div'), ava(mine ? who : from), make('div.c', {}, el)); th.append(m); down(); return m; };
  const th = make('div.th', {role: 'log', ariaLabel: N + '’s chat'}, make('div.scn', {}, scene)), line = make('div.ht', {ariaLive: 'off'}), hold = make('div', {style: 'display:grid;place-items:center'}), back = make('button.yb.bkme', {}, 'Back to your phone'), dk = make('div.dk', {}, line, hold, back);
  const her = make('section.ph.her', {ariaLabel: N + '’s phone'}, make('header', {}, make('span.faces', {}, ava('you'), c.grp ? ava(who === 'mia' ? 'theo' : 'mia') : ''), make('div', {}, make('b', {}, c.grp ? 'us three' : 'Joy'), make('small', {}, 'online')), make('em', {style: 'background:' + TINT[who]}, N + '’s phone')), th, dk);
  const box = make('div', {style: 'width:92px'}), cap = make('span.b', {}), mini = make('div.mini', {role: 'button', tabIndex: 0, ariaLabel: 'Open ' + N + '’s phone'}, box, cap, make('em', {}, 'Tap: ' + N + '’s phone')); let el = null, slot = null, peek = false, srf = null, news = 'sent you nothing. Suspicious';
  const down = () => { th.scrollTo({top: th.scrollHeight, behavior: 'smooth'}); setTimeout(() => c.ok && th.scrollTo({top: th.scrollHeight, behavior: 'smooth'}), 90); }, place = () => { const t = mq.matches || peek ? (srf ? srf.slot : slot) : box; if (el && t && el.parentNode !== t) t.replaceChildren(el); if (el) el.classList.toggle('sm', t === box); };
  const flip = on => { peek = on; play.classList.toggle('peek', on); place(); if (on) { th.scrollTop = th.scrollHeight; if (slot && !srf) slot.scrollIntoView({block: 'center'}); her.scrollTop = 0; } };
  mini.addEventListener('click', () => flip(true)); mini.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(true); } }); back.addEventListener('click', () => flip(false));
  const mv = () => { if (!c.ok) return mq.removeEventListener('change', mv); if (mq.matches && peek) flip(false); place(); }; mq.addEventListener('change', mv);
  play.classList.add('two'); c.scr.after(her); c.scr.firstChild.append(make('em', {}, 'Your phone'));
  /* one conversation, two sides. el.twin is what the other phone shows for a picture; false shows nothing */
  const put = c.put.bind(c), note = c.note.bind(c); c.put = (from, what, q) => { const m = put(from, what, q), t = typeof what === 'string' ? make('div.bub', {}, what) : what.twin; if (t) row(from === who, t, from); return m; }; c.note = (t, t2) => { note(t); th.append(make('div.note', {}, t2 || t)); down(); };
  return {her, th, get wide() { return mq.matches; }, get where() { const w = `Look at ${who === 'theo' ? 'his' : 'her'} phone`; return mq.matches ? w : w + ', top right'; },
    /* a new photo message in her chat. The old one keeps what happened to it */
    fresh(css) { if (el && slot) { slot.replaceChildren(el); el.classList.remove('sm'); } el = null; slot = make('div', {style: css || 'width:min(250px,calc(var(--pw,100vw)*.62))'}); return slot; },
    show(e, t) { el = e; const at = mq.matches || peek ? (srf ? srf.slot : slot) : box; at.replaceChildren(e); e.classList.toggle('sm', at === box); if (t) this.say(t); }, say(t) { cap.textContent = line.textContent = t; },
    /* the words on a lock screen, a widget or the island: what you did, not what she thinks */
    did(t) { news = t; if (srf) srf.cap.textContent = t; },
    /* the same live picture somewhere she sees without opening the chat */
    place(w) { const old = srf; srf = w === 'chat' ? null : surface(w, news, N, TINT[who]); if (srf) her.append(srf.el); place(); if (old) old.el.remove(); },
    /* open or close her whole screen on a small display */
    open(v) { if (mq.matches || peek === v) return; flip(v); if (v) for (const t of [30, 350]) setTimeout(() => { th.scrollTop = th.scrollHeight; }, t); },
    on() { if (!mini.isConnected) { c.scr.append(mini); if (!mq.matches) c.th.style.paddingTop = '196px'; } }, off() { mini.remove(); hold.replaceChildren(); },
    /* their answer being typed, letter by letter, on their own phone */
    async type(t, ms) { for (let i = 1; i <= t.length; i++) { if (!c.ok) return; line.textContent = cap.textContent = t.slice(0, i) + '|'; await c.wait(ms / t.length); } line.textContent = 'Sent'; cap.textContent = t; }, line, mini,
    /* something of yours that she is holding */
    piece(p, label) { hold.replaceChildren(); if (srf) srf.hold.replaceChildren(); box.style.display = ''; mini.querySelectorAll('.pp').forEach(x => x.remove()); if (!p) return; if (mq.matches) (srf ? srf.hold : hold).append(make('div.tray', {}, p, make('b', {}, label))); else { p.classList.add('pp'); box.style.display = 'none'; mini.prepend(p); } }};
};

/* her real phone, not our chat: a lock screen with the Dynamic Island on top, or a home screen with a widget. All drawn here,
   a web page cannot reach the real ones. The photo inside is the live one, so it breaks right there */
function surface(kind, text, N, tint) {
  const slot = make('div.sl', {}), cap = make('span', {}, text), hold = make('div.sh2', {}), svg = (vb, d) => { const s = make('span', {ariaHidden: true}); s.innerHTML = `<svg viewBox="${vb}" fill="currentColor">${d}</svg>`; return s.firstChild; };
  const bar = t => make('div.sbar', {ariaHidden: true}, make('b', {}, t), make('span', {}, svg('0 0 18 12', '<rect y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" width="3" height="12" rx="1"/>'), svg('0 0 17 12', '<path d="M8.5 2.6c2.3 0 4.4.9 6 2.4l1.3-1.4A10.6 10.6 0 0 0 8.5.7 10.6 10.6 0 0 0 1.2 3.6L2.5 5a8.7 8.7 0 0 1 6-2.4Zm0 3.7c1.3 0 2.5.5 3.4 1.3l1.3-1.4a7 7 0 0 0-9.4 0l1.3 1.4c.9-.8 2.1-1.3 3.4-1.3Zm0 3.5-1.9 1 1.9 1.9 1.9-1.9c-.5-.6-1.1-1-1.9-1Z"/>'), svg('0 0 27 13', '<rect x=".5" y=".5" width="22" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="17" height="9" rx="2.5"/><path d="M24 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" opacity=".5"/>')));
  const K = () => make('i.kk', {ariaHidden: true}, 'K'), note = make('div.nt', {}, K(), make('div', {}, make('b', {}, 'Joy', make('em', {}, 'now')), cap));
  const APPS = [['📞', '#34C759', 'Phone'], ['🧭', '#F2F2F7', 'Browser'], ['🎵', '#FF375F', 'Music'], ['📷', '#D1D1D6', 'Camera'], ['🗓️', '#fff', 'Calendar'], ['🖼️', '#fff', 'Photos'], ['⛅️', '#3A8DF0', 'Weather'], ['🗺️', '#D7F0C8', 'Maps'], ['⏰', '#1C1C1E', 'Clock'], ['📝', '#FFE08A', 'Notes'], ['🛒', '#FF9F0A', 'Shop'], ['🎧', '#8E5CF7', 'Podcasts'], ['📚', '#FF9500', 'Books'], ['🏃', '#1C1C1E', 'Fitness'], ['🍳', '#FFD9C2', 'Recipes'], ['⚙️', '#8E8E93', 'Settings']], icon = ([e, bg, n], l) => make('div', {}, make('i', {style: 'background:' + bg}, e), l ? make('small', {}, n) : ''), apps = (a, b) => make('div.ap', {ariaHidden: true}, ...APPS.slice(a, b).map(q => icon(q, true))), dock = make('div.adk', {ariaHidden: true}, ...APPS.slice(0, 4).map(q => icon(q))), line = make('i.hbar', {ariaHidden: true}), who = make('em.who', {style: 'background:' + tint}, N + '’s phone');
  const el = kind === 'lock' ? make('div.srf.lock', {}, bar(''), make('div.isl.live', {}, K(), make('b', {}, 'Joy did something'), svg('0 0 12 15', '<path d="M2.5 6V4.5a3.5 3.5 0 0 1 7 0V6h.500A1.5 1.5 0 0 1 11.5 7.5v5A1.5 1.5 0 0 1 10 14H2A1.5 1.5 0 0 1 .5 12.5v-5A1.5 1.5 0 0 1 2 6h.5Zm1.5 0h4V4.5a2 2 0 0 0-4 0V6Z"/>')), make('div.tm', {}, make('small', {}, 'Saturday 27'), make('b', {}, '9:41')), make('div.lkc', {}, note, slot, hold), make('div.lkb', {ariaHidden: true}, make('i', {}, '🔦'), make('i', {}, '📷')), line)
    : kind === 'widget' ? make('div.srf.home', {}, bar('9:41'), make('div.isl', {}), make('div.wg', {}, make('div.wgc', {}, slot, note), make('small', {}, 'Kuku')), apps(4, 12), hold, dock, line)
    : make('div.srf.home', {}, bar('9:41'), make('div.isl.big', {}, slot, make('div', {}, K(), make('b', {}, 'Joy'), cap)), apps(0, 16), hold, dock, line);
  el.append(who); return {el, slot, cap, hold};
}
