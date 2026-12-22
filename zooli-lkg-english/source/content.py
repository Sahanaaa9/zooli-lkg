import json
L={}  # id -> {en:..,kn:..}, voice
def l(i,v,en=None,kn=None):
    L[i]=dict(v=v,**({'en':en} if en else {}),**({'kn':kn} if kn else {}))
l('door','oli',"Look! The magical tree. Tap the door to open it!","ನೋಡು, ಮಾಯಾ ಮರ! ಬಾಗಿಲನ್ನು ಮುಟ್ಟು.")
l('w1','oli',"Hello, my little friend! I am Oli, the principal of Zooli.","ನಮಸ್ಕಾರ ಪುಟಾಣಿ! ನಾನು ಓಲಿ. ಝೂಲಿ ಶಾಲೆಯ ಪ್ರಾಂಶುಪಾಲ.")
l('w2','oli',"Welcome to our magical world. We are so happy you are here!","ನಮ್ಮ ಮಾಯಾ ಲೋಕಕ್ಕೆ ಸ್ವಾಗತ! ನೀನು ಬಂದಿದ್ದು ನಮಗೆ ತುಂಬಾ ಖುಷಿ.")
l('name','oli',"What is your name? Ask a grown up to help you.","ನಿನ್ನ ಹೆಸರೇನು? ಬರೆಯಲು ದೊಡ್ಡವರ ಸಹಾಯ ಕೇಳು.")
l('nice','oli',"What a lovely name!","ಎಷ್ಟು ಚಂದದ ಹೆಸರು!")
l('age','oli',"How old are you?","ನಿನಗೆ ಎಷ್ಟು ವರ್ಷ?")
l('class','oli',"Which class are you in?","ನೀನು ಯಾವ ತರಗತಿ?")
l('soon','oli',"That class will open soon. Let us visit Pre K G!","ಆ ತರಗತಿ ಬೇಗ ತೆರೆಯುತ್ತದೆ. ಈಗ ಪ್ರೀ ಕೆಜಿ ನೋಡೋಣ!")
l('buddy','oli',"Choose a friend to walk with you.","ನಿನ್ನ ಜೊತೆ ಬರಲು ಒಬ್ಬ ಗೆಳೆಯನನ್ನು ಆರಿಸು.")
l('teachers','oli',"These are your teachers. Who shall we visit?","ಇವರು ನಿನ್ನ ಶಿಕ್ಷಕರು. ಯಾರ ಹತ್ತಿರ ಹೋಗೋಣ?")
l('path','oli',"Follow the path. Tap the glowing stone!","ಹಾದಿಯಲ್ಲಿ ಹೋಗೋಣ. ಹೊಳೆಯುವ ಕಲ್ಲನ್ನು ಮುಟ್ಟು!")
l('yay1','oli',"Wonderful!","ಶಭಾಷ್!")
l('yay2','oli',"Well done!","ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!")
l('yay3','oli',"You did it!","ನೀನು ಗೆದ್ದೆ!")
l('try','oli',"Almost! Try again.","ಪರವಾಗಿಲ್ಲ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸು.")
l('gift','oli',"You finished the whole path! This gift is for you.","ನೀನು ಇಡೀ ಹಾದಿ ಮುಗಿಸಿದೆ! ಈ ಉಡುಗೊರೆ ನಿನಗೆ.")
S=[]
def subj(id,en,kn,ten,tkn,voice,intro,trace,glyph,pop,popgood,popbad,items,only=None):
    l(id+'_hi',voice,*intro); 
    f=lambda p:(p[0] if only!='kn' else None, p[1] if only!='en' else None)
    l(id+'_trace',voice,*f(trace)); l(id+'_pop',voice,*f(pop))
    its=[]
    for n,(big,pic,say,ask) in enumerate(items):
        l(f'{id}_s{n}',voice,*f(say)); l(f'{id}_f{n}',voice,*f(ask)); its.append(dict(big=big,pic=pic))
    S.append(dict(id=id,en=en,kn=kn,teacher=dict(en=ten,kn=tkn),only=only,glyph=glyph,popGood=popgood,popBad=popbad,items=its))
N=None
subj('kannada','Kannada','ಕನ್ನಡ','Professor Panchi','ಪಂಚಿ ಟೀಚರ್','panchi',
 ("Hello! I am Professor Panchi. Let us learn Kannada!","ನಮಸ್ಕಾರ! ನಾನು ಪಂಚಿ. ಬನ್ನಿ, ಕನ್ನಡ ಕಲಿಯೋಣ!"),
 (N,"ಅ ಅಕ್ಷರವನ್ನು ಬೆರಳಿನಿಂದ ತಿದ್ದು."),'ಅ',(N,"ಅ ಇರುವ ಬಲೂನುಗಳನ್ನು ಒಡೆ!"),'ಅ',['ಆ','ಇ','ಈ'],
 [('ಅ',['chipmunk'],(N,"ಅ. ಅಳಿಲು."),(N,"ಅಳಿಲು ಎಲ್ಲಿದೆ?")),
  ('ಆ',['elephant'],(N,"ಆ. ಆನೆ."),(N,"ಆನೆ ಎಲ್ಲಿದೆ?")),
  ('ಇ',['ant'],(N,"ಇ. ಇರುವೆ."),(N,"ಇರುವೆ ಎಲ್ಲಿದೆ?")),
  ('ಈ',['onion'],(N,"ಈ. ಈರುಳ್ಳಿ."),(N,"ಈರುಳ್ಳಿ ಎಲ್ಲಿದೆ?"))],only='kn')
