import json,hashlib,re
VO={}
def v(t,who='rudo',kn=None):
    i='x'+hashlib.md5((who+t).encode()).hexdigest()[:8]; VO[i]=dict(v=who,en=t); return i
def T(t,who='rudo'): return dict(t=t,a=v(t,who))
# scene item: (picture, x%, y%, size%, motion)
def it(*a): 
    a=list(a)+['']*(5-len(a)); return dict(p=a[0],x=a[1],y=a[2],s=a[3],m=a[4])
def pg(text,*items,bg='room'): return dict(**T(text,'nar'),items=[it(*i) for i in items],bg=bg)
def watch(intro,*pages): return dict(k='watch',**T(intro),pages=list(pages))
def pick(*r): # (question, answer, others)
    return dict(k='pick',rounds=[dict(**T(q),a_=a,o=o) for q,a,o in r])
def scene(bg,items,*asks): return dict(k='scene',bg=bg,items=[it(*i) for i in items],asks=[dict(**T(q),i=i) for q,i in asks])
def trace(say,*g): return dict(k='trace',**T(say),g=list(g))
def ln(d,s='',e='',c='',f=0): return dict(d=[d],s=s,e=e,c=c,f=f)
def letters(*ls): return [dict(k='trace',**T(f"This is the letter {l}. Trace it. Start from the dot."),L=l,done=T(f"{l}!")) for l in ls]
def cover(say,shape,brush='crayon',pal=1): return dict(k='cover',**T(say),shape=shape,brush=brush,pal=pal)
def match(say,*p): return dict(k='match',**T(say),pairs=list(p))
def grid(say,cells,**t): return dict(k='grid',**T(say),cells=list(cells),want=t)
def spot(say,bg,base,ch): return dict(k='spot',**T(say),bg=bg,base=[it(*i) for i in base],ch={str(k):x for k,x in ch.items()})
def fill(say,*rows): return dict(k='fill',**T(say),rows=list(rows))
def move(*a): return dict(k='move',**T("Let us move! Watch, then do it too."),acts=[dict(**T(t),p=p,m=m) for t,p,m in a])
def me(kind,say): return dict(k='me',**T(say),kind=kind)
W=[]
def world(name,kn,unit,pages,bg,theme): W.append(dict(name=name,kn=kn,unit=unit,pages=pages,bg=bg,theme=theme,levels=[]))
def lv(title,pages,obj,exp,out,cats,*steps):
    s=[]
    for x in steps: s+= x if isinstance(x,list) else [x]
    W[-1]['levels'].append(dict(title=title,a=v(title+'.','rudo'),pages=pages,obj=obj,exp=exp,out=out,cats=cats,steps=s))
H=['sun','waving hand']
# ───────── 1
world('Hello Meadow','ಹಲೋ ಹುಲ್ಲುಗಾವಲು','1. Pre-learning activities','7-14','w1','A sunny river meadow with butterflies and wild flowers')
lv('Hello, Zooli!',[7,8],'Use basic greetings: good morning, good night, hello, goodbye.',
 'Four little scenes play: the sun rises, the moon comes out, a friend arrives, a friend leaves. Each scene speaks its greeting and pauses so the child can say it back. Then Rudo speaks a greeting and the child taps the matching scene.','Says and recognises four greetings.','ABD',
 watch("Say it with me!",pg("Good morning!",('sun',50,38,46,'rise'),('girl',28,70,26,'hop'),bg='sky'),pg("Good night!",('crescent moon',66,28,24,'sway'),('bed',42,66,44),('sleeping face',36,52,14,'breathe'),bg='night'),
  pg("Hello!",('girl',32,58,34,'hop'),('waving hand',54,42,18,'wave'),bg='sky'),pg("Goodbye!",('boy',70,58,30,'leave'),('backpack',82,68,14,'leave'),('waving hand',34,48,20,'wave'),bg='sky')),
 pick(("Where is good morning?",'sun',['crescent moon','house']),("Where is good night?",'crescent moon',['sun','school']),("Who is saying hello?",'waving hand',['bed','backpack'])))
lv('This is me',[9,10],'Identify self; say own name; choose a favourite colour.',
 'The child taps the girl or the boy and hears "I am a girl" or "I am a boy". Their name appears in big capitals in a frame with their chosen friend. They pick a favourite colour and rub it over a giant pencil until it is full.','Says who they are, their name and a favourite colour.','AC',
 me('who',"Who are you? Tap the picture."),me('name',"Look! This is your name."),cover("Choose your favourite colour. Colour the pencil!",'pencil'))
lv('Clap, clap, clap',[11],'Join in a rhyme with actions.',
 'Hands, legs and a head bounce to a steady beat while the rhyme is spoken line by line. The child copies each action, then taps the picture for hands, feet and head when named.','Joins in the rhyme and links hands, legs and head to actions.','ABD',
 watch("Sing and move with me!",pg("Our two hands go clap, clap, clap!",('clapping hands',50,48,46,'beat')),pg("Our two legs go tap, tap, tap!",('foot',38,55,30,'beat'),('foot',64,55,30,'beat2')),pg("Our one head wears a cap, cap, cap!",('boy',50,60,40,'sway'),('billed cap',50,30,30,'sway'))),
 pick(("What do we clap?",'clapping hands',['foot','billed cap']),("What do we tap?",'foot',['ear','clapping hands']),("What goes on our head?",'billed cap',['running shoe','backpack'])))
