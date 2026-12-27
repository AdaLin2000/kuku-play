/* Answers that fit. When a line is your own and nobody wrote an answer for it, the answer comes from what is IN the
   line: what the pen drew, what the question asks, what the dare tells her to do. */
{
const pick2 = (l, n) => l[(n || 0) % l.length];
/* ---------- a line you said: what the others think it is, and what they say when they get it ---------- */
const ANIMAL = 'cat|dog|fish|bird|bug|spider|bee|mosquito|butterfly|horse|cow|pig|sheep|rabbit|hamster|mouse|bear|lion|tiger|monkey|elephant|fox|wolf|frog|turtle|snake|shark|whale|dolphin|penguin|duck|hen|owl|raccoon|dinosaur|dragon|unicorn'.split('|');
const TOPIC = [
  [/^(boss|clock|laptop|letter)$/, ['the longest meeting ever', 'someone quit their job'], 'say your wifi died'],
  [/^(breakup|crying)$/, ['cutting onions', 'a very sad film'], 'oh no. i’m coming over'],
  [/^(angry|fight|bomb)$/, ['lost at a board game', 'the neighbours again'], 'who do i have to talk to'],
  [/^(burnt|fire|pan)$/, ['dinner, but on fire', 'a barbecue indoors'], 'did you open a window'],
  [/^(toilet|shower|poop)$/, ['a very long shower', 'the pipe broke'], 'please wash your hands'],
  [/^(knocked|dropped)$/, ['a small earthquake', 'someone tripped'], 'did it survive'],
  [/^(heart|kiss|rose|ring|wedding)$/, ['a first date', 'someone said i love you'], 'tell me EVERYTHING'],
  [/^(pill|injection|hospital|doctor|tooth)$/, ['a trip to the dentist', 'someone fainted'], 'are you ok?? i’m bringing soup'],
  [/^(ghost|zombie|vampire|skeleton|alien)$/, ['a halloween party', 'a scary film'], 'i’m sleeping with the light on'],
  [/^(rain|snow|wind|lightning|umbrella)$/, ['forgot the umbrella', 'the worst picnic'], 'are you soaked'],
  [/^(plane|suitcase|train|bus|car|taxi|bike|boat|scooter|map|run)$/, ['missed the last ride home', 'a road trip'], 'text me when you’re home'],
  [/^(beach|sea|sun|mountain|camping|swim)$/, ['the best holiday', 'someone got sunburnt'], 'without ME?'],
  [/^(party|gift|balloon|cake|christmas|fireworks|dance|beer|wine|bottle)$/, ['a surprise party', 'somebody’s birthday'], 'why wasn’t i invited'],
  [/^(football|basketball|tennis|gym|ski|skiing|trophy)$/, ['won by one point', 'fell in the final'], 'your legs tomorrow. good luck'],
  [/^(money|bag|package|shoe|dress|shirt|hat|coat)$/, ['spent the rent', 'a very big sale'], 'show me. now'],
  [/^(pizza|burger|fries|noodles|sushi|soup|rice|bread|croissant|cheese|egg|chicken|steak|salad|pancake|icecream|cookie|chocolate|candy|apple|banana|strawberry|watermelon|orange|lemon|avocado|carrot|corn|mushroom)$/, ['ordered way too much', 'ate it all alone'], 'did you save me some'],
  [/^(cup|milk)$/, ['the third coffee today', 'spilled it on a white shirt'], 'you need to sleep'],
  [/^(phone|camera|wifi|battery)$/, ['2 percent battery', 'texted the wrong person'], 'is THAT why you didn’t answer'],
  [/^(bed|moon|star)$/, ['slept through the alarm', 'awake at 4am again'], 'go to SLEEP'],
  [/^(book|teacher)$/, ['forgot the exam', 'stuck in the library'], 'you can copy mine'],
  [/^(baby|mom|dad|grandma|grandpa|family)$/, ['a family dinner', 'someone told an old story'], 'say hi from me'],
  [/^(movie|tv|game|music|sing|guitar|piano)$/, ['karaoke went wrong', 'one more episode'], 'ok but was it good'],
  [/^(haircut|lipstick|glasses)$/, ['a new look', 'a very brave haircut'], 'photo. RIGHT now'],
  [/^(key|door|house|window|elevator)$/, ['locked out again', 'moved to a new flat'], 'my sofa is free']];
const namesIn = (t, lang) => { const sc = Doodle.fresh(); if (lang) sc.lang = lang; if (/[\u3400-\u9fff]/.test(t)) Doodle.hear(sc, t, t); else t.split(/\s+/).forEach(w => Doodle.hear(sc, w)); return (sc.glyphs || []).map(g => String(g.name)); };
window.fit = (t, lang) => { let l = []; try { l = namesIn(t, lang); } catch (e) {} const pet = l.find(n => ANIMAL.includes(n)), row = TOPIC.find(r => l.some(n => r[0].test(n)));
  if (pet) return {no: [`the ${pet} ran away`, row ? row[1][0] : `adopted a second ${pet}`], theo: `wait. whose ${pet} is that`, mia: `is the ${pet} ok??`, hit: 'i cannot look at this'};
  if (row) return {no: row[1].slice(), theo: 'wait. is that you?', mia: row[2], hit: 'i cannot look at this'};
  return {no: ['no idea. a potato?', 'abstract art'], theo: 'wait. is that you?', mia: 'ok now tell me the whole story', hit: 'i cannot look at this'}; };

/* ---------- a truth or a dare you wrote yourself ---------- */
const WORST = [{ph: 'mia-worst.webp', cap: 'this is me right now'}, {ph: 'mia-worse.png', cap: 'i looked at the first one. this is me looking'}];
const THING = [[/\bcat|kitten|猫/, 'cat'], [/\bdog|puppy|狗/, 'dog'], [/dessert|cake|pudding|sweet|甜/, 'dessert'], [/coffee|cafe|咖啡/, 'cafe'], [/drink|beer|wine|cocktail|酒/, 'drink'], [/rain|weather|window|outside|雨/, 'rain'], [/party|friends|派对/, 'party'], [/sea|beach|view|sunset|海/, 'pier']];
const TRUTH = [
  [/crush|love|kiss|date\b|dating|marry|fancy|\blike me|喜欢|爱/, ['yes there is someone. no you can’t have the name', 'ok. the barista. he spells my name wrong and i let him']],
  [/\bex\b|前任/, ['i looked at his profile. once. ok, daily', 'i still have his hoodie. it’s a good hoodie']],
  [/\blie|lied|lying|secret|hide|hiding|骗|秘密/, ['i said i was on my way. i was in bed', 'your birthday present was from the petrol station']],
  [/scared|fear|afraid|怕/, ['moths. don’t laugh', 'the noise my fridge makes at 3am']],
  [/embarrass|worst|shame|awkward|尴尬|丢人/, ['i called my boss mum. on a call. with clients', 'i waved back at someone who was waving at somebody else']],
  [/money|cost|spend|spent|salary|rent|钱/, ['too much. it was a candle', 'i can’t say the number out loud']],
  [/\beat|\bate|food|dinner|lunch|breakfast|snack|吃/, ['cereal. standing up. in the dark', 'i ate the whole thing and hid the box']],
  [/sleep|bed\b|wake|睡/, ['4am. i was watching a man build a pool', 'i was asleep when you called. i lied']],
  [/\bjob|work|boss|quit|工作|老板/, ['i wrote the resignation email. it’s in drafts', 'i cried in the good toilet. on the 4th floor']],
  [/max|theo\b/, ['max. but don’t tell him, he’ll be unbearable', 'i told max already. sorry']],
  [/^\s*who|\bwho\b|谁/, ['you. it’s you. happy?', 'max. don’t tell him i said that']],
  [/^\s*where|where\b|哪/, ['at home. on the sofa. i said i was at the gym', 'outside your house. no. at the bakery next to it']],
  [/^\s*when|when\b|什么时候/, ['last tuesday. nobody saw', 'this morning. twice']],
  [/^\s*why|why\b|为什么/, ['because it was 2am and it felt like a good idea', 'i panicked. that’s the whole story']],
  [/how many|how much|how often|多少|几/, ['eleven. don’t look at me like that', 'i stopped counting on wednesday']],
  [/^\s*(did|do|does|have|has|are|is|was|were|would|will|can|could|should)\b|吗/, ['yes. and i’d do it again', 'ok yes. but only once']]];
const DARE = [
  [/scream|shout|yell|loud|喊|叫/, ['did it. the neighbours are at the door', 'did it again. a dog answered']],
  [/sing|song|唱/, ['sang it in the lift. the lift was not empty', 'sang the chorus too. someone clapped']],
  [/danc|跳舞/, ['danced. the security camera saw everything', 'danced again. with a chair']],
  [/\bcall|phone|ring|打电话/, ['called. it went to voicemail. i left a poem', 'called again. they picked up. i hung up']],
  [/\bboss|老板/, ['done. he sent a thumbs up. i’m quitting', 'done. he wants a meeting now']],
  [/\bex\b|前任/, ['sent it. he is typing. he stopped typing', 'sent a second one. he said “who is this”']],
  [/text|message|\bdm\b|email|write|发/, ['sent it. they’re typing… they stopped typing', 'sent another one. now i have to move house']],
  [/post|story|share|朋友圈/, ['posted. my mum liked it first', 'posted it again. with your name on it']],
  [/\beat|lick|bite|drink|taste|spicy|吃|喝/, ['ate it. i can feel my heartbeat', 'had a second one. i see colours']],
  [/run|jump|push.?up|squat|plank|climb|walk|跑/, ['did it. i’m on the floor now', 'did ten more. please send help']],
  [/wear|dress|shirt|hat\b|sock|outfit|穿/, ['wearing it. people are staring', 'wearing it backwards now. happy?']],
  [/buy|pay|spend|order|买/, ['bought it. there goes lunch', 'bought two. i’m your problem now']],
  [/\bsay\b|\btell\b|说/, ['said it. out loud. a man on the bus clapped', 'said it louder. he moved seats']],
  [/clean|wash|cook|make|打扫/, ['done. it only took one small fire', 'did it properly this time. i have proof']]];
/* n: how many times you said "not good enough" */
window.answerTo = (kind, text, n) => { const t = text.toLowerCase();
  if (kind === 'dare') { if (/face|selfie|ugly|smile|yourself|脸|自拍/.test(t) && !/wash|book/.test(t)) return pick2(WORST, n); if (/photo|picture|\bpic|show|send|照片|拍/.test(t)) { const o = THING.find(x => x[0].test(t)); if (o) return {ph: o[1] + '.jpg', cap: n ? 'same one. closer. look at it' : 'here. happy?'}; if (/photo|picture|\bpic|照片|拍/.test(t)) return pick2(WORST, n); } }
  const row = (kind === 'dare' ? DARE : TRUTH).find(r => r[0].test(t)); return row ? pick2(row[1], n) : pick2(kind === 'dare' ? ['did it. i have no dignity left', 'did it again. someone filmed it'] : ['i was hoping you’d never ask. pass?', 'ok ok. it’s embarrassing and max was there'], n); };
}