subj('english','English','ಇಂಗ್ಲಿಷ್','Professor Rudo','ರುಡೊ ಟೀಚರ್','rudo',
 ("Hello! I am Professor Rudo. Let us learn English!","ನಮಸ್ಕಾರ! ನಾನು ರುಡೊ. ಬನ್ನಿ, ಇಂಗ್ಲಿಷ್ ಕಲಿಯೋಣ!"),
 ("Trace the letter A with your finger.",N),'A',("Pop the balloons with the letter A!",N),'A',['B','C','D'],
 [('A',['red apple'],("A. A is for apple.",N),("Where is the apple?",N)),
  ('B',['soccer ball'],("B. B is for ball.",N),("Where is the ball?",N)),
  ('C',['cat'],("C. C is for cat.",N),("Where is the cat?",N)),
  ('D',['dog'],("D. D is for dog.",N),("Where is the dog?",N))],only='en')
subj('numbers','Numbers','ಸಂಖ್ಯೆಗಳು','Professor Fox','ನರಿ ಟೀಚರ್','fox',
 ("Hello! I am Professor Fox. Let us count together!","ನಮಸ್ಕಾರ! ನಾನು ನರಿ ಟೀಚರ್. ಬನ್ನಿ, ಎಣಿಸೋಣ!"),
 ("Trace the number two with your finger.","ಎರಡು ಸಂಖ್ಯೆಯನ್ನು ಬೆರಳಿನಿಂದ ತಿದ್ದು."),'2',
 ("Pop the balloons with the number two!","ಎರಡು ಇರುವ ಬಲೂನುಗಳನ್ನು ಒಡೆ!"),'2',['1','3','4'],
 [('1',['sun'],("One. One sun.","ಒಂದು. ಒಂದು ಸೂರ್ಯ."),("Where is one sun?","ಒಂದು ಸೂರ್ಯ ಎಲ್ಲಿದೆ?")),
  ('2',['mango']*2,("Two. Two mangoes.","ಎರಡು. ಎರಡು ಮಾವಿನ ಹಣ್ಣು."),("Where are two mangoes?","ಎರಡು ಮಾವಿನ ಹಣ್ಣು ಎಲ್ಲಿದೆ?")),
  ('3',['fish']*3,("Three. Three fish.","ಮೂರು. ಮೂರು ಮೀನು."),("Where are three fish?","ಮೂರು ಮೀನು ಎಲ್ಲಿದೆ?")),
  ('4',['butterfly']*4,("Four. Four butterflies.","ನಾಲ್ಕು. ನಾಲ್ಕು ಚಿಟ್ಟೆ."),("Where are four butterflies?","ನಾಲ್ಕು ಚಿಟ್ಟೆ ಎಲ್ಲಿದೆ?"))])
subj('gk','Colours and shapes','ಬಣ್ಣ ಮತ್ತು ಆಕಾರ','Professor Tallow','ಟ್ಯಾಲೋ ಟೀಚರ್','tallow',
 ("Hello! I am Professor Tallow. Let us find colours and shapes!","ನಮಸ್ಕಾರ! ನಾನು ಟ್ಯಾಲೋ. ಬನ್ನಿ, ಬಣ್ಣ ಮತ್ತು ಆಕಾರ ಕಲಿಯೋಣ!"),
 ("Trace the round circle with your finger.","ದುಂಡಗಿನ ವೃತ್ತವನ್ನು ಬೆರಳಿನಿಂದ ತಿದ್ದು."),'circle',
 ("Pop all the red balloons!","ಕೆಂಪು ಬಲೂನುಗಳನ್ನು ಒಡೆ!"),'#e23b3b',['#2f8fe0','#f5b91f','#3fae58'],
 [('#e23b3b',['red apple'],("Red. The apple is red.","ಕೆಂಪು. ಸೇಬು ಕೆಂಪು."),("Where is the red apple?","ಕೆಂಪು ಸೇಬು ಎಲ್ಲಿದೆ?")),
  ('#f5b91f',['banana'],("Yellow. The banana is yellow.","ಹಳದಿ. ಬಾಳೆಹಣ್ಣು ಹಳದಿ."),("Where is the yellow banana?","ಹಳದಿ ಬಾಳೆಹಣ್ಣು ಎಲ್ಲಿದೆ?")),
  ('#3fae58',['leaf fluttering in wind'],("Green. The leaf is green.","ಹಸಿರು. ಎಲೆ ಹಸಿರು."),("Where is the green leaf?","ಹಸಿರು ಎಲೆ ಎಲ್ಲಿದೆ?")),
  ('#2f8fe0',['whale'],("Blue. The whale is blue.","ನೀಲಿ. ತಿಮಿಂಗಿಲ ನೀಲಿ."),("Where is the blue whale?","ನೀಲಿ ತಿಮಿಂಗಿಲ ಎಲ್ಲಿದೆ?"))])