lv("Rani's first day",[12],'Listen to a short story in English and recall it.',
 'A five-page picture story in our own words: Rani holds Amma\'s hand, feels shy at the gate, meets a smiling teacher and waves goodbye. Three picture questions follow; Rudo repeats a question as often as needed.','Follows a short story and remembers who and where.','BE',
 watch("Listen to the story of Rani.",pg("Today is Rani's first day at school.",('school',62,44,48),('girl',26,64,28,'hop'),bg='sky'),pg("Rani holds Amma's hand very tight.",('woman',42,54,36),('girl',60,64,26,'sway'),bg='sky'),pg("At the gate, Rani feels shy. Don't go, Amma!",('school',72,40,34),('woman',34,56,34),('girl',52,66,24,'shake'),bg='sky'),pg("Amma says, I will be here when you come out.",('woman',46,54,40,'sway'),('red heart',66,30,14,'beat'),bg='sky'),pg("A smiling teacher takes Rani inside. Rani waves. Bye bye, Amma!",('woman teacher',36,54,36),('girl',58,62,28,'hop'),('waving hand',74,42,14,'wave'),bg='sky')),
 pick(("Where did Rani go?",'school',['house','bus']),("Who held Rani's hand?",'woman',['boy','old man']),("Who took Rani inside?",'woman teacher',['baby','dog face'])))
lv('Oli says',[13,14],'Understand and follow action words.',
 'Oli calls twelve actions in two short sets. First the friend shows the move and the child copies it with their whole body, then taps the green tick. In the last round there is only the voice: the child taps the picture that matches, just like the book moves from say-gesture-model to say only.','Follows: sit, stand, walk, run, stop, dance, clap your hands, wave your arms, raise your hand, touch your toes, bend your waist, stamp your feet.','AD',
 move(("Sit!",'person in lotus position','sit'),("Stand!",'person standing','rise'),("Walk!",'person walking','walk'),("Run!",'person running','run'),("Stop!",'raised hand','stop'),("Dance!",'woman dancing','sway')),
 pick(("Run!",'person running',['person standing','person in lotus position']),("Stop!",'raised hand',['woman dancing','person walking']),("Sit!",'person in lotus position',['person running','woman dancing'])),
 move(("Clap your hands!",'clapping hands','beat'),("Wave your arms!",'waving hand','wave'),("Raise your hand!",'raised hand','rise'),("Touch your toes!",'foot','beat'),("Bend your waist!",'person bowing','bend'),("Stamp your feet!",'hiking boot','stamp')),
 pick(("Clap your hands!",'clapping hands',['foot','person bowing']),("Bend your waist!",'person bowing',['waving hand','hiking boot'])))
# ───────── 2
world('Paint Garden','ಬಣ್ಣದ ತೋಟ','2. Pre-writing activities','15-19','w2','A flower garden with a stone path, where everything can be painted')
lv('Paper magic',[15,16],'Build finger control by tearing, crushing and pasting.',
 'A plain elephant stands on the page. Wherever the finger goes, bits of coloured paper stick inside the outline. When enough is covered, the elephant comes alive and wiggles. The same is done with a flower using crushed paper balls. A card invites the family to repeat it with real newspaper.','Keeps finger movement inside a shape.','C',
 cover("Stick paper bits on the elephant!",'elephant','bits'),cover("Now stick paper balls on the flower!",'blossom','balls'))
lv('Colour splash',[17,18],'Scribble freely; print left and right palms.',
 'The child scribbles on a blank page with any crayon, with no right or wrong. Next, two hand shapes appear. Rudo asks for the left hand, which prints blue, then the right hand, which prints red.','Enjoys making marks; begins to know left and right hand.','AC',
 cover("Scribble! Use any colour you like.",'page'),dict(k='palm',**T("Print your hands!"),l=T("Left hand. Blue!"),r=T("Right hand. Red!")))
lv('My day',[19],'Talk about daily activities.',
 'A day clock shows six pictures: wake up, brush, eat, go to school, play and read. Rudo names each one, then asks questions such as "What do you do when you wake up?" The child taps the picture and says it aloud.','Talks about everyday activities in simple phrases.','AE',
 watch("Let us talk about our day.",pg("I wake up.",('sun',64,34,34,'rise'),('bed',38,66,40)),pg("I brush my teeth.",('boy',40,58,38),('toothbrush',62,54,22,'wave')),pg("I eat my food.",('girl',36,56,36),('pot of food',64,64,30,'beat')),pg("I play.",('playground slide',60,52,44),('boy',28,62,30,'hop'),bg='sky'),pg("I read my book.",('girl',38,56,36),('open book',62,64,28,'sway')),pg("I go to sleep.",('crescent moon',70,26,20,'sway'),('bed',46,64,46),bg='night')),
 pick(("What do you do when you wake up?",'toothbrush',['crescent moon','soccer ball']),("What do you do when you are hungry?",'pot of food',['bed','toothbrush']),("What do you do at night?",'bed',['playground slide','backpack'])))
