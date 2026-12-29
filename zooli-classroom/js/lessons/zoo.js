/* Virtual field trip · A visit to the zoo
   ride the zoo bus → meet six animals in the garden, the jungle and by the river → three little missions → the photo album */
import { trip, doTrick, feed } from '../ways/trip.js';
import { sfx } from '../audio.js';
import { burstAt } from '../fx.js';
import { LINES, PRAISE } from '../lines.js';

const lines = {
  ...LINES,
  open: ['Tap our friends!', 'Hello, explorer! Today we are going to the zoo! Our friends want to come too. Tap them, and they will hop into the bus!'],
  board: 'Everybody is in the bus!', go: ['Tap the bus!', 'Are you ready? Tap the bus, and off we go!'], way: "Beep beep! We're on our way! You can tap the bus to honk!", there: "Hooray! We're at the zoo!",
  look: ['Tap an animal!', 'Wow! Look around! Slide the picture, or tap the arrows. When you see an animal, tap it!'], next: ['Who else is here?', 'Who else lives here? Look around, and find them!'], click: ['Take a photo!', 'Now take a photo! Tap the camera!'], click2: ['Take a photo!', 'Click! Take a photo!'], found_all: 'Wow! You met all the animals!',
  n_elephant: 'An elephant!', m_elephant: 'Look at the long nose! It is called a trunk. The elephant drinks and washes with it.', p_elephant: ['Tap the elephant!', 'Tap the elephant, and see what the trunk can do!'], d_elephant: 'Splish, splash! A shower!',
  n_peacock: 'A peacock!', m_peacock: 'A peacock is a big bird. Its feathers are blue and green.', p_peacock: ['Tap the peacock!', 'Tap the peacock, and it will dance!'], d_peacock: 'So beautiful! Peacocks love to dance in the rain!',
  n_monkey: 'A monkey!', m_monkey: 'The monkey lives in the trees. It swings from branch to branch!', p_monkey: ['Feed the monkey!', 'The monkey is hungry! Give it the banana!'], d_monkey: 'Yummy! Thank you!',
  n_tiger: 'A tiger!', m_tiger: 'The tiger lives in the jungle. It has black stripes!', p_tiger: ['Tap the tiger!', 'Can you roar like a tiger? Tap, and roar with it!'], d_tiger: 'What a big, brave roar!',
  n_parrot: 'A parrot!', m_parrot: 'The parrot is green. It can say the words that we say!', p_parrot: ['Tap the parrot!', 'Say hello, and tap the parrot!'], d_parrot: 'It said hello to you!',
  n_panda: 'A panda!', m_panda: 'The panda is black and white. It eats bamboo all day!', p_panda: ['Feed the panda!', 'Give the panda some bamboo!'], d_panda: 'Crunch, crunch! Bamboo is so good!',
  'hello@girl': 'Hello! Hello!', 'monkey@boy': 'Ooh ooh! Ah ah!', 'crunch@boy': 'Yum yum yum!',
  t_hear: ['Who is this?', 'Listen well! Who makes this sound? Find that animal!'], y_hear: 'Yes! That was the tiger!', t_food: ['Who eats this?', 'Look, bamboo! Who eats bamboo? Find that animal!'], y_food: 'Yes! The panda eats bamboo!', t_nose: ['Whose trunk is this?', 'Somebody has a very long nose! Who is it? Find that animal!'], y_nose: 'Yes! The elephant has a long trunk!', seek: 'Hmm, not this one! Keep looking!',
  album: ['Tap your favourite photo!', 'Look, this is your photo album! Which animal do you love the most? Tap it!'], home: 'What a wonderful trip! You are a real explorer!'
};
const roar = async (s, e) => { sfx.roar(); e && s.act(e, 'cheer', 800); await s.wait(1300); }, trumpet = async (s, e) => { sfx.trumpet(); e && s.act(e, 'grow', 800); await s.wait(1300); };
const water = (s, e) => { sfx.splash(); s.act(e, 'jump', 700); burstAt(e, { n: 34, power: 1.500, kind: 'dot', colours: ['#8fd8ff', '#fff', '#4fb4f4'] }); };
const bus = '<svg viewBox="0 0 300 180"><g stroke="#8a4a12" stroke-width="4" stroke-linejoin="round"><path d="M22 34Q24 16 44 16H232Q250 16 258 34L276 84Q288 88 288 104V138H14V48Q14 40 22 34z" fill="#ffc62e"/><path d="M14 104H288V118H14z" fill="#ff7a3d" stroke="none"/><g fill="#c8efff"><rect x="32" y="34" width="50" height="46" rx="9"/><rect x="92" y="34" width="50" height="46" rx="9"/><rect x="152" y="34" width="50" height="46" rx="9"/><path d="M212 34H238L256 80H212z"/></g></g><path d="M14 138H288" stroke="#8a4a12" stroke-width="7"/><circle cx="278" cy="98" r="7" fill="#fff6c8" stroke="#8a4a12" stroke-width="3"/><g fill="#6b3f1a"><path d="M48 96q8-10 16 0z M108 96q8-10 16 0z M168 96q8-10 16 0z"/></g><g class="wheel"><circle cx="76" cy="142" r="26" fill="#3c3a48"/><circle cx="76" cy="142" r="12" fill="#e9edf5"/><path d="M76 130v24M64 142h24" stroke="#8b93a8" stroke-width="4"/></g><g class="wheel"><circle cx="226" cy="142" r="26" fill="#3c3a48"/><circle cx="226" cy="142" r="12" fill="#e9edf5"/><path d="M226 130v24M214 142h24" stroke="#8b93a8" stroke-width="4"/></g></svg>';
const gate = '<svg viewBox="0 0 440 290" ><g stroke="#7a4a22" stroke-width="5" stroke-linejoin="round"><path d="M20 290V84Q20 66 40 66T60 84V290z M380 290V84Q380 66 400 66T420 84V290z" fill="#d99a55"/><path d="M8 104Q220-46 432 104L416 142Q220 8 24 142z" fill="#5cbf4e"/></g><g font-family="Baloo 2" font-weight="800" font-size="74" text-anchor="middle" stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"><text x="160" y="94" fill="#ff5b4a" transform="rotate(-10 160 80)">Z</text><text x="220" y="84" fill="#2f8fe8">O</text><text x="282" y="94" fill="#ff9d1f" transform="rotate(10 282 80)">O</text></g><g fill="#6fcf5c" stroke="#3c8f35" stroke-width="3"><circle cx="40" cy="58" r="20"/><circle cx="400" cy="58" r="20"/></g></svg>';

