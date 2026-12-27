/* Lines that several lessons share. Each lesson adds its own.
   A line is either 'text' or ['text on screen', 'text for the voice'] when the two must differ. */
export const LINES = {
  n1: 'One!', n2: 'Two!', n3: 'Three!', n4: 'Four!', n5: 'Five!',
  yes1: 'Yes! Well done!', yes2: "That's right!", yes3: 'Wonderful!', yes4: 'You did it!', yes5: 'Great job!',
  again: 'Almost! Try again.',
  fin: 'Hooray! You finished the whole lesson!',
  resume: "Let's carry on! Tap to play."
};
export const PRAISE = ['yes1', 'yes2', 'yes3', 'yes4', 'yes5'];
/* Kannada praise and help, recorded earlier for the main app */
export const LINES_KN = {
  K_yes1: 'ಶಭಾಷ್!', K_yes2: 'ವಾಹ್! ಸೂಪರ್!', K_yes3: 'ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!', K_yes4: 'ಹೌದು! ಜಾಣ ಮರಿ!',
  K_try: 'ಪರವಾಗಿಲ್ಲ! ಮತ್ತೆ ಪ್ರಯತ್ನಿಸು!', K_yay1: 'ಗೆದ್ದೆ! ನೀನು ಗೆದ್ದೆ!'
};
export const PRAISE_KN = ['K_yes1', 'K_yes2', 'K_yes3', 'K_yes4'];
export const shown = l => Array.isArray(l) ? l[0] : l;
export const spoken = l => Array.isArray(l) ? l[1] : l;