# ───────── 3
world('Line River','ಗೆರೆಗಳ ನದಿ','3. Strokes: sleeping and standing lines','20-33','w3','A clear stream with stepping stones; lines lie down like water and stand up like reeds')
lv('Family time',[20],'Observe a picture and talk about people and actions.',
 'A cosy living room with Grandmother, Father, Mother and two children. Rudo asks the child to point to people. Each correct tap makes that person wave. Then the child scribbles all over the windows, exactly as the book asks.','Points to and names family members.','AC',
 scene('room',[('old woman',14,58,30),('man',36,56,33),('girl',54,65,24),('boy',68,65,24,'hop'),('raised hand',76,44,9,'wave'),('woman',88,58,31),('window',30,20,16),('window',68,20,16)],("Point to the father.",1),("Point to the grandmother.",0),("Point to the child who is lifting a hand.",3),("Point to the mother.",5)),
 cover("Scribble on the window!",'window'))
SL="M8 50 L92 50"; ST="M50 6 L50 94"
SR_="Left to right, left to right. My name is sleeping line."; SD="Top to bottom, top to bottom. My name is standing line."
lv('Sleeping lines',[21,22,23],'Trace sleeping lines from left to right.',
 'A green dot sits on the left and a red dot on the right. The child drags a finger across while the sleeping-line rhyme plays. Then five hungry animals wait on the left: each traced line carries the rabbit to its carrot, the monkey to its banana, the dog to its bone, the panda to its bamboo and the mouse to its cheese.','Traces sleeping lines from left to right.','C',
 trace(SR_,ln(SL,f=2),ln(SL),ln(SL)),trace("Help the animals find their food!",ln(SL,'rabbit face','carrot'),ln(SL,'monkey face','banana'),ln(SL,'dog face','bone'),ln(SL,'panda','herb'),ln(SL,'mouse face','cheese wedge')))
lv('Sleeping lines, all by myself',[24,25],'Draw sleeping lines between two dots.',
 'Only two dots are shown, with no dashes. The child draws from dot to dot. If they wait, a sparkle travels along the way as a hint. Each finished line falls asleep with a soft yawn sound.','Draws sleeping lines without a guide.','CE',
 trace("Now you draw it. Go from dot to dot.",*[ln(SL,f=1)]*4))
lv('Run and play',[26],'Join in a rhyme with actions.',
 'Children run, jump, read and share under big trees, one line at a time. The child copies each action and then finds the picture for each action word.','Joins in the rhyme; understands run, jump, read, share.','BD',
 watch("Sing with me!",pg("Children run and children play!",('person running',36,58,34,'run'),('boy',68,62,28,'hop'),bg='sky'),pg("Jump, jump, jump, every day!",('girl',50,56,40,'hop'),bg='sky'),pg("Read a book and eat a treat,",('open book',36,56,32,'sway'),('cookie',66,56,24,'beat'),bg='sky'),pg("Share with every friend you meet!",('boy',30,60,30),('handshake',50,56,20,'beat'),('girl',70,60,30),bg='sky')),
 pick(("Who is running?",'person running',['person standing','bed']),("What can you read?",'open book',['cookie','soccer ball'])))
lv('Standing lines',[27,28],'Trace standing lines from top to bottom.',
 'Green dot above, red dot below. The child pulls each line down to the standing-line rhyme. Then four coloured pencils hang above four cups; tracing the line drops each pencil into the cup of the same colour.','Traces standing lines from top to bottom.','C',
 trace(SD,ln(ST,f=2),ln(ST),ln(ST)),trace("Drop each pencil into its cup!",ln(ST,'pencil','bucket','#e23b3b'),ln(ST,'pencil','bucket','#2f8fe0'),ln(ST,'pencil','bucket','#f5b91f'),ln(ST,'pencil','bucket','#5fa845')))
lv('At the fair',[29],'Look carefully and find objects in a busy picture.',
 'A busy village fair fills the screen. Rudo asks for five things from the book: the balloons, the big wheel, the food stall, the clay pots and the cows. A correct tap circles the object. After two misses, the object gently glows.','Finds named objects in a detailed scene.','AD',
 scene('fair',[('ferris wheel',18,34,34,'sway'),('balloon',46,28,14,'sway'),('circus tent',74,34,34),('amphora',36,74,14),('amphora',44,78,12),('cow',64,74,20),('cow',78,80,18),('pot of food',90,66,14),('woman',24,72,22),('boy',54,70,18,'hop')],("Find the balloon.",1),("Find the big wheel.",0),("Find the food.",7),("Find the clay pots.",3),("Find the cow.",5)))
lv('Standing lines, all by myself',[30,31],'Draw standing lines between dots.',
 'The child draws from the top dot to the bottom dot without dashes. Then five coloured bulbs hang on strings: each completed string lights its bulb until the whole river glows.','Draws standing lines without a guide.','CE',
 trace("Go from the top dot to the bottom dot.",*[ln(ST,f=1)]*3),trace("Light up the bulbs!",*[ln(ST,'','light bulb')]*3))
lv('Rahim likes to read',[32],'Listen to a story; see that books are for enjoying.',
 'A six-page story in our own words. Rahim looks for someone to read to, but his sister is asleep and everyone is busy, so he reads to himself. Pages turn from left to right so the child notices how a book is read.','Recalls the story; knows a book is read from left to right.','BE',
 watch("Listen to the story of Rahim.",pg("Rahim loves his book. Who can he read to?",('boy',40,56,38),('open book',62,64,26,'sway')),pg("Sister is fast asleep.",('bed',50,62,48),('sleeping face',42,48,14,'breathe')),pg("Mother is busy. Grandmother is busy too.",('woman',36,56,34),('old woman',66,56,34)),pg("Father is busy. Grandfather is busy too.",('man',36,56,34),('old man',66,56,34)),pg("Then who can I read to?",('boy',50,56,40,'sway')),pg("I know! I can read to myself!",('boy',40,56,38,'hop'),('open book',62,62,28,'beat'),('star',76,26,14,'beat'))),
 pick(("What does Rahim love?",'open book',['soccer ball','television']),("Who was asleep?",'bed',['bus','school']),("Who read the book?",'boy',['old woman','cat face'])))
