/* Learning through movement · Move and count
   warm up → jump and count → clap for the sound of B → left, right, up, down → move like animals → a dance that grows */
import { copy, jumps, claps, steps, animals, dance } from '../ways/move.js';
import { sfx } from '../audio.js';
import { LINES, PRAISE } from '../lines.js';

const lines = {
  ...LINES,
  open: 'Hello, hello! Stand up, and make some space! Today we will move, and learn!', watch: 'Watch me!',
  t_wave: ['Wave!', 'Now you! Wave your hand up high! Tap the green tick when you have done it.'], t_toes: ['Touch your toes!', 'Now you! Stretch up high, and then touch your toes!'], t_clap: ['Clap your hands!', 'Now you! Clap your hands with me!'],
  jump: "Let's jump, and count our jumps!", w2: 'First, watch! Two jumps!', j2: ['Jump 2 times!', 'Now you! Jump two times with me!'], y2: 'Two jumps!', w3: 'Now watch! Three jumps!', j3: ['Jump 3 times!', 'Now you! Jump three times with me!'], y3: 'Three jumps!', w5: 'Ooh, five jumps! Watch!', j5: ['Jump 5 times!', 'Now you! Jump five times with me!'], y5: 'Five jumps! You are so strong!',
  sound: 'This is the letter B. B says buh! When a word begins with buh, clap your hands!', still: 'If it does not begin with buh, stand still, like a statue!',
  c_ball: 'Ball! Buh, ball! Clap, or stand still?', r_ball: 'Yes! Ball begins with B!', h_ball: 'Listen again! Buh, ball! It begins with B, so clap!', c_cat: 'Cat! Clap, or stand still?', r_cat: 'Yes! Cat does not begin with B!', h_cat: 'Listen again! Cat. No buh in front, so stand still!', c_book: 'Book! Clap, or stand still?', r_book: 'Yes! Buh, book!', h_book: 'Listen again! Buh, book! It begins with B, so clap!', c_sun: 'Sun! Clap, or stand still?', r_sun: 'Yes! Sun does not begin with B!', h_sun: 'Listen again! Sun. No buh in front, so stand still!', c_banana: 'Banana! Clap, or stand still?', r_banana: 'Yes! Buh, banana!', h_banana: 'Listen again! Buh, banana! It begins with B, so clap!',
  dirs: "Let's move left, right, up and down! Do it with me, and tap the arrow!", go_left: ['Left!', 'Step to the left!'], go_right: ['Right!', 'Step to the right!'], go_up: ['Up!', 'Stretch up, up, up!'], go_down: ['Down!', 'Go down, down, down!'],
  ears: 'Now listen well! Do it, and tap the right arrow!', do_left: ['Listen!', 'Go left!'], do_right: ['Listen!', 'Go right!'], do_up: ['Listen!', 'Go up!'], do_down: ['Listen!', 'Go down!'], is_left: 'That arrow goes left.', is_right: 'That arrow goes right.', is_up: 'That arrow goes up.', is_down: 'That arrow goes down.',
  zoo: 'Now we are animals!', a_frog: 'Look, the frog hops!', b_frog: ['Hop like a frog!', 'Now you! Hop, hop, hop, like a frog!'], a_elephant: 'Look, the elephant stomps with its big, heavy feet!', b_elephant: ['Stomp like an elephant!', 'Now you! Stomp, stomp, like a big elephant!'], a_bird: 'Look, the bird flaps its wings!', b_bird: ['Flap like a bird!', 'Now you! Flap your arms, and fly like a bird!'],
  dance: "It's dance time! Watch my dance, and then do it with me!", m_clap: 'Clap!', m_stamp: 'Stamp!', m_jump: 'Jump!', m_turn: 'Turn!', your: ['Your turn to dance!', 'Now you! Dance it, and tap the pictures in the same order!'], look2: "Almost! Let's watch it one more time!",
  own: ['Make your own dance!', 'And now, make your very own dance! Tap four pictures!'], mine: 'Here comes your dance! Everybody, dance!', star: 'Wow! You are a dancing star!'
};
export default {
  id: 'move-count', way: 'move', title: 'Move and count', subject: 'Numbers, sounds and directions', group: 'ways', lang: 'en', packs: ['move-count', 'shared'], lines, praise: PRAISE.slice(0, 6), sticker: 'a_wavearms', soft: true,
  steps: [copy([['wave', 't_wave'], ['clap', 't_clap'], ['toes', 't_toes']]), jumps([2, 3, 5]), claps('B', [['ball', 'ball', true], ['cat', 'cat', false], ['book', 'book', true], ['sun', 'sun', false], ['banana', 'banana', true]]), steps(),
    animals([{ art: 'frog', id: 'frog', act: 'hop', as: 'jump' }, { art: 'elephant', id: 'elephant', act: 'stomp', as: 'stamp' }, { art: 'bluebird', id: 'bird', act: 'flap', as: 'up', sound: () => sfx.whoosh() }]),
    dance([['clap', 'clap'], ['stamp', 'a_stamp'], ['jump', 'a_wavearms'], ['turn', 'a_dance']], [2, 3])]
};
