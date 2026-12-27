/* Lines that several lessons share. Each lesson adds its own.
   A line is either 'text' or ['text on screen', 'text for the voice'] when the two must differ. */
export const LINES = {
  n1: 'One!', n2: 'Two!', n3: 'Three!', n4: 'Four!', n5: 'Five!',
  yes1: 'Yes! Well done!', yes2: "That's right!", yes3: 'Wonderful!', yes4: 'You did it!', yes5: 'Great job!',
  yes6: 'Look what you can do!', yes7: 'Wow! That is lovely!', yes8: 'Your chalk is magic!',
  try1: 'You kept trying, and you did it!', try2: 'You did not give up. Brilliant!', try3: 'Trying again made it work! Hooray!',
  again: 'Almost! Try again.', again2: 'Ooh, so close! One more time.', again3: 'Good try! Have another go.',
  watch: 'Good try! Watch the chalk, then have another go.',
  fin: 'Hooray! You finished the whole lesson!',
  gift: ['Tap your surprise!', 'There is a surprise for you! What could it be? Tap it!'], got: 'Wow! A new sticker for your blackboard!',
  resume: "Let's carry on! Tap to play."
};
export const PRAISE = ['yes1', 'yes2', 'yes3', 'yes4', 'yes5', 'yes6', 'yes7', 'yes8'];
/* Kannada praise and help, recorded earlier for the main app */
export const LINES_KN = {
  K_yes1: 'ಶಭಾಷ್!', K_yes2: 'ವಾಹ್! ಸೂಪರ್!', K_yes3: 'ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!', K_yes4: 'ಹೌದು! ಜಾಣ ಮರಿ!',
  K_try: 'ಪರವಾಗಿಲ್ಲ! ಮತ್ತೆ ಪ್ರಯತ್ನಿಸು!', K_yay1: 'ಗೆದ್ದೆ! ನೀನು ಗೆದ್ದೆ!'
};
export const PRAISE_KN = ['K_yes1', 'K_yes2', 'K_yes3', 'K_yes4'];
export const shown = l => Array.isArray(l) ? l[0] : l;
export const spoken = l => Array.isArray(l) ? l[1] : l;