lv('Build a ladder',[33],'Join sleeping and standing lines.',
 'The two line families meet. The child traces two long sleeping rails and then the standing rungs. When the last rung is in, a bridge forms over the river and the friend walks across to the next world.','Combines sleeping and standing lines in one drawing.','CE',
 trace("Sleeping and standing lines together. Build the bridge!",dict(d=["M6 28 L94 28","M6 76 L94 76","M18 28 L18 76","M34 28 L34 76","M50 28 L50 76","M66 28 L66 76","M82 28 L82 76"],s='',e='',c='',f=0)))
# ───────── 4
world('Treehouse Letters','ಮರದ ಮನೆಯ ಅಕ್ಷರಗಳು','4. Strokes and alphabet: T, L, I, H, F, E','34-47','w4','The Zooli treehouse village, where every house opens with a letter')
lv('Tiger twins',[34],'Notice small differences.',
 'Two tiger pictures sit side by side. Three small things are different. The child taps each one; a circle draws itself around it. After ten quiet seconds a paw print hints at the area.','Finds three differences between two pictures.','D',
 spot("Find three things that are different!",'meadow',[('tiger face',50,52,50),('butterfly',20,24,18),('sun',80,20,20),('mushroom',16,80,18),('blossom',84,80,18)],{1:'honeybee',2:'cloud',4:'red apple'}))
lv('The four-line house',[35,36,37],'Know the four lines; place standing and sleeping lines on them.',
 'A short animation builds a house from four lines: top red, first blue, second blue, bottom red. Each line is named as it lights up. The child then writes standing and sleeping lines inside it, starting from the dot.','Points to the four lines and starts from the dot.','BC',
 dict(k='four',**T("Meet the four lines."),lines=[T("Top red line."),T("First blue line."),T("Second blue line."),T("Bottom red line.")]),
 trace("Standing line. Start from the dot.",dict(d=["M50 0 L50 100"],four=1),dict(d=["M50 0 L50 100"],four=1,f=1)),trace("Sleeping line. Start from the dot.",dict(d=["M15 0 L85 0"],four=1),dict(d=["M15 0 L85 0"],four=1,f=1)))
lv('What are they doing?',[38],'Observe a picture; name people and actions.',
 'A living-room scene with Father and son building blocks, Mother reading, the girl on the mat and a dog with a ball. Rudo asks who and what; a correct tap plays the answer, such as "Mother is reading."','Points to people and hears simple action sentences.','A',
 scene('room',[('man',60,56,33),('brick',50,82,13),('woman',15,57,32),('open book',24,70,14),('girl',38,64,24,'sway'),('dog face',86,74,16,'hop'),('soccer ball',94,84,8),('couch and lamp',80,44,24)],("Point to the father. He is playing with blocks.",0),("Point to the dog. It has a ball.",5),("Point to the girl. She is sitting on the mat.",4),("Point to the mother. She is reading a book.",2)))
lv('Letters T, L, I',[39,40,41],'Identify and write capital T, L and I.',
 'Each letter builds itself stroke by stroke in the order the book shows: standing line first, then sleeping line. The child traces with dashes, then writes it from the dot alone, on four lines. A door on the treehouse opens for each letter.','Writes T, L and I on four lines.','BCE',letters('T','L','I'))
lv('Letter twins',[42],'Match the same letters: L, T, I.',
 'Letters hang on two ropes. The child taps a letter and then its twin; a vine grows between them. A wrong pair wobbles and lets go, and can be tried again straight away.','Matches identical capital letters.','D',
 match("Find the twins!",'L','T','I'))
lv("It's raining",[43],'Join in a traditional rhyme with actions.',
 'Rain falls over a sleepy house while the traditional rhyme is spoken. The child makes rain with their fingers, snores and stretches.','Joins in the rhyme.','B',
 watch("Sing with me!",pg("It's raining, it's pouring,",('cloud with rain',50,40,50,'sway'),bg='night'),pg("The old man is snoring.",('old man',46,56,40,'breathe'),('zzz',68,28,18,'rise'),bg='night'),pg("He went to bed and bumped his head,",('bed',46,64,50),('old man',46,42,24,'shake'),('collision',62,28,16,'beat'),bg='night'),pg("And couldn't get up in the morning!",('sun',72,32,30,'rise'),('bed',42,66,46),bg='sky')),
 pick(("What is falling from the sky?",'cloud with rain',['sun','star']),("Who was snoring?",'old man',['girl','cat face'])))
lv('Letters H, F, E',[44,45,46],'Identify and write capital H, F and E.',
 'Same rhythm as before, so the child already knows what to do: watch, trace, then write alone. H uses two standing lines; F has two sleeping lines; E has three.','Writes H, F and E on four lines.','BCE',letters('H','F','E'))
lv('Find my letter',[47],'Identify the same letter among others.',
 'Rudo holds up a letter: T, E, F, then H. The child finds it in a row of four and taps to colour it in. This level also unlocks the gate to World 5.','Recognises T, E, F and H among look-alikes.','DE',
 pick(("Find the letter T.",'#T',['#L','#N','#F']),("Find the letter E.",'#E',['#F','#B','#K']),("Find the letter F.",'#F',['#C','#O','#Y']),("Find the letter H.",'#H',['#G','#U','#D'])))
