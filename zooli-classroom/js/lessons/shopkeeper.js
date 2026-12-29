/* Roleplay · Little Shopkeeper
   open the shop → fill the crates → serve three customers: count, give, take the money → close with something healthy */
import { opening, stock, serve, closing } from '../ways/role.js';
import { LINES, PRAISE } from '../lines.js';

const lines = {
  ...LINES,
  open: 'Good morning, shopkeeper! This is your very own shop! Pull up the shutter, and open it!', up: 'Here is your shop!', sign: ['Turn the sign!', 'Now turn the sign, so that everybody knows you are open!'], ready: 'Open! The shop is open!',
  box: ['Open the box!', 'A big box came for your shop! What could be inside? Tap it!'], sort: ['Fill the crates!', 'Fruits and vegetables! Put each one into its own crate!'], k_apple: 'Apple!', k_banana: 'Banana!', k_mango: 'Mango!', k_carrot: 'Carrot!', full: 'What a beautiful shop! Everything is in its place!',
  how: 'Tap the crate, and put them into the bag. Count with me!', give: ['Give the bag!', 'Ready! Tap the bag, and give it!'],
  'hi0@gran': ['2 apples, please!', 'Good morning, dear! Two apples, please!'], 'few0@gran': 'I would like two apples, dear.', 'many0@gran': 'Oh, two apples are enough for me!', 'other0@gran': 'Oh, I would like apples, please!', 'bye0@gran': 'Thank you, dear! What a lovely shop!',
  'hi1@man': ['4 bananas, please!', 'Hello! Four bananas, please! My family loves bananas!'], 'few1@man': 'A few more, please! I need four bananas.', 'many1@man': 'Ha ha! That is too many! Four is just right!', 'other1@man': 'Hmm, I would like bananas, please!', 'bye1@man': 'Thank you very much! See you tomorrow!',
  'hi2@girl': ['1 mango and 3 carrots, please!', 'Hi! One mango, and three carrots, please! The carrots are for my rabbit!'], 'few2@girl': 'Not yet! One mango, and three carrots, please!', 'many2@girl': 'Oh, that is too many!', 'other2@girl': 'I would like a mango and carrots, please!', 'bye2@girl': 'Thank you! My rabbit will be so happy!',
  pay: ['Take the coins!', 'Now they pay! Put the coins into the till, one by one!'], coin: ['Take the coins!', 'Put the coins into the till!'],
  close: 'What a busy day! All your customers came back to say thank you!', snack: ['Choose something to eat!', 'You worked so hard! Choose something good to eat!'], healthy: 'Yummy! Fruits and vegetables make us strong!', 'bye9@gran': 'Bye bye, little shopkeeper! See you tomorrow!'
};
const shop = { place: 'street', goods: [{ id: 'apple', art: 'apple' }, { id: 'banana', art: 'banana2' }, { id: 'mango', art: 'mango' }, { id: 'carrot', art: 'carrot' }], people: [{ art: 'grandma', voice: 'gran', wants: [['apple', 2]], coins: 2 }, { art: 'father', voice: 'man', wants: [['banana', 4]], coins: 4 }, { art: 'girl', voice: 'girl', wants: [['mango', 1], ['carrot', 3]], coins: 5 }] };
export default { id: 'shopkeeper', way: 'role', title: 'Little Shopkeeper', subject: 'Counting, fruits and vegetables', group: 'ways', lang: 'en', packs: ['shopkeeper', 'shared'], lines, praise: PRAISE.slice(0, 6), sticker: 'k_fruit', soft: true, steps: [opening, stock, serve, closing].map(f => f(shop)) };