export default {
  id: 'zoo', way: 'trip', title: 'A visit to the zoo', subject: 'Animals and birds', group: 'ways', lang: 'en', packs: ['zoo', 'shared'], lines, praise: PRAISE, sticker: 'elephant', soft: true,
  steps: trip({
    vehicle: bus, road: 'hills', gate, friends: ['rabbit', 'cat', 'girl'], zones: ['garden', 'jungle', 'river'],
    spots: [
      { id: 'elephant', name: 'Elephant', art: 'elephant', zone: 0, at: [36, 70, 34, 70], w: 40, play: doTrick(3, water) },
      { id: 'peacock', name: 'Peacock', art: 'k_peacock', zone: 0, at: [76, 74, 80, 64], w: 32, idle: 'sway', play: doTrick(2, (s, e, k) => { sfx.note(k); s.act(e, 'spin', 900); burstAt(e, { n: 26, kind: 'petal', colours: ['#38b6a3', '#3f7fe8', '#ffd34d'] }); }) },
      { id: 'monkey', name: 'Monkey', art: 'monkey', zone: 1, at: [24, 52, 20, 52], w: 30, play: feed('banana') },
      { id: 'tiger', name: 'Tiger', art: 'k_n_tiger', zone: 1, at: [54, 76, 52, 74], w: 34, play: doTrick(2, (s, e) => { sfx.roar(); s.act(e, 'cheer', 800); }) },
      { id: 'parrot', name: 'Parrot', art: 'parrot', zone: 1, at: [82, 36, 84, 40], w: 25, idle: 'sway', play: doTrick(1, (s, e) => { s.act(e, 'jump'); sfx.boing(); }) },
      { id: 'panda', name: 'Panda', art: 'panda', zone: 2, at: [54, 74, 50, 74], w: 36, play: feed('bamboo') }
    ],
    sounds: { elephant: trumpet, tiger: roar, monkey: s => s.say('monkey@boy'), parrot: s => s.say('hello@girl'), panda: s => s.say('crunch@boy'), peacock: null },
    tasks: [{ ask: 't_hear', hear: 'tiger', find: 'tiger', yes: 'y_hear' }, { ask: 't_food', find: 'panda', yes: 'y_food', show: '<img src="assets/img/bamboo.webp" alt="">' }, { ask: 't_nose', find: 'elephant', yes: 'y_nose', show: '<svg viewBox="0 0 80 50"><path d="M4 6Q34 2 40 24T70 38" fill="none" stroke="#8a9099" stroke-width="15" stroke-linecap="round"/><path d="M4 6Q34 2 40 24T70 38" fill="none" stroke="#aab0ba" stroke-width="10" stroke-linecap="round"/><path d="M24 4l-3 9M35 11l-8 6M42 24l-9 3M50 32l-3 8" stroke="#8a9099" stroke-width="2"/></svg>' }]
  })
};
