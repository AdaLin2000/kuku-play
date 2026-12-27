/* Avatars, the plain strokes that Dupe draws with, and the moments that are ready to say. */
const FACE = {you: {}, theo: {}, mia: {}, liv: {}}, AV = {you: 'photos/you-delulu.webp', theo: 'photos/theo-face.jpg', mia: 'photos/mia-face.jpg', liv: 'photos/liv-face.jpg'};
const svg = st => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 172" fill="none" stroke="#241961" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${st.map(d => `<path d="${d}"/>`).join('')}</svg>`;
/* say = the words. CAPS are said loudly. draw / next = the words that get drawn (default: the words themselves) */
const READY = [
{say: 'the cat KNOCKED the whole thing over', ok: 'the cat did it', no: ['a ghost', 'an earthquake'], theo: 'you have a GHOST??', mia: 'NOT AGAIN', hit: 'bad cat. bad', after: 'zero regrets', next: 'cat bed', nextSay: 'one minute later'},
{say: 'my boss booked a meeting at 6PM FRIDAY', ok: 'a 6pm friday meeting', no: ['late for school', 'my boss sells clocks'], theo: 'how much is the clock', mia: 'quit. today.', hit: 'NO. not friday', after: 'blink twice if you need help', next: ['person', 'crying', 'laptop'], nextSay: 'friday, 6pm'},
{say: 'i burnt the pizza again', ok: 'burnt the pizza', no: ['opened a pizza place', 'met a dragon'], theo: 'congrats on the restaurant', mia: 'the fire alarm knows your name', hit: 'JUSTICE FOR THE PIZZA', after: 'the only correct ending', next: 'phone pizza money', nextSay: 'ten minutes later'},
{say: 'i DROPPED my phone in the toilet', ok: 'phone in the toilet', no: ['new phone day', 'called a plumber'], theo: 'ooh which phone did you get', mia: 'please say it was clean', hit: 'i can smell this', after: 'do not lick the rice', next: 'phone pan', nextSay: 'phone in rice'}];
const THEIRS = [
{by: 'mia', intro: 'ok my turn', say: 'missed the bus. in the rain. again', draw: 'running bus rain late again', ok: 'missed the bus', no: ['won a race', 'training for a marathon'], right: 'it drove past me SLOWLY', wrong: 'i wish. i missed the bus'},
{by: 'theo', intro: 'fine. i have one', say: 'the dog ate my homework. for real', draw: 'dog no homework laughing', ok: 'the dog ate my homework', no: ['the dog can read', 'book club'], right: 'nobody believes me', wrong: 'no. he ATE it'},
{by: 'mia', intro: 'one more. this was today', say: 'there was a spider in my shower', draw: 'spider shower person crying', ok: 'spider in the shower', no: ['washed my pet', 'the pipe broke'], right: 'he lives there now', wrong: 'worse. a spider. in MY shower'}];