# ───────── 5
world('Slide Hills','ಜಾರುಬಂಡೆ ಬೆಟ್ಟ','5. Strokes and alphabet: A, X, V, W, Y, M, N, K, Z','48-67','w5','Misty green hills with slopes to slide down, left and right')
lv('The bee and the elephant',[48],'Listen to a story and retell it with pictures.',
 'A lost little bee asks a kind elephant for help. In our own words, they try a nest, then a cave, and at last find the hive. The child helps by tapping the right home at the end.','Recalls the story; matches animals to homes.','BE',
 watch("Listen to the story.",pg("Little Bee is lost. She cannot find her home.",('honeybee',50,44,30,'fly'),bg='hill'),pg("Kind Mr. Elephant says, I will help you!",('elephant',56,58,50,'sway'),('honeybee',26,34,18,'fly'),bg='hill'),pg("Is it this nest? No! A bird lives here.",('nest with eggs',50,64,34),('bird',50,40,24,'hop'),('honeybee',22,30,16,'fly'),bg='hill'),pg("Is it this cave? No! A bat lives here.",('bat',50,40,34,'fly'),('honeybee',24,66,16,'fly'),bg='night'),pg("Is it this hive? Yes! This is my home!",('honey pot',52,56,38,'beat'),('honeybee',30,36,22,'fly'),bg='hill'),pg("Thank you, Mr. Elephant!",('elephant',56,58,48,'hop'),('honeybee',28,40,20,'fly'),('red heart',42,22,12,'beat'),bg='hill')),
 pick(("Who was lost?",'honeybee',['elephant','bird']),("Who helped the bee?",'elephant',['bat','cow']),("Where is the bee's home?",'honey pot',['nest with eggs','house'])))
RS="M74 8 L26 92"; LS="M26 8 L74 92"
lv('Slanting lines',[49,50,51,52],'Trace and draw right and left slanting lines.',
 'Two slides stand on a hill. The child drags from the green dot at the top to the red dot at the bottom and the friend slides down. First the right slant, then the left, with dashes and then with dots only.','Draws right and left slanting lines.','C',
 trace("Right slanting line. Slide down!",ln(RS,f=2),ln(RS),ln(RS,f=1)),trace("Left slanting line. Slide down!",ln(LS,f=2),ln(LS),ln(LS,f=1)))
lv('My free time',[53],'Talk about what you like to do.',
 'Four pictures: travelling, dancing, playing, reading. The child hears each word, taps the one they like best and colours that picture. Every answer is right.','Names four free-time activities and a favourite.','AC',
 watch("What do you like to do?",pg("Travelling.",('automobile',50,58,46,'walk'),bg='sky'),pg("Dancing.",('woman dancing',50,54,44,'sway')),pg("Playing.",('soccer ball',50,54,32,'hop'),bg='sky'),pg("Reading.",('open book',50,56,40,'sway'))),
 dict(k='fav',**T("Tap the one you like best!"),o=['automobile','woman dancing','soccer ball','open book']),cover("Colour your picture!",'@fav'))
lv('Slants on four lines',[54,55],'Write slanting lines on four lines from the dot.',
 'The slides move into the four-line house. The child writes each slant from the top red line to the second blue line.','Writes slanting lines on four lines.','CE',
 trace("Right slanting line. Start from the dot.",dict(d=["M66 0 L34 100"],four=1),dict(d=["M66 0 L34 100"],four=1,f=1)),trace("Left slanting line. Start from the dot.",dict(d=["M34 0 L66 100"],four=1),dict(d=["M34 0 L66 100"],four=1,f=1)))
lv('Letters A, X',[56,57],'Identify and write capital A and X.','The slants become letters. A is right slant, left slant, sleeping line. X is two slants that cross. Watch, trace, write alone.','Writes A and X on four lines.','BCE',letters('A','X'))
lv('Letters V, W',[58,59],'Identify and write capital V and W.','V is one valley. W is two valleys side by side, which the child hears and sees before writing.','Writes V and W on four lines.','BCE',letters('V','W'))
lv('Colour the letters',[60],'Identify A, W, V, X in a mixed grid.',
 'A letter grid with four crayons: A is red, W yellow, V blue, X green. The child taps those letters and each fills with its own colour. Other letters simply wobble.','Picks out A, W, V and X from other letters.','DE',
 grid("Find A, W, V and X. Tap to colour them!","AXTLWIVHAEWIALV",A='#e23b3b',W='#f5b91f',V='#2f8fe0',X='#3fae58'))
lv('Magic words',[61],'Say please, thank you and sorry.',
 'Three small moments: asking for a cookie, receiving a gift, and bumping a friend. The magic word sparkles as it is said. Then the child chooses the right word for each moment by listening.','Uses please, thank you and sorry at the right time.','AB',
 watch("These are magic words.",pg("May I have a cookie, please?",('girl',34,56,36),('cookie',66,56,26,'beat')),pg("Thank you for the gift!",('boy',34,56,36,'hop'),('wrapped gift',66,58,30,'beat')),pg("Oh! I am sorry.",('girl',32,56,34),('bouquet',52,60,20,'sway'),('boy',72,56,34))),
 pick(("When do we say thank you?",'wrapped gift',['bed','cloud with rain']),("You want a cookie. Say please! Tap the cookie.",'cookie',['running shoe','pencil'])))