subj('world','My world','ನನ್ನ ಲೋಕ','Professor Elephant','ಆನೆ ಟೀಚರ್','ele',
 ("Hello! I am Professor Elephant. Let us see the world around us!","ನಮಸ್ಕಾರ! ನಾನು ಆನೆ ಟೀಚರ್. ಬನ್ನಿ, ನಮ್ಮ ಸುತ್ತಲಿನ ಲೋಕ ನೋಡೋಣ!"),
 ("Trace the square with your finger.","ಚೌಕವನ್ನು ಬೆರಳಿನಿಂದ ತಿದ್ದು."),'square',
 ("Pop the balloons with a house!","ಮನೆ ಇರುವ ಬಲೂನುಗಳನ್ನು ಒಡೆ!"),'pic:house',['pic:bus','pic:deciduous tree','pic:school'],
 [('',['house'],("This is a house. We live in a house.","ಇದು ಮನೆ. ನಾವು ಮನೆಯಲ್ಲಿ ಇರುತ್ತೇವೆ."),("Where is the house?","ಮನೆ ಎಲ್ಲಿದೆ?")),
  ('',['school'],("This is a school. We learn at school.","ಇದು ಶಾಲೆ. ನಾವು ಶಾಲೆಯಲ್ಲಿ ಕಲಿಯುತ್ತೇವೆ."),("Where is the school?","ಶಾಲೆ ಎಲ್ಲಿದೆ?")),
  ('',['deciduous tree'],("This is a tree. Birds live in the tree.","ಇದು ಮರ. ಮರದಲ್ಲಿ ಹಕ್ಕಿಗಳು ಇರುತ್ತವೆ."),("Where is the tree?","ಮರ ಎಲ್ಲಿದೆ?")),
  ('',['bus'],("This is a bus. The bus takes us to school.","ಇದು ಬಸ್ಸು. ನಾವು ಬಸ್ಸಿನಲ್ಲಿ ಶಾಲೆಗೆ ಹೋಗುತ್ತೇವೆ."),("Where is the bus?","ಬಸ್ಸು ಎಲ್ಲಿದೆ?"))])
subj('habits','Good habits','ಒಳ್ಳೆಯ ಅಭ್ಯಾಸ','Grandmaster Leo','ಲಿಯೋ ಗುರು','leo',
 ("Hello! I am Grandmaster Leo. Let us learn good habits!","ನಮಸ್ಕಾರ! ನಾನು ಲಿಯೋ ಗುರು. ಬನ್ನಿ, ಒಳ್ಳೆಯ ಅಭ್ಯಾಸ ಕಲಿಯೋಣ!"),
 ("Trace the heart with your finger.","ಹೃದಯದ ಆಕಾರವನ್ನು ಬೆರಳಿನಿಂದ ತಿದ್ದು."),'heart',
 ("Pop the balloons with soap!","ಸೋಪು ಇರುವ ಬಲೂನುಗಳನ್ನು ಒಡೆ!"),'pic:soap',['pic:toothbrush','pic:bed','pic:wastebasket'],
 [('',['toothbrush'],("Every morning, we brush our teeth.","ಬೆಳಿಗ್ಗೆ ಎದ್ದು ಹಲ್ಲು ಉಜ್ಜುತ್ತೇವೆ."),("Where is the toothbrush?","ಹಲ್ಲು ಉಜ್ಜುವ ಬ್ರಷ್ ಎಲ್ಲಿದೆ?")),
  ('',['soap'],("Before we eat, we wash our hands.","ಊಟದ ಮೊದಲು ಕೈ ತೊಳೆಯುತ್ತೇವೆ."),("Where is the soap?","ಸೋಪು ಎಲ್ಲಿದೆ?")),
  ('',['wastebasket'],("We put the waste in the bin.","ಕಸವನ್ನು ಕಸದ ಬುಟ್ಟಿಗೆ ಹಾಕುತ್ತೇವೆ."),("Where is the bin?","ಕಸದ ಬುಟ್ಟಿ ಎಲ್ಲಿದೆ?")),
  ('',['bed'],("At night, we go to bed early.","ರಾತ್ರಿ ಬೇಗ ಮಲಗುತ್ತೇವೆ."),("Where is the bed?","ಹಾಸಿಗೆ ಎಲ್ಲಿದೆ?"))])
if __name__=='__main__':
    json.dump(dict(lines=L,subjects=S),open('app/content.json','w'),ensure_ascii=False,indent=1)
    print(len(L),sum(('en' in x)+('kn' in x) for x in L.values()))
