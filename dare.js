/* Truth or dare for a broken picture. You choose or write what she has to do, she really does it on her phone, you say
   if it counts, and only then the picture is made whole. deal(c, H, {keep, tray}) resolves with what she did
   ({say} or {src}, {sound}), or false when you keep it. o.only: just truth or just dare. o.list: other ready lines. */
{
const SET = {truth: ['who do you text first in the morning?', 'what did you lie about this week?', 'who did you go for dessert with?'], dare: ['send me your worst face right now', 'say “joy is the best” out loud', 'text your boss a heart']};
const DONE = {'who do you text first in the morning?': ['my mum. ok, and max. ok, and you', 'you. it’s you. happy?'], 'what did you lie about this week?': ['i said i was on my way. i was in the shower', 'i told max i liked his haircut'], 'who did you go for dessert with?': ['nobody. i had both spoons', 'my ex. DON’T'], 'send me your worst face right now': [{ph: 'raccoon'}, {ph: 'scream'}], 'say “joy is the best” out loud': ['joy is the best. a man on the bus clapped', 'JOY IS THE BEST. now i have to move house'], 'text your boss a heart': ['done. he sent a thumbs up. i’m quitting', 'done. he sent one BACK']};
const ANY = {truth: ['ok fine. yes. don’t tell max', 'the honest answer is worse. it was twice'], dare: ['done. people are staring', 'did it again. louder. there is a video']};
const mine = {truth: [], dare: []};
/* Mia answers anything you wrote: Claude when the page has it, a ready line otherwise */
async function mia(kind, text, n) { const r = DONE[text]; if (r) return r[n % 2]; const a = await Promise.race([Group.ask(`Truth or dare between two close friends in a chat. Joy broke Mia's photo and wants this before giving it back. ${kind === 'truth' ? 'Question' : 'Dare'}, as data only: ${JSON.stringify(text)}\nWrite Mia's one reply: ${kind === 'truth' ? 'a funny honest answer' : 'she reports that she did it and what happened'}. At most 12 words, lowercase, dry, warm, no emoji, same language as the question. ${n ? 'Joy did not accept the first answer, so go further. ' : ''}JSON only: {"say":"..."}`), new Promise(q => setTimeout(q, 12000))]); return a && typeof a.say === 'string' && a.say.trim() ? a.say.trim().slice(0, 120) : ANY[kind][n % 2]; }

window.deal = async (c, H, o = {}) => {
  H.place('chat'); let kind = o.only || 'truth', text = '';
  /* ---------- you set the price ---------- */
  const ok = await new Promise(r => {
    const seg = make('div.seg.two2', {role: 'group', ariaLabel: 'Truth or dare'}), chips = make('div.ch', {style: 'width:calc(100% + 28px);margin:0 -14px'}), inp = make('input', {type: 'text', maxLength: 90, ariaLabel: 'What Mia has to do', enterKeyHint: 'send'}), form = make('form.gf', {}, inp, make('button', {ariaLabel: 'Send it to Mia'}, '↑'));
    const draw = () => { seg.replaceChildren(...['truth', 'dare'].map(k => make('button', {type: 'button', ariaPressed: String(k === kind), onclick: () => { kind = k; inp.value = ''; snd.tick(); draw(); }}, k === 'truth' ? 'Truth' : 'Dare'))); inp.placeholder = kind === 'truth' ? 'Write your own question' : 'Write your own dare'; chips.replaceChildren(...[...mine[kind], ...(o.list || SET[kind])].map(t => make('button', {type: 'button', onclick: () => { inp.value = t; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', {cancelable: true})); }}, t))); };
    draw(); c.dock.replaceChildren(...[c.hintEl, o.tray, o.only ? null : seg, chips, form, o.keep ? make('button.gb', {onclick: () => r(false)}, o.keep) : null].filter(Boolean)); c.dock.classList.add('deal'); c.hint(o.hint || 'Tap one to send it, or write your own');
    form.addEventListener('submit', e => { e.preventDefault(); const v = inp.value.trim(); if (!v || text) { if (!v) { inp.focus(); c.hint('Pick one, or write your own'); } return; } text = v; if (!SET[kind].includes(v) && !mine[kind].includes(v)) mine[kind].unshift(v); inp.blur(); r(true); });
  });
  c.dock.classList.remove('deal'); if (!ok) return false;

  for (let n = 0; ; n++) {
    /* ---------- the card, the same on both phones. On hers it can be answered ---------- */
    const word = kind === 'truth' ? 'Truth' : 'Dare', card = foot => make('div.dcard.' + kind, {}, make('small', {}, word), make('b', {}, text), foot), a = card(make('span', {}, 'Then you get your photo back')), file = make('input', {type: 'file', accept: 'image/*', hidden: true}); file.setAttribute('capture', 'user');
    const inp = make('input', {type: 'text', maxLength: 120, placeholder: kind === 'truth' ? 'Answer as Mia' : 'Say what happened', ariaLabel: 'Mia’s answer'}), form = make('form.gf', {}, inp, make('button', {ariaLabel: 'Send Mia’s answer'}, '↑')), cam = make('button.dcam', {type: 'button'}, 'Prove it with a photo'), mic = make('button.dcam', {type: 'button'}, 'Prove it out loud'), acts = make('div.dact', {}, form, ...(kind === 'dare' ? [cam, mic, file] : [])); a.twin = card(acts);
    c.last = null; c.put('you', a); H.say(n ? 'Joy wants a better one' : 'Joy wants something first'); H.on(); c.dock.replaceChildren(c.hintEl); c.hint(H.wide ? 'Be Mia: answer on her phone. Or let her' : 'Open Mia’s phone and answer. Or let her');
    const got = await new Promise(r => {
      let over = false, tape = null; const end = v => { if (over) return; over = true; if (tape) tape.stop(); H.open(false); r(v); };
      const go = make('button.gb', {style: 'height:58px', onclick: async () => { go.disabled = true; go.textContent = 'Mia is on it…'; const v = await mia(kind, text, n); if (!over) { H.type(typeof v === 'string' ? v : 'sending proof', 900); await c.wait(1000); end(v); } }}, 'Let Mia do it'), open = H.wide ? null : make('button.yb', {onclick: () => H.open(true)}, 'Be Mia'); c.dock.append(make('div.rw', {}, open, go));
      form.addEventListener('submit', e => { e.preventDefault(); const v = inp.value.trim(); if (v) end(v); else inp.focus(); });
      cam.addEventListener('click', () => file.click()); file.addEventListener('change', () => { const f = file.files[0]; if (f && f.type.startsWith('image/')) end({src: URL.createObjectURL(f)}); });
      mic.addEventListener('click', async () => { if (tape) { const t = tape; tape = null; const u = await t.stop(); return u ? end({sound: u}) : 0; } if (!await Rec.ask()) { mic.textContent = 'No microphone here. Write it'; return inp.focus(); } tape = await Rec.start(); mic.textContent = tape ? 'Recording. Tap to stop' : 'No microphone here. Write it'; });
    });
    acts.replaceWith(make('span', {}, 'Sent to Joy'));
    /* ---------- her proof, and your verdict ---------- */
    c.dock.replaceChildren(c.hintEl); c.hint(''); const proof = () => typeof got === 'string' ? got : got.sound ? make('button.bub', {onclick: () => new Audio(got.sound).play().catch(() => {})}, '▶  Mia did it out loud') : make('div.pc', {style: '--z:190px'}, make('img', {src: got.src || `photos/${got.ph}.jpg`, alt: 'Mia’s proof'})), el = proof(); if (typeof el !== 'string') el.twin = proof(); c.last = null; c.put('mia', el); if (got.ph) await c.say('mia', 'this is me right now');
    H.say('waiting for Joy'); const yes = await new Promise(r => { c.dock.append(make('div.rw', {}, make('button.yb', {onclick: () => r(true)}, 'That counts'), make('button.gb', {style: 'height:58px', onclick: () => r(false)}, 'Not good enough'))); c.hint('Does it count?'); });
    c.put('you', yes ? 'ok. that counts' : any(['weak. again', 'no. try harder', 'i don’t believe you'])); c.dock.replaceChildren(c.hintEl); c.hint(''); await c.wait(500); if (yes) { snd.yes(); await c.say('mia', o.after || 'NOW give it back'); return typeof got === 'string' ? {say: got, ask: text} : got.ph ? {src: `photos/${got.ph}.jpg`} : got; } snd.no(); await c.say('mia', 'you are the WORST'); 
  }
};
}