lv('Letters Y, M, N',[62,63,64],'Identify and write capital Y, M and N.','Y, M and N mix standing and slanting lines. The stroke strip at the top lights up one box at a time, exactly like the box in the book.','Writes Y, M and N on four lines.','BCE',letters('Y','M','N'))
lv('Letters K, Z',[65,66],'Identify and write capital K and Z.','K is a standing line with an open beak. Z is sleeping, slanting, sleeping.','Writes K and Z on four lines.','BCE',letters('K','Z'))
lv('Stripy letters',[67],'Fill big letters with strokes.',
 'Big hollow letters M, Z, Y, N, K and V wait to be dressed. The child draws stripes and the lines stay inside the letter. Full letters dance.','Controls strokes inside a letter shape.','CD',
 *[cover(f"Draw stripes on the letter {c}!",'#'+c,'stripe') for c in 'MZYNKV'])
# ───────── 6
world('Curly Clouds','ಸುರುಳಿ ಮೋಡಗಳು','6. Strokes and alphabet: C, O, Q, G, D, P, B, R, S, U, J','68-89','w6','Soft sunset clouds that curl into letters')
lv('Chhuk-chhuk train',[68],'Listen to a story; enjoy sound words.',
 'In our own words, Mary draws an engine on her slate, runs out of space and keeps drawing carriages across the floor. A carriage is added with every page turn and the train chugs off the screen.','Recalls the story; joins in "chhuk-chhuk".','BE',
 watch("Listen to Mary's story.",pg("Mary takes her chalk. She draws an engine.",('girl',26,58,32),('locomotive',64,60,34,'beat')),pg("Oh! The slate is full. Where will the next one go?",('girl',50,56,40,'sway')),pg("She draws on the floor. One more, and one more!",('locomotive',22,64,24),('railway car',46,65,24),('railway car',70,65,24,'beat')),pg("Now her train is very, very long!",('locomotive',14,64,20),('railway car',34,65,20),('railway car',54,65,20),('railway car',74,65,20),('girl',88,50,20,'hop')),pg("Chhuk, chhuk, chhak! Off it goes!",('locomotive',34,62,28,'leave'),('railway car',60,63,28,'leave'),('girl',16,56,24,'hop'))),
 pick(("What did Mary draw?",'locomotive',['bus','elephant']),("Who drew the train?",'girl',['old man','baby'])))
lv('Curvy lines',[69,70,71,72],'Trace and write four curved strokes.',
 'Clouds float by as four curves: open to the right, open to the left, a cup and a hill. The child rides a finger along each one, first with dots, then alone.','Writes four curved strokes.','C',
 trace("Curves are fun! Trace the curve.",*[dict(d=[d],four=1,f=f) for d in ("M76 14 C62 -6 24 -4 24 50 C24 104 62 106 76 86","M24 14 C38 -6 76 -4 76 50 C76 104 38 106 24 86","M26 0 L26 62 C26 112 74 112 74 62 L74 0","M26 100 L26 38 C26 -12 74 -12 74 38 L74 100") for f in (0,1)]))
DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
lv('Days of the week',[73],'Say the days of the week in order.',
 'Seven clouds light up one by one as the days are chanted. Then the clouds shuffle and the child hears one day at a time and builds the week in order.','Joins in saying the seven days in order.','BD',
 dict(k='chant',**T("Sing the days with me!"),w=[T(d,'nar') for d in DAYS]))
lv('Name the pictures',[74],'Identify and name: fan, bat, car, ant, tap, pan.',
 'Six picture cards flip open and say their names. The child repeats each word, then hears a word and taps the picture.','Names six pictures.','AE',
 watch("Look and say.",*[pg(w+'.',(p,50,52,42,'beat')) for w,p in (('Fan','own:fan'),('Bat','cricket game'),('Car','automobile'),('Ant','ant'),('Tap','own:tap'),('Pan','cooking'))]),
 pick(("Where is the fan?",'own:fan',['ant','cooking']),("Where is the bat?",'cricket game',['automobile','own:tap']),("Where is the car?",'automobile',['own:fan','ant']),("Where is the ant?",'ant',['cricket game','cooking']),("Where is the tap?",'own:tap',['automobile','own:fan']),("Where is the pan?",'cooking',['own:tap','cricket game'])))
lv('Letters C, O',[75,76],'Identify and write capital C and O.','One curve makes C. Keep going and it closes into O. Both start at the dot.','Writes C and O on four lines.','BCE',letters('C','O'))
lv('Letters Q, G',[77,78],'Identify and write capital Q and G.','O grows a little tail to become Q. C gets a shelf to become G.','Writes Q and G on four lines.','BCE',letters('Q','G'))
lv('Carrot letters',[79],'Match E, H, A, N, Y, Z.',
 'Six carrot-coloured letters sit in two rows. The child joins each letter to its twin and a rabbit collects the pair.','Matches six learned letters.','DE',match("Match the same letters!",'E','H','A','N','Y','Z'))
