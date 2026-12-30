/* Virtual visit · Zoo animals (LKG)
   the gate opens → meet five animals → who is hiding? → feed them → bring the babies to their mothers → move like them → safari ride and the Zoo Explorer badge.
   The engine is js/ways/safari.js; to add an animal, draw it in js/ways/animals.js and put its name, place and lines here. What the guide says is in tools/voice-script.txt. */
import { arrive, meet, hide, feed, babies, moves, ride } from '../ways/safari.js';
import { LEAVES, GRASS, BADGE } from '../ways/zoo-places.js';
import { LINES, PRAISE } from '../lines.js';

const lines = {
  ...LINES,
  welcome: "Hey there, little explorer! Welcome to our zoo! Are you ready to meet some amazing animals?", open_gate: ['Open the gate!', "Pull the golden ring, and open the big gate! Come on, let's explore!"], inside: 'Wow! We are inside! Look at all the animals!', start: "They are waving at us! Let's go and say hello!",
  m_lion: ['Lion', "Whoa! Look who's here! This is Leo the lion! See the fluffy hair around his face? That is his mane!"], p_lion: ['Stroke his mane!', "Shh! Leo loves a cuddle. Can you stroke his fluffy mane?"], d_lion: 'Hee hee! He likes you! The lion says, roar!',
  m_elephant: ['Elephant', 'Wowww! Look at this big, big elephant! See that long nose? It is called a trunk!'], p_elephant: ['Lift the trunk!', 'Can you help the elephant lift its trunk, up, up, up?'], d_elephant: 'Splash! A shower! The elephant drinks and washes with its trunk!',
  m_giraffe: ['Giraffe', 'Hello, tall friend! This is a giraffe! Look at its super long neck!'], p_giraffe: ['Stretch the neck!', 'Can you pull its neck up, up, up to the sky?'], d_giraffe: 'Whoa, so tall! With a long neck, it can eat leaves from the very top of the trees!',
  m_monkey: ['Monkey', "Oopsie! Look who's jumping around! It's a monkey! Monkeys love to climb trees!"], p_monkey: ['Swing the monkey!', 'Can you help the monkey swing across the trees?'], d_monkey: 'Wheee! Up and down! The monkey swings with its long arms and its curly tail!',
  m_zebra: ['Zebra', 'Look at those beautiful stripes! This is a zebra! Black, white, black, white!'], p_zebra: ['Feel the stripes!', 'Can you run your finger over the stripes?'], d_zebra: 'Listen, the stripes make music! Every zebra has its own stripes!',
  come1: "Come on! Another animal friend is waiting for us!", come2: 'Ooh! I can hear somebody! Who could it be?', come3: "This way, little explorer! Let's walk on!", come4: "Shh! I think I see somebody over there!", met: 'Hooray! You met five animal friends! Lion, elephant, giraffe, monkey and zebra!',
  h_lion: ['Who is hiding?', "Waittt! Did you hear that? Someone is hiding behind a bush! Which one is moving? Pull it away, and look!"], not_here: 'Oh! Only a butterfly! Hee hee! Shh, listen again!', f_lion: "Rooooar! It was Leo the lion! He was hiding with his big, fluffy mane!",
  h_elephant: ['Who is hiding?', "Look, something long is waving above the leaves! And there is water! Who could it be? Push the leaves away!"], f_elephant: 'Woohoo! You found the elephant! We could see its long trunk!',
  h_giraffe: ['Who is hiding?', "Oh my! Somebody is looking at us from above the trees! Who is so, so tall? Push the trees away!"], f_giraffe: "Tada! It's the giraffe! Its neck is too long to hide!",
  h_monkey: ['Bring the banana!', "Did you see that? Somebody is jumping from tree to tree! Let's put a banana here. I wonder who will come!"], f_monkey: 'Ha ha ha! It is our cheeky little monkey! It smelled the banana!',
  h_zebra: ['Who is hiding?', "Hmm! I see black, and white, and black, and white! Who has stripes like that? Slide the tall grass away!"], f_zebra: "Yayyy! It's the zebra! Those stripes are super for hiding in the grass!",
  more1: 'Shh! I think somebody else is hiding, too!', more2: "Come on, tiptoe, tiptoe! Let's look over there!", all_found: 'Woohoo! You found everybody! What sharp eyes you have!',
  hungry: "Oh no! Did you hear that rumbling? Some of our animal friends are hungry! Shall we help them?", e_monkey: ['Feed the monkey!', "The monkey is hungry! What do you think it would like to eat?"], e_giraffe: ['Feed the giraffe!', 'And the giraffe is looking for something green, from the top of the trees!'], e_elephant: ['Feed the elephant!', 'What a big tummy! The elephant would love something green, from the ground!'],
  try_food: "Hmmm! Let's try another one. What do you think our friend would like to eat?", no_toy: "Ha ha ha! We cannot eat that! Let's try another one!", no_bone: "Hmmm! That is for a dog. What would our friend like?",
  y_monkey: 'Yummy, yummy! Monkeys love bananas!', y_giraffe: 'Crunch, crunch! Giraffes love fresh, green leaves!', y_elephant: 'Munch, munch! Elephants eat lots and lots of grass!',
  babies: "Aww! Look who is coming! The baby animals want to play!", b_lion: 'Look! This is a baby lion. A baby lion is called a cub!', w_lion: ['Find the mommy!', 'Can you help this little cub find its mommy? Bring them together!'], h_lion_mom: 'Aww! A big hug! The mommy lion has no mane. And the baby is a cub!',
  b_elephant: 'Oh, look at those big ears! This is a baby elephant. It is called a calf!', w_elephant: ['Find the mommy!', 'Where is your mommy, little one? Can you take the calf to its mommy?'], h_elephant_mom: 'Hooray! The little calf holds on to its mommy!', b_giraffe: 'And this is a baby giraffe! It is a baby, and it is already taller than you!', w_giraffe: ['Find the mommy!', 'Who is its mommy? Look for the long neck, and bring them together!'], h_giraffe_mom: 'Mwah! A kiss from way up high! The baby giraffe is so happy!',
  not_mom: "Hmmm! That is somebody else's mommy! Who looks just like the baby?",
  v_elephant: "It's time to move! Look, the elephant swings its long trunk! Swish, swish!", g_elephant: ['Swing like an elephant!', 'Stand up! Swing your arm like a trunk! Swish, and swish!'], n_elephant: 'Woohoo! What a wonderful elephant you are!',
  v_monkey: 'Boing, boing! The monkey is jumping!', g_monkey: ['Jump like a monkey!', 'Jump like a monkey! Up, and up, and up!'], n_monkey: 'Ha ha ha! You jump so high, little monkey!',
  v_penguin: "Ooh, who is this? A penguin! It walks with a funny little waddle!", g_penguin: ['Waddle like a penguin!', 'Arms down, feet together, and waddle, waddle, waddle!'], n_penguin: 'Hee hee! What a cute little penguin!',
  v_giraffe: 'And look at the giraffe! It stretches up tall, up to the clouds!', g_giraffe: ['Stretch like a giraffe!', 'Stand on your toes, and stretch up tall! Up, up, up!'], n_giraffe: 'Whoa! You are as tall as a giraffe! Phew, what fun!',
  jeep: 'Beep beep! Our safari jeep is here! Jump in!', drive: ['Pull the jeep!', 'Pull the jeep, and off we go, to say hello to our friends again!'],
  who_trunk: ['Who has a long trunk?', 'Look, two friends! Who has a long, long trunk?'], r_elephant: 'Yes! The elephant has a long trunk! Hello, big friend!', who_roar: ['Who makes a big roar?', 'Ooh! Did you hear that? Who makes a big, big roar?'], r_lion: "That's Leo! The lion makes a big roar!", who_neck: ['Who has a long neck?', 'Look up, up, up! Who has a long neck?'], r_giraffe: 'The giraffe! It is waving down at us!', who_stripes: ['Who has stripes?', 'Black, white, black, white! Who has beautiful stripes?'], r_zebra: 'Yes, the zebra! Bye bye, stripy friend!',
  i_lion: 'Hello, Leo! You have a fluffy mane!', i_elephant: 'Hello, elephant! You have a long trunk!', i_giraffe: 'Hello, giraffe! You have a long neck!', i_monkey: 'Hello, monkey! You have a curly tail!', i_zebra: 'Hello, zebra! You have stripes!',
  explorer: "Yayyyyy! You did it, little explorer! You met all our animal friends! You're now a Zoo Explorer!", bye: 'Here is your Zoo Explorer badge! Wear it with a big smile!'
};
const TOY = (art, label) => ({ art, label, why: 'no_toy' }), BONE = { art: 'bone', label: 'bone', why: 'no_bone' };
export default {
  id: 'zoo-animals', way: 'trip', title: 'Zoo animals', subject: 'Animals', group: 'ways', lang: 'en', packs: ['zoo-animals', 'shared'], lines, praise: PRAISE.slice(0, 12), sticker: BADGE, soft: true,
  steps: [
    arrive,
    meet([{ name: 'lion', zone: 'savanna', does: 'mane' }, { name: 'elephant', zone: 'river', does: 'trunk' }, { name: 'giraffe', zone: 'meadow', does: 'neck' }, { name: 'monkey', zone: 'jungle', does: 'branch' }, { name: 'zebra', zone: 'grassland', does: 'stripes' }]),
    hide(['lion', 'elephant', 'giraffe', 'monkey', 'zebra']),
    feed([{ name: 'monkey', zone: 'jungle', food: { art: 'banana', label: 'banana' }, other: [TOY('ball', 'ball'), BONE] }, { name: 'giraffe', zone: 'savanna', food: { art: LEAVES, label: 'leaves' }, other: [TOY('shoes', 'shoes'), { art: 'cheese', label: 'cheese' }] }, { name: 'elephant', zone: 'river', food: { art: GRASS, label: 'grass' }, other: [BONE, TOY('cap', 'cap')] }]),
    babies([{ name: 'lion', zone: 'savanna', moms: ['lion'] }, { name: 'elephant', zone: 'river', moms: ['elephant', 'lion'] }, { name: 'giraffe', zone: 'grassland', moms: ['giraffe', 'elephant'] }]),
    moves([{ name: 'elephant', zone: 'river', how: 'swing', beat: 'thud' }, { name: 'monkey', zone: 'jungle', how: 'hop', beat: 'boing' }, { name: 'penguin', zone: 'ice', how: 'waddle', beat: 'step' }, { name: 'giraffe', zone: 'meadow', how: 'stretch', beat: 'twinkle' }]),
    ride([{ ask: 'who_trunk', who: 'elephant', also: 'zebra', zone: 'river' }, { ask: 'who_roar', who: 'lion', also: 'monkey', zone: 'savanna' }, { ask: 'who_neck', who: 'giraffe', also: 'elephant', zone: 'meadow' }, { ask: 'who_stripes', who: 'zebra', also: 'lion', zone: 'grassland' }])
  ]
};
