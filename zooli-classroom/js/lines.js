/* Lines that several lessons share. Each lesson adds its own.
   How they are really spoken, with feeling, is in tools/voice-script.txt.
   A line is either 'text' or ['text on screen', 'text for the voice'] when the two must differ. */
export const LINES = {
  n1: 'One!', n2: 'Two!', n3: 'Three!', n4: 'Four!', n5: 'Five!',
  yes1: 'Yes! Yes! Well done!', yes2: "Woo hoo! That's right!", yes3: 'Wow! Wonderful!', yes4: 'Yay! You did it!', yes5: 'Hooray! Great job!',
  yes6: 'Wow! Look what you can do!', yes7: 'Wow! That is so beautiful!', yes8: 'Ooh! Your finger is magic!',
  yes9: 'Tada! All by yourself!', yes10: 'You are so good at this!', yes11: 'Boom! Just like that!', yes12: 'You make me want to dance!', yes13: 'Ooh, clever!', yes14: 'Oh, that was fun!',
  try1: 'Yes! You kept trying, and you did it! Hooray!', try2: 'You did not give up! You are brilliant!', try3: 'Trying again made it work! Hooray!',
  again: 'Ooh, almost! Try again! You can do it!', again2: "Ooh, so close! One more time! Let's go!", again3: "Good try! Come on, let's have another go!", again4: 'Almost! Take your time!', again5: 'Hmm, which one could it be?', again6: 'Good try! Look slowly!',
  nudge1: "Let's do it together!", nudge2: 'Look at the little hand!', nudge3: 'Take your time!',
  next1: "Another adventure is waiting! Let's go!", next2: 'I wonder what comes next!', next3: 'Shall we see what is next?', next4: 'I have another surprise for you!',
  watch: "Good try! Watch the chalk, then it's your turn again!",
  fin: ['You are a superstar!', 'Hooray! Hooray! You finished the whole lesson! You are a superstar!'],
  gift: ['Tap your surprise!', 'Ooh! There is a surprise for you! What could it be? Tap it!'], got: 'Wow! Look! A new sticker for your blackboard!',
  pick: ['How shall we learn today?', 'Hello, hello! How shall we learn today? Tap a picture!'],
  resume: 'Yay, you are back! Tap to play!'
};
export const PRAISE = ['yes1', 'yes2', 'yes3', 'yes4', 'yes5', 'yes6', 'yes9', 'yes10', 'yes11', 'yes12', 'yes13', 'yes14', 'yes7', 'yes8'];
/* Kannada praise and help, recorded earlier for the main app */
export const LINES_KN = {
  K_yes1: 'ಶಭಾಷ್!', K_yes2: 'ವಾಹ್! ಸೂಪರ್!', K_yes3: 'ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!', K_yes4: 'ಹೌದು! ಜಾಣ ಮರಿ!',
  K_try: 'ಪರವಾಗಿಲ್ಲ! ಮತ್ತೆ ಪ್ರಯತ್ನಿಸು!', K_yay1: 'ಗೆದ್ದೆ! ನೀನು ಗೆದ್ದೆ!'
};
export const PRAISE_KN = ['K_yes1', 'K_yes2', 'K_yes3', 'K_yes4'];
export const shown = l => Array.isArray(l) ? l[0] : l;
export const spoken = l => Array.isArray(l) ? l[1] : l;