lv('Our holidays',[80],'Listen to a story that uses the days of the week.',
 'Seven pages, one for each day: Ravi and Sita clean, visit their uncle, go to the market, swim, see the zoo, enjoy the fair and have a picnic. The day cloud from the earlier level appears on every page.','Links days to events in a story.','BE',
 watch("A holiday story.",pg("On Sunday, Ravi and Sita clean the house.",('broom',66,56,30,'sway'),('girl',30,58,30),('boy',46,60,28)),pg("On Monday, they visit their uncle.",('house',62,50,42),('man',30,58,30,'sway'),bg='sky'),pg("On Tuesday, they go to the market.",('convenience store',60,48,42),('banana',26,70,18),('carrot',38,74,16),bg='sky'),pg("On Wednesday, they swim.",('person swimming',50,56,46,'walk'),bg='sky'),pg("On Thursday, they see the zoo.",('elephant',60,56,42,'sway'),('zebra',28,62,30),bg='hill'),pg("On Friday, they go to the fair.",('ferris wheel',54,48,50,'sway'),bg='sky'),pg("On Saturday, they have a picnic. What a happy holiday!",('basket',50,62,30),('girl',26,58,30,'hop'),('boy',74,58,30,'hop'),bg='hill')),
 pick(("What did they see on Thursday?",'elephant',['bus','bed']),("Where did they go on Friday?",'ferris wheel',['school','person swimming']),("What did they do on Wednesday?",'person swimming',['broom','ferris wheel'])))
lv('Letters D, P',[81,82],'Identify and write capital D and P.','Both start with a standing line. D gets a big tummy; P gets a small one at the top.','Writes D and P on four lines.','BCE',letters('D','P'))
lv('Letters B, R',[83,84],'Identify and write capital B and R.','B gets two tummies. R is P with a leg.','Writes B and R on four lines.','BCE',letters('B','R'))
lv('Hunt the Q',[85],'Find the letter Q among many letters.',
 'Bubbles of letters drift in a big cloud. The child pops every Q; the other letters bounce.','Recognises Q quickly among many letters.','D',
 grid("Find every letter Q!","SQAXDETRWQFQOPYQ",Q='#e6528f'))
lv('Bicycle twins',[86],'Find three differences.',
 'Two pictures of a bicycle ride look the same, but three things have changed. The child taps each one.','Finds three differences between two pictures.','D',
 spot("Find three things that are different!",'meadow',[('bicycle',48,62,44),('balloon',78,30,20),('boy',46,34,24),('sun',16,18,18),('blossom',84,82,16)],{1:'kite',3:'cloud',4:'mushroom'}))
lv('Letters S, U, J',[87,88,89],'Identify and write capital S, U and J.','S is two curves. U is a cup. J is a hook with a hat. With J, every capital letter is learned.','Writes S, U and J on four lines.','BCE',letters('S','U','J'))
# ───────── 7
world('Alphabet Island','ಅಕ್ಷರ ದ್ವೀಪ','7. Revision activities','90-97','w7','The magical tree on its island at sunset, where the journey is celebrated')
MON=['January','February','March','April','May','June','July','August','September','October','November','December']
lv('Months of the year',[90],'Say the months of the year.',
 'Twelve lanterns light up around the tree as each month is chanted, then the child helps to light them in order.','Joins in saying the twelve months.','BD',dict(k='chant',**T("Sing the months with me!"),w=[T(d,'nar') for d in MON]))
A2='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
lv('Trace A to Z',[91,92],'Trace all 26 capital letters in sequence.',
 'The letters come in alphabet order for the first time. The child traces each one quickly; a petal opens for every letter. It can be left and continued later. A card suggests practising on paper at home.','Traces A to Z in order.','C',dict(k='trace',**T("Trace A to Z, in order!"),seq=A2,f=0))
lv('Latha can dance',[93],'Listen to a story about joining in.',
 'In our own words: Latha mixes up her steps and everyone giggles, until her teacher asks the class to follow Latha. Dance beats play and the child is invited to dance too.','Recalls the story; joins in moving to a beat.','BE',
 watch("Listen to Latha's story.",pg("Komala Ma'am teaches dance. Thaka dhimi thai!",('woman teacher',50,54,42,'sway')),pg("Lift your left hand! Latha lifts the right.",('girl',50,56,40),('raised hand',70,40,16,'wave')),pg("Everybody jump! Latha sits down.",('boy',28,50,28,'hop'),('girl',54,66,28),('boy',78,50,28,'hop')),pg("Everyone giggles. But Ma'am knows what to do.",('face with tears of joy',30,46,24,'beat'),('woman teacher',62,54,38)),pg("Follow Latha! Up or down, just join in!",('girl',50,54,38,'hop'),('boy',24,60,26,'hop'),('boy',76,60,26,'hop')),pg("Latha can dance. And so can you!",('woman dancing',50,54,46,'sway'),('star',22,26,14,'beat'),('star',80,26,14,'beat'))),
 pick(("Who can dance?",'girl',['bed','bicycle']),("Who said, follow Latha?",'woman teacher',['baby','old man'])))
lv('Missing letters',[94],'Complete the alphabet sequence.',
 'Letter beads hang on five strings with gaps, the same gaps as in the book. Three letters float below; the child taps the one that fits and it drops into place. The alphabet is spoken along each finished string.','Fills missing letters from A to Z.','DE',fill("Which letter is missing?","A__D","__G__J","_L_N_","P__S__","V_X_Z"))
lv('ABC song',[95],'Sing the alphabet.',
 'All 26 letters light up in a wave across the island as they are sung. Tapping any letter says its name.','Sings the alphabet.','B',dict(k='chant',**T("Sing A B C with me!"),w=[T(f"{c}.",'nar') for c in A2],free=1))
