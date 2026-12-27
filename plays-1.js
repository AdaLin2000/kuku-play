/* One evening: three moments when most people send "haha" */
PLAYS.evening = {t: 'Never send “haha” again.', s: 'One evening, three better answers.', emo: '🌆', bg: '#FFDE3B', with: ['theo', 'mia'], group: true, room: 'us three', scene: 'Friday, 5:58pm. You are tired. Your friends keep writing.', steps: ['The boss wants a call: shake your face', 'Theo cut his own hair: press his photo', 'Mia asks about your date: drop one picture in'],
async go(c) {
  const turn = k => new Promise(r => { c.next = async () => { await c.wait(1300); c.next = null; c.dock.textContent = ''; c.hint(''); await c.wait(500); r(); }; PLAYS[k].go(c); });
  await turn('mood'); c.note('7:42pm'); await turn('pressure'); c.note('9:10pm'); await turn('drop');
  c.note('One evening. Three answers. You typed nothing'); await c.say('theo', 'this chat is the best part of my day'); c.hint('Not one “haha”');
}};
