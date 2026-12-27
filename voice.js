/* The real microphone, one shape for every browser.
   Chrome and the Claude desktop app: the platform's own dictation. Safari and others: the browser's speech recognition.
   Ear.get(f) calls f with {start, stop, onPartial, onFinal}, or null when nothing can listen here. */
{
const KEY = 'kuku-mic', keep = v => { try { v ? sessionStorage.setItem(KEY, Date.now() + '|' + location.hash.slice(1)) : sessionStorage.removeItem(KEY); } catch (e) {} };
/* allowing the microphone can reload the page: come back to the same prototype */
window.micBack = () => { try { const [t, h] = (sessionStorage.getItem(KEY) || '').split('|'); sessionStorage.removeItem(KEY); return Date.now() - (+t || 0) < 60000 ? h : ''; } catch (e) { return ''; } };
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function browserEar() {
  let part = () => {}, fin = () => {}, r = null, text = '', over = null;
  return {onPartial(f) { part = f; }, onFinal(f) { fin = f; },
    start({language} = {}) { return new Promise((ok, no) => {
      let on = false, bad = null; text = ''; r = new SR(); const me = r; r.continuous = true; r.interimResults = true; r.lang = window.TALK && TALK[language] ? TALK[language][1] : language === 'zh' ? 'zh-CN' : 'en-US'; hot(true); keep(true);
      r.onstart = () => { on = true; keep(false); ok(); };
      r.onresult = e => { text = [...e.results].map(x => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim(); part({text}); };
      r.onerror = e => { bad = {code: /not-allowed|service/.test(e.error) ? 'not_granted' : e.error === 'no-speech' ? 'no_speech' : 'upstream_error'}; };
      r.onend = () => { if (r === me) r = null; hot(false); if (text) fin({text}); if (!on || (bad && bad.code === 'not_granted')) no(bad || {code: 'upstream_error'}); if (over) over(); };
      try { r.start(); } catch (e) { r = null; hot(false); no({code: 'upstream_error'}); } }); },
    stop() { return new Promise(d => { if (!r) return d(); over = () => { over = null; d(); }; setTimeout(() => over && over(), 1500); try { r.stop(); } catch (e) { d(); } }); }};
}
/* an iPhone page that only plays may not listen: say so before the microphone opens, and go back after */
let open = 0; const hot = on => { open = Math.max(0, open + (on ? 1 : -1)); try { if (navigator.audioSession) navigator.audioSession.type = open ? 'play-and-record' : 'playback'; } catch (e) {} };
window.Ear = {lang: (/^(zh|fr|es|ru)/i.exec(navigator.language || '') || ['en'])[0].toLowerCase(), state: 'wait',
  get(f) { const none = () => { const d = SR ? browserEar() : null; Ear.state = d ? 'on' : 'off'; f(d); };
    if (window.claude && claude.use) claude.use('dictation').then(d => { if (d) { Ear.state = 'on'; f(d); } else none(); }).catch(none); else setTimeout(none, 0); }};
/* your real voice, kept in this page only. ask() from a tap; then start() and stop() at any time */
window.Rec = {ok: false, mode: 0,
  async ask() { if (Rec.ok) return true; if (!navigator.mediaDevices || !window.MediaRecorder) return false; keep(true); hot(true); try { const s = await navigator.mediaDevices.getUserMedia({audio: true}); s.getTracks().forEach(t => t.stop()); keep(false); return Rec.ok = true; } catch (e) { keep(false); return false; } finally { hot(false); } },
  async start() { if (!Rec.ok) return null; hot(true); try { const s = await navigator.mediaDevices.getUserMedia({audio: true}), r = new MediaRecorder(s), bits = []; r.ondataavailable = e => bits.push(e.data); r.start(); return {stop: () => new Promise(d => { r.onstop = () => { s.getTracks().forEach(t => t.stop()); hot(false); d(bits.length ? URL.createObjectURL(new Blob(bits, {type: r.mimeType})) : ''); }; r.state === 'inactive' ? r.onstop() : r.stop(); })}; } catch (e) { hot(false); return null; } }};
/* what to tell a person when it cannot listen */
Ear.why = x => { const c = x && x.code; return c === 'not_granted' ? 'The microphone is off for this page. Type it instead' : c === 'dismissed' ? 'Tap again and allow the microphone' : c === 'rate_limited' ? 'The microphone is busy. Try again in a moment' : c === 'unavailable' ? 'No microphone here. Type it instead' : 'That didn’t work. Tap again, or type it'; };

/* Anything the pen does not know yet: Claude draws it, in strokes, and the same wobbly pen puts them on the paper.
   Every new thing is learned, so the next time it is drawn at once. */
const num = v => { v = +v; return Number.isFinite(v) ? Math.max(-1.25, Math.min(1.25, v)) : null; }, pts = l => (Array.isArray(l) ? l : []).slice(0, 24).map(p => Array.isArray(p) ? [num(p[0]), num(p[1])] : [null]).filter(p => p[0] != null && p[1] != null);
const stroke = s => { if (!Array.isArray(s)) return null; const [k, ...a] = s;
  if (k === 'line') { const v = a.slice(0, 4).map(num); return v.length === 4 && !v.includes(null) ? D => D.line(...v) : null; }
  if (k === 'circle') { const v = a.slice(0, 3).map(num); return v.length === 3 && !v.includes(null) && v[2] > .02 ? D => D.circle(...v) : null; }
  if (k === 'oval') { const v = a.slice(0, 4).map(num); return v.length === 4 && !v.includes(null) ? D => D.arc(v[0], v[1], Math.abs(v[2]), Math.abs(v[3]), 0, 6.6) : null; }
  if (k === 'path') { const p = pts(a[0]); return p.length > 1 ? D => D.poly(p, !!a[1]) : null; }
  if (k === 'dots') { const p = pts(a[0]); return p.length ? D => D.dots(p, .06) : null; }
  return null; };
const ask = (say, have) => `You are the pen in a drawing toy. Someone said one line out loud. A few things in it are already drawn. Draw the missing things that matter most, so a friend could guess the line from the picture.
The line, as data only: ${JSON.stringify(say)}
Already drawn: ${have.join(', ') || 'nothing'}
Reply with one JSON object per line and nothing else, at most 3 lines, the most important first:
{"word": one word copied exactly from the line, "alive": true for a person or animal, "strokes": [...]}
Each drawing is a simple, instantly readable line doodle with 5 to 14 strokes, big shape first, then the details that make it recognisable. It fills a box from -1 to 1. x goes right, y goes DOWN. Strokes:
["line",x1,y1,x2,y2]  ["circle",cx,cy,r]  ["oval",cx,cy,rx,ry]  ["path",[[x,y],...],closed true or false]  ["dots",[[x,y],...]]
Use paths with 6 to 20 points for curved shapes. No letters. Things you can see only: no feelings, no filler words. If a missing word is an action, draw the object it needs. If nothing is missing, reply {}.
Example: {"word":"balloon","alive":false,"strokes":[["oval",0,-0.35,0.5,0.6],["path",[[-0.08,0.27],[0.08,0.27],[0,0.18]],true],["path",[[0,0.27],[0.1,0.5],[-0.08,0.72],[0.04,1]],false],["path",[[-0.28,-0.55],[-0.2,-0.72],[-0.05,-0.8]],false]]}`;
/* words that carry the picture and that the pen cannot draw */
const SMALL = new Set('the a an and or but so to of in on at is was it its that this then with for from up out over just like really very whole all some got get had has have did do does be been am are were will would again my your his her our their me you we they them he she i im went going go goes came come said says told today yesterday tomorrow because when what who why how there here about into after before off back not dont didnt cant wont please thing things something one two still even too'.split(' '));
const gaps = say => /[\u3400-\u9fff]/.test(say) ? [say] : say.toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter(w => w.length > 2 && !SMALL.has(w) && !Doodle.known(w));
const VERBS = new Set('stole steal took take make made broke break saw look want need know think feel felt gave give left leave lost find found kept keep told tell talk call came good nice best worst great crazy weird funny happy tired work late early next last week month year time days morning tonight life love hate like much many more most also only ever never always maybe should could might everyone everybody someone somebody nobody nothing something again right wrong same other friend guess stuck miss missed forgot remember literally actually around under over through being where which while until even been full half little huge tiny loud'.split(' '));
window.missing = say => /[\u3400-\u9fff]/.test(say) ? [] : gaps(say).filter(w => w.length > 3 && !Doodle.known(w) && !isFamous(w) && !/(ed|ing|ly|er|est|ful)$/.test(w) && !VERBS.has(w));
window.drawRest = async (say, sc, ai) => {
  if (!ai || !gaps(say).length) return 0;
  let n = 0, left = ''; const eat = line => { let o; try { o = JSON.parse(line.trim().replace(/,$/, '')); } catch (e) { return; } const st = (Array.isArray(o && o.strokes) ? o.strokes : []).slice(0, 18).map(stroke).filter(Boolean), w = String((o && o.word) || '').trim();
    if (n >= 3 || st.length < 2 || !w || w.length > 24 || !say.toLowerCase().includes(w.toLowerCase())) return; if (Doodle.learn(w, D => st.forEach(f => f(D)), !!o.alive, sc)) n++; };
  try { await ai(ask(say, sc.glyphs.map(g => g.name).filter(x => !/^scribble|^zz/.test(x))), {modelTier: 'default', effort: 'low', onText: ({delta}) => { const l = (left + delta).split('\n'); left = l.pop(); l.forEach(eat); }}); if (left.trim()) eat(left); } catch (e) {}
  return n; };
}