lv('All about me',[96],'Recognise the first letter of own name.',
 'The name typed on day one comes back in big capitals. The child taps the first letter, which flies up and becomes a badge for their friend.','Finds the first letter of their own name.','AE',me('first',"This is your name. Tap the first letter!"))
lv('I can write A to Z',[97],'Write all capital letters in sequence independently.',
 'The final celebration level. Only the starting dot is shown for each letter. A gentle hint appears if the child waits. At the end every teacher appears under the tree and the child receives a Zooli certificate with their name.','Writes A to Z in order without a guide.','CE',dict(k='trace',**T("Now write A to Z, all by yourself!"),seq=A2,f=1),dict(k='cert',**T("You did it! You know all your letters. We are so proud of you!",'oli')))
n=0
for w in W:
    for l in w['levels']: n+=1; l['n']=n
# shared letters voice
G1=T('I am a girl!','nar'); B1=T('I am a boy!','nar')
LV={c:T(f"{c}!") for c in A2}
# Oli lines
import content as C0
OL={k:x for k,x in C0.L.items() if x['v']=='oli'}
OL['soon']=dict(v='oli',en="That class will open soon. Let us go to L K G!",kn="ಆ ತರಗತಿ ಬೇಗ ತೆರೆಯುತ್ತದೆ. ಈಗ ಎಲ್ ಕೆಜಿಗೆ ಹೋಗೋಣ!")
OL['tsoon']=dict(v='oli',en="This class will open soon. English is ready for you!",kn="ಈ ತರಗತಿ ಬೇಗ ತೆರೆಯುತ್ತದೆ. ಇಂಗ್ಲಿಷ್ ತರಗತಿ ಸಿದ್ಧವಾಗಿದೆ!")
OL['path']=dict(v='oli',en="Follow the path. Tap the glowing level!",kn="ಹಾದಿಯಲ್ಲಿ ಹೋಗೋಣ. ಹೊಳೆಯುವ ಹಂತವನ್ನು ಮುಟ್ಟು!")
OL['locked']=dict(v='oli',en="Finish the glowing level first!",kn="ಮೊದಲು ಹೊಳೆಯುವ ಹಂತವನ್ನು ಮುಗಿಸು!")
OL['gift']=dict(v='oli',en="You finished this world! A new world is open!",kn="ನೀನು ಈ ಲೋಕವನ್ನು ಮುಗಿಸಿದೆ! ಹೊಸ ಲೋಕ ತೆರೆದಿದೆ!")
OL['english_hi']=dict(C0.L['english_hi'])
HK=dict(watch="ನೋಡು, ಕೇಳು, ಜೊತೆಗೆ ಹೇಳು.",pick="ಸರಿಯಾದ ಚಿತ್ರವನ್ನು ಮುಟ್ಟು.",scene="ಚಿತ್ರದಲ್ಲಿ ಹುಡುಕು.",trace="ಚುಕ್ಕೆಯಿಂದ ಶುರು ಮಾಡಿ, ಬೆರಳಿನಿಂದ ತಿದ್ದು.",cover="ಬೆರಳಿನಿಂದ ಬಣ್ಣ ತುಂಬು.",match="ಒಂದೇ ತರಹದ ಅಕ್ಷರಗಳನ್ನು ಜೋಡಿಸು.",grid="ಹೇಳಿದ ಅಕ್ಷರವನ್ನು ಹುಡುಕು.",spot="ಮೂರು ವ್ಯತ್ಯಾಸಗಳನ್ನು ಹುಡುಕು.",fill="ಬಿಟ್ಟ ಅಕ್ಷರವನ್ನು ತುಂಬು.",move="ನೋಡು, ನೀನೂ ಹಾಗೆ ಮಾಡು.",chant="ಜೊತೆಗೆ ಹೇಳು, ಕ್ರಮವಾಗಿ ಮುಟ್ಟು.",palm="ನಿನ್ನ ಕೈ ಅಚ್ಚು ಹಾಕು.")
for k,t in HK.items(): OL['h_'+k]=dict(v='panchi',kn=t)
if __name__=='__main__':
    lines={**OL,**VO}
    json.dump(dict(lines=lines),open('app/content.json','w'),ensure_ascii=False)
    subs=[dict(id=s['id'],en=s['en'],kn=s['kn'],teacher=s['teacher']) for s in C0.S]
    txt={k:{l:x[l] for l in('en','kn') if l in x} for k,x in OL.items()}
    json.dump(dict(worlds=W,letters=LV,girl=G1,boy=B1,subjects=subs,txt=txt),open('app/zooli.json','w'),ensure_ascii=False)
    pics=set(re.findall(r'"p": "([^"]+)"',json.dumps(W)))
    def walk(o):
        if isinstance(o,dict):
            for k,x in o.items():
                if k in('a_','s','e','shape') and isinstance(x,str): pics.add(x)
                elif k=='o' and isinstance(x,list): pics.update(x)
                elif k=='ch': pics.update(x.values())
                else: walk(x)
        elif isinstance(o,list): [walk(x) for x in o]
    walk(W); pics={p for p in pics if p and p[0] not in '#@' and not p.startswith('own:') and p!='page'}|{'star','wrapped gift','birthday cake','lollipop'}
    json.dump(sorted(pics),open('pics.json','w'))
    pgs=sorted(p for w in W for l in w['levels'] for p in l['pages']); print(n,'levels; pages 7-97 covered once:',pgs==list(range(7,98)),len(lines),'lines',len(pics),'pics', [(w['name'],len(w['levels'])) for w in W])
