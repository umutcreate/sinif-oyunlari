// Original A2 support questions using the MEB Year 9 theme contexts.
window.dropPacks = [
 {title:'School Life',icon:'🌍',description:'Ülkeler, diller ve okul yaşamı',rows:[
 ['Emma is from France. What is her nationality?','French','France','English','Turkish'],
 ['Ken lives in Japan. Which language does he speak?','Japanese','Turkish','Spanish','French'],
 ['A student asks where you study. Which answer is appropriate?','I study at a high school.','I am fifteen years old.','My name is Ali.','I am from Türkiye.'],
 ['You meet a new classmate for the first time. What do you say?','Nice to meet you.','Get well soon.','Happy birthday!','Enjoy your meal.'],
 ['Maya asks your age. How do you answer?','I am fifteen.','I am Turkish.','I am at school.','I am Maya.'],
 ['Your friend asks about the capital of Türkiye. What do you say?','Ankara','İstanbul','İzmir','Antalya'],
 ['There are many books here. Students come to read quietly. Where are they?','In the library','In the gym','In the canteen','In the playground'],
 ['A visitor asks about your country. Which answer gives this information?','I am from Türkiye.','I am fine, thanks.','I am in Class 9B.','I am fifteen.'],
 ['A new student says, “Hello! My name is Sara.” What is a suitable reply?','Hi, Sara! I am Ece.','Good night, Sara.','You are welcome.','Get well soon.'],
 ['Two students are buying lunch at school. Where are they most likely to be?','In the canteen','In the library','In the science lab','In the music room'],
 ['Tom asks, “Are you a new student?” Choose the correct answer.','Yes, I am.','Yes, I do.','Yes, I can.','Yes, I have.'],
 ['Students want to play basketball indoors. Which school place should they use?','The gym','The library','The canteen','The computer room']
 ]},
 {title:'Classroom Life',icon:'📚',description:'Rutinler, arkadaşlık ve çalışma alışkanlıkları',rows:[
 ['Every morning, Elif eats before going to school. What does she have?','Breakfast','Homework','A lesson','An exam'],
 ['Mert writes the important points while the teacher speaks. What is he doing?','Taking notes','Having lunch','Playing football','Going home'],
 ['Zeynep studies English every day. Choose the correct sentence.','She studies every day.','She study every day.','She studying every day.','She are study every day.'],
 ['You do not understand a word. What can you ask your teacher?','What does this word mean?','Where is your house?','How old are you?','What is your favourite food?'],
 ['Ali is kind. His friend cannot do the homework. What does Ali do?','He helps his friend.','He laughs at his friend.','He hides the book.','He leaves without speaking.'],
 ['Ece has school at eight. She gets up at seven. What does “gets up” mean here?','Leaves her bed','Goes to bed','Has dinner','Finishes school'],
 ['Your friend is speaking during a lesson. What is a polite request?','Please listen to the teacher.','Please leave your homework at home.','Please close your eyes and sleep.','Please run in the classroom.'],
 ['You study at home after school. Which activity is a study habit?','Reviewing your notes','Buying bread','Watching a football match','Making lunch'],
 ['“Do you walk to school?” Choose the correct short answer.','Yes, I do.','Yes, I am.','Yes, I have.','Yes, I can.'],
 ['Eren never arrives after the lesson starts. Which description fits him?','He is always on time.','He is always late.','He never comes to school.','He always misses lessons.'],
 ['Selin says, “I do my homework before dinner every day.” What does she describe?','A daily routine','A past holiday','A future plan','A place in town'],
 ['Your classmate lends you a pencil. What do you say?','Thank you.','Get well soon.','Happy birthday!','Good night.']
 ]},
 {title:'Personal Life',icon:'✨',description:'Görünüş ve kişilik',rows:[
 ['Eda always tells the truth. Which word describes her?','Honest','Lazy','Rude','Shy'],
 ['Bora likes meeting new people and talking to them. He is very ___.','Friendly','Quiet','Lazy','Rude'],
 ['Seda has hair that is not straight. It forms small circles. Her hair is ___.','Curly','Tall','Short-sleeved','Young'],
 ['A friend asks, “What does your sister look like?” Which answer describes her appearance?','She is tall with dark hair.','She is very helpful.','She likes reading.','She is from Ankara.'],
 ['A friend asks, “What is your brother like?” Which answer describes his personality?','He is kind and patient.','He has brown eyes.','He is tall.','He has short hair.'],
 ['Deniz shares his lunch with a classmate who has no food. Deniz is ___.','Generous','Selfish','Rude','Lazy'],
 ['Can waits calmly when his friend needs more time. Can is ___.','Patient','Impatient','Rude','Selfish'],
 ['Ayşe does not like speaking in front of new people. She feels nervous. She is ___.','Shy','Outgoing','Rude','Lazy'],
 ['My sister has blue eyes. Choose the correct question.','What colour are her eyes?','How old is she?','Where does she live?','What does she study?'],
 ['Mina always says “please” and “thank you”. She is ___.','Polite','Rude','Lazy','Selfish'],
 ['My brother ___ short brown hair.','has','have','are','do'],
 ['Efe helps his classmates when they have a problem. He is ___.','Helpful','Selfish','Lazy','Rude']
 ]}
].map(p=>({...p,questions:p.rows.map((r,i)=>({id:'q'+(i+1),type:'multiple_choice',question:r[0],options:r.slice(1).map((text,j)=>({id:String.fromCharCode(65+j),text})),correct_answer:'A',points:10}))}));
