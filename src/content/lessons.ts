import { lines, phrases, type DialogueLine, type Exercise, type GrammarTopic, type Lesson, type OpenExercise, type SpeakingPrompt } from './courseTypes.ts';

type ExerciseDraft =
  | { kind: 'choice'; prompt: string; options: string[]; answer: string; feedback: string }
  | { kind: 'text'; prompt: string; answers: string[]; feedback: string; hint?: string }
  | { kind: 'order'; prompt: string; tokens: string[]; answers: string[]; feedback: string }
  | { kind: 'open'; prompt: string; reference: string; checklist: string[]; feedback: string };

const choice = (prompt: string, options: string[], answer: string, feedback: string): ExerciseDraft =>
  ({ kind: 'choice', prompt, options, answer, feedback });
const text = (prompt: string, answers: string[], feedback: string, hint?: string): ExerciseDraft =>
  ({ kind: 'text', prompt, answers, feedback, hint });
const order = (prompt: string, tokens: string[], answers: string[], feedback: string): ExerciseDraft =>
  ({ kind: 'order', prompt, tokens, answers, feedback });

type LessonDraft = {
  id: string;
  title: string;
  georgianTitle: string;
  objective: string;
  summary: string;
  minutes: number;
  sourceWeek: number;
  vocabulary: [string, string][];
  dialogue: DialogueLine[];
  grammar: Omit<GrammarTopic, 'id' | 'practice'>;
  grammarPractice: ExerciseDraft[];
  practice: ExerciseDraft[];
  production: SpeakingPrompt & { feedback: string };
  speaking: SpeakingPrompt;
  assessment: ExerciseDraft[];
};

function lesson(draft: LessonDraft): Lesson {
  const { vocabulary, grammar, grammarPractice, practice, production, assessment, ...details } = draft;
  const vocabularyItems = phrases(draft.id, vocabulary);
  const exercises = (stage: string, items: ExerciseDraft[]): Exercise[] =>
    items.map((item, index) => ({ ...item, id: `${draft.id}-${stage}-${index + 1}` }));
  const topic = `${draft.id}-grammar`;
  const productionExercise: OpenExercise = { ...production, kind: 'open', id: `${draft.id}-production` };
  return {
    ...details, level: 'A1', verification: 'needs_review',
    vocabulary: vocabularyItems,
    grammar: { ...grammar, id: topic, practice: exercises('grammar', grammarPractice) },
    practice: exercises('practice', practice),
    production: productionExercise,
    conversationId: `C${draft.id.slice(1)}`,
    assessment: exercises('check', assessment),
    reviewTargets: [...vocabularyItems.map(({ id }) => id), topic],
  };
}

export const lessons: Lesson[] = [
  lesson({
    id: 'L01', title: 'First introductions', georgianTitle: 'გაცნობა',
    objective: 'Greet someone, introduce yourself and ask their name.',
    summary: 'You arrive early for class and meet someone outside the room. Open the conversation and learn who they are.',
    minutes: 12, sourceWeek: 1,
    vocabulary: [
      ['გამარჯობა', 'Hello'], ['მე ანა ვარ', 'I’m Ana'], ['მე სტუდენტი ვარ', 'I’m a student'],
      ['რა გქვია?', 'What’s your name? (familiar)'], ['რა გქვიათ?', 'What’s your name? (polite)'],
      ['სასიამოვნოა', 'Nice to meet you'], ['კარგად, მადლობა', 'Fine, thanks'], ['ნახვამდის', 'Goodbye'],
    ],
    dialogue: lines([
      ['Ana', 'გამარჯობა! მე ანა ვარ. შენ რა გქვია?', 'Hello! I’m Ana. What’s your name?'],
      ['Giorgi', 'მე გიორგი ვარ. სასიამოვნოა.', 'I’m Giorgi. Nice to meet you.'],
      ['Ana', 'სტუდენტი ვარ. ბოდიში, რა გქვია?', 'I’m a student. Sorry, what’s your name?'],
      ['Giorgi', 'გიორგი.', 'Giorgi.'],
    ]),
    grammar: {
      title: 'Say who you are with ვარ',
      summary: 'Use ვარ with your name or role. Put it after the name or role in a simple introduction. You can omit მე when it is clear who is speaking.',
      examples: [
        { georgian: 'მე ანა ვარ.', english: 'I’m Ana.', note: 'ვარ means “am” when you are speaking about yourself.' },
        { georgian: 'სტუდენტი ვარ.', english: 'I’m a student.', note: 'ვარ identifies the speaker even without მე.' },
      ],
      commonMistake: 'Use ვარ for yourself. ხარ addresses one person familiarly and ხართ is polite or plural.',
    },
    grammarPractice: [text('Complete the introduction: მე ანა ___.', ['ვარ'], 'ვარ is the first-person “am”.')],
    practice: [
      order('Put “I’m a student” in the usual introduction order.', ['ვარ', 'სტუდენტი', 'მე'], ['მე სტუდენტი ვარ'], 'Introduce the person with მე, their role with სტუდენტი, and finish with ვარ.'),
      text('Ask a new classmate their name in familiar Georgian.', ['რა გქვია', 'შენ რა გქვია', 'რა გქვია შენ'], 'რა asks “what”. გქვია is the familiar form.'),
      choice('Which question fits a polite introduction?', ['რა გქვია?', 'რა გქვიათ?', 'ნახვამდის!'], 'რა გქვიათ?', 'The ending in გქვიათ suits polite address or multiple people.'),
    ],
    production: {
      prompt: 'Write a greeting, say your real or chosen name, and ask a new classmate their name.',
      reference: 'გამარჯობა! მე ანა ვარ. რა გქვია?',
      checklist: ['I opened with a greeting.', 'I used my name with ვარ.', 'I asked the classmate their name.'],
      feedback: 'A name plus ვარ is enough for the introduction. Use გქვიათ if you choose polite address.',
    },
    speaking: { prompt: 'Introduce yourself to a classmate, pause, then ask their name.', reference: 'გამარჯობა! მე გიორგი ვარ. რა გქვია?', checklist: ['My name is clear.', 'I left space for the other person to answer.'] },
    assessment: [
      text('Introduce yourself as Nino. Start with მე.', ['მე ნინო ვარ'], 'The simple order is მე + name + ვარ.'),
      choice('You hear „სასიამოვნოა“. How can you answer?', ['სასიამოვნოა.', 'რა არის ეს?', 'ჩემი ძმაა.'], 'სასიამოვნოა.', 'You can return the same friendly phrase.'),
    ],
  }),
  lesson({
    id: 'L02', title: 'Family and friends', georgianTitle: 'ოჯახი და მეგობრები',
    objective: 'Introduce someone and describe your relationship to them.',
    summary: 'At a small gathering, your friend asks who appears in one of your photos.',
    minutes: 13, sourceWeek: 2,
    vocabulary: [
      ['ოჯახი', 'Family'], ['ჩემი მეგობარი', 'My friend'], ['ჩემი და', 'My sister'],
      ['ჩემი ძმა', 'My brother'], ['დედაჩემი', 'My mother'], ['მამაშენი', 'Your father'],
      ['ვინ არის ეს?', 'Who’s this?'], ['ორი და მყავს', 'I have two sisters'],
    ],
    dialogue: lines([
      ['Nino', 'ვინ არის ეს?', 'Who’s this?'],
      ['Ana', 'ეს ჩემი დაა. ელენე ჰქვია.', 'This is my sister. Her name is Elene.'],
      ['Nino', 'ძმა გყავს?', 'Do you have a brother?'],
      ['Ana', 'არა. ორი და მყავს.', 'No. I have two sisters.'],
    ]),
    grammar: {
      title: 'Show relationships with ჩემი',
      summary: 'ჩემი means “my” and comes before a noun in phrases such as ჩემი მეგობარი. Close family terms also have common joined forms such as დედაჩემი. A noun usually stays singular after an ordinary number.',
      examples: [
        { georgian: 'ეს ჩემი მეგობარია.', english: 'This is my friend.', note: 'ჩემი marks the relationship. The final -ა is a short copula.' },
        { georgian: 'ორი და მყავს.', english: 'I have two sisters.', note: 'The number already supplies the quantity. და stays singular.' },
      ],
      commonMistake: 'Use ორი და for two sisters. Use the plural დები to speak of sisters without the number.',
    },
    grammarPractice: [choice('Which means “my friend”?', ['შენი მეგობარი', 'ჩემი მეგობარი', 'ორი მეგობარი'], 'ჩემი მეგობარი', 'ჩემი means my, შენი means your, and ორი means two.')],
    practice: [
      text('Write “my brother”.', ['ჩემი ძმა', 'ძმაჩემი'], 'ჩემი ძმა and the joined form ძმაჩემი both express this relationship.'),
      order('Build “I have two sisters”.', ['მყავს', 'და', 'ორი'], ['ორი და მყავს', 'მყავს ორი და'], 'Keep და singular after ორი. Use მყავს for people and animals.'),
      choice('Which phrase identifies the person in the photo as your mother?', ['ეს დედაჩემია.', 'ეს მამაშენია.', 'ეს ჩემი ძმაა.'], 'ეს დედაჩემია.', 'დედაჩემი is the joined form for “my mother”.'),
    ],
    production: {
      prompt: 'Introduce a real or imagined person in a photo and tell your partner their name.',
      reference: 'ეს ჩემი მეგობარია. ნინო ჰქვია.',
      checklist: ['I identified the relationship.', 'I supplied the person’s name.'],
      feedback: 'Use ჰქვია to give someone else’s name. Use the short -ა form in a simple identification.',
    },
    speaking: { prompt: 'Say who two people in an imaginary photo are.', reference: 'ეს დედაჩემია. ეს ჩემი ძმაა.', checklist: ['Both relationships are clear.', 'I gave each person their own sentence.'] },
    assessment: [
      text('You see two friends. Write the phrase “two friends”.', ['ორი მეგობარი'], 'The noun მეგობარი stays singular after ორი.'),
      choice('What does „ეს ჩემი დაა“ communicate?', ['This is my sister.', 'This is your sister.', 'These are my sisters.'], 'This is my sister.', 'ჩემი means “my” and და means “sister” in this sentence.'),
    ],
  }),
  lesson({
    id: 'L03', title: 'Life at university', georgianTitle: 'უნივერსიტეტში',
    objective: 'Say what you study and describe a day at university.',
    summary: 'A classmate compares university routines with you and asks what you usually study in the evening.',
    minutes: 14, sourceWeek: 3,
    vocabulary: [
      ['უნივერსიტეტში ვსწავლობ', 'I study at university'], ['კომპიუტერულ მეცნიერებას ვსწავლობ', 'I study computer science'],
      ['ლექციაზე მივდივარ', 'I’m going to a lecture'], ['დილით', 'In the morning'], ['საღამოს', 'In the evening'],
      ['ყოველდღე', 'Every day'], ['წიგნს ვკითხულობ', 'I’m reading a book'], ['სად სწავლობ?', 'Where do you study?'],
    ],
    dialogue: lines([
      ['Giorgi', 'სად სწავლობ?', 'Where do you study?'],
      ['Ana', 'უნივერსიტეტში ვსწავლობ. კომპიუტერულ მეცნიერებას ვსწავლობ.', 'I study at university. I study computer science.'],
      ['Giorgi', 'დილით ლექციაზე მიდიხარ?', 'Are you going to a lecture in the morning?'],
      ['Ana', 'კი. საღამოს წიგნს ვკითხულობ.', 'Yes. In the evening I read a book.'],
    ]),
    grammar: {
      title: 'Talk about studying and reading',
      summary: 'In these present-tense examples, ვ- helps mark who acts when you speak about yourself. The thing you read takes the form წიგნს. The place ending -ში means “in” or “at” in უნივერსიტეტში.',
      examples: [
        { georgian: 'მე წიგნს ვკითხულობ.', english: 'I am reading a book.', note: 'წიგნს is the object form in this sentence.' },
        { georgian: 'უნივერსიტეტში ვსწავლობ.', english: 'I study at university.', note: 'The place is უნივერსიტეტში. The verb already signals “I”.' },
      ],
      commonMistake: 'Use წიგნს in this present-tense reading sentence. The dictionary form წიგნი does not fit the same role here.',
    },
    grammarPractice: [text('Complete the sentence “I am reading a book”: წიგნ___ ვკითხულობ. Enter the ending.', ['ს', '-ს'], 'The object in this present-tense sentence has the -ს ending.')],
    practice: [
      order('Build “I study at university”.', ['ვსწავლობ', 'უნივერსიტეტში'], ['უნივერსიტეტში ვსწავლობ', 'ვსწავლობ უნივერსიტეტში'], 'The place -ში marks where you study.'),
      text('Say “in the evening” in Georgian.', ['საღამოს'], 'საღამოს supplies the time of the activity.'),
      choice('Which question asks where someone studies?', ['რას სწავლობ?', 'სად სწავლობ?', 'რა გინდა?'], 'სად სწავლობ?', 'სად means “where”. რას asks “what” in this pattern.'),
    ],
    production: {
      prompt: 'Describe what you study and one thing you do in the evening.',
      reference: 'კომპიუტერულ მეცნიერებას ვსწავლობ. საღამოს წიგნს ვკითხულობ.',
      checklist: ['I named my field or said where I study.', 'I included an evening activity.'],
      feedback: 'State your subject or place first. Add საღამოს before the next activity for a clear contrast.',
    },
    speaking: { prompt: 'Tell a friend what you do in the morning and in the evening.', reference: 'დილით ლექციაზე მივდივარ. საღამოს წიგნს ვკითხულობ.', checklist: ['I distinguished morning and evening.', 'I used an activity after each time expression.'] },
    assessment: [
      choice('Which line says the speaker reads each day?', ['დილით ლექციაზე მივდივარ.', 'ყოველდღე წიგნს ვკითხულობ.', 'სად სწავლობ?'], 'ყოველდღე წიგნს ვკითხულობ.', 'ყოველდღე means “every day”.'),
      text('Reply “I read a book”.', ['წიგნს ვკითხულობ', 'მე წიგნს ვკითხულობ', 'ვკითხულობ წიგნს'], 'Use the object form წიგნს and the first-person verb ვკითხულობ.'),
    ],
  }),
  lesson({
    id: 'L04', title: 'A coffee order', georgianTitle: 'შეკვეთა კაფეში',
    objective: 'Order politely and answer a follow-up at a café.',
    summary: 'You order a drink and decide whether to stay. The server might offer another item.',
    minutes: 12, sourceWeek: 4,
    vocabulary: [
      ['ერთი ყავა', 'One coffee'], ['ჩაი', 'Tea'], ['თუ შეიძლება', 'Please, in a request'],
      ['რამდენი ღირს?', 'How much is it?'], ['აქ', 'Here'], ['თან წავიღებ', 'I’ll take it with me'],
      ['გმადლობთ', 'Thank you'], ['წყალი მინდა', 'I’d like water'],
    ],
    dialogue: lines([
      ['Customer', 'გამარჯობა! ერთი ყავა, თუ შეიძლება.', 'Hello! One coffee, please.'],
      ['Server', 'აქ დალევთ თუ თან წაიღებთ?', 'Will you drink it here or take it away?'],
      ['Customer', 'აქ, გმადლობთ. რამდენი ღირს?', 'Here, thank you. How much is it?'],
      ['Server', 'ხუთი ლარი.', 'Five lari.'],
    ]),
    grammar: {
      title: 'Make a request with თუ შეიძლება',
      summary: 'Name the item and add თუ შეიძლება to soften your request. In a separate construction, თუ can connect alternatives in a question.',
      examples: [
        { georgian: 'ერთი ყავა, თუ შეიძლება.', english: 'One coffee, please.', note: 'The fixed phrase makes a short request polite.' },
        { georgian: 'ჩაი გინდათ თუ ყავა?', english: 'Would you like tea or coffee?', note: 'If two options are offered, pick one in the answer.' },
      ],
      commonMistake: 'Learn თუ შეიძლება as a whole expression. In the choice question, თუ links the two options.',
    },
    grammarPractice: [text('Complete “one coffee, please”: ერთი ყავა, ___.', ['თუ შეიძლება'], 'თუ შეიძლება is a conventional way to soften the order.')],
    practice: [
      order('Assemble a polite request for one coffee.', ['თუ შეიძლება', 'ყავა', 'ერთი'], ['ერთი ყავა თუ შეიძლება'], 'Put the quantity before the item and close with the polite expression.'),
      choice('Which reply means you will take it away?', ['აქ, გმადლობთ.', 'თან წავიღებ.', 'რამდენი ღირს?'], 'თან წავიღებ.', 'თან წავიღებ means roughly “I’ll take it with me”.'),
      text('Ask how much it costs.', ['რამდენი ღირს', 'რა ღირს'], 'Both questions ask the price.'),
    ],
    production: {
      prompt: 'Politely order tea and say whether you will drink it there or take it away.',
      reference: 'ერთი ჩაი, თუ შეიძლება. აქ დავლევ.',
      checklist: ['I named the item.', 'I made the order polite.', 'I answered where I’ll drink it.'],
      feedback: 'Either a short აქ, გმადლობთ or a full აქ დავლევ can answer the follow-up.',
    },
    speaking: { prompt: 'Say the order aloud. Pause, then tell the server you will take it away.', reference: 'ერთი ყავა, თუ შეიძლება. თან წავიღებ.', checklist: ['The drink and quantity are clear.', 'I answered the follow-up politely.'] },
    assessment: [
      text('Order one tea politely. Use თუ შეიძლება.', ['ერთი ჩაი, თუ შეიძლება', 'ერთი ჩაი თუ შეიძლება', 'თუ შეიძლება, ერთი ჩაი', 'თუ შეიძლება ერთი ჩაი'], 'Name the item and include the polite request expression.'),
      choice('The server says „ყავა არ გვაქვს“. What does this mean?', ['Coffee is unavailable.', 'Your coffee is ready.', 'Coffee costs five lari.'], 'Coffee is unavailable.', 'არ გვაქვს means “we don’t have”.'),
    ],
  }),
  lesson({
    id: 'L05', title: 'Campus and town', georgianTitle: 'ქალაქში და კამპუსზე',
    objective: 'Ask where a place is and confirm its opening time.',
    summary: 'A campus notice changes your plan. Ask for the new location and check when the library opens.',
    minutes: 13, sourceWeek: 5,
    vocabulary: [
      ['სად არის?', 'Where is it?'], ['ბიბლიოთეკა', 'Library'], ['აუდიტორია', 'Classroom'],
      ['შესასვლელთან', 'By the entrance'], ['მეორე სართულზე', 'On the second floor'],
      ['რომელ საათზე?', 'At what time?'], ['ცხრა საათზე', 'At nine o’clock'], ['როდის იღება?', 'When does it open?'],
    ],
    dialogue: lines([
      ['Visitor', 'ბოდიში, სად არის ბიბლიოთეკა?', 'Excuse me, where is the library?'],
      ['Guide', 'მეორე სართულზეა.', 'It’s on the second floor.'],
      ['Visitor', 'რომელ საათზე იღება?', 'At what time does it open?'],
      ['Guide', 'ცხრა საათზე.', 'At nine.'],
    ]),
    grammar: {
      title: 'Give a location or time with -ზე',
      summary: '-ზე attaches to the preceding word in these examples. It locates something on a floor or tells when an event happens. Use -თან in a common place phrase such as შესასვლელთან.',
      examples: [
        { georgian: 'მეორე სართულზეა.', english: 'It’s on the second floor.', note: 'სართულზე gives the floor and final -ა says “it is”.' },
        { georgian: 'ცხრა საათზე იღება.', english: 'It opens at nine.', note: 'საათზე places the event at a clock time.' },
      ],
      commonMistake: 'Write საათზე as one word. საათი is the standalone noun.',
    },
    grammarPractice: [text('Complete “at nine o’clock”: ცხრა ___.', ['საათზე'], 'Use the attached -ზე ending for the time expression.')],
    practice: [
      choice('Which answer locates a room?', ['მეორე სართულზე.', 'ცხრა საათზე.', 'გმადლობთ.'], 'მეორე სართულზე.', 'სართულზე refers to a floor in a building.'),
      order('Build “Where is the library?”', ['ბიბლიოთეკა', 'არის', 'სად'], ['სად არის ბიბლიოთეკა', 'ბიბლიოთეკა სად არის'], 'Start with სად არის to ask for a location.'),
      text('Ask “When does it open?”', ['როდის იღება', 'რომელ საათზე იღება'], 'როდის asks when. რომელ საათზე asks for a clock time.'),
    ],
    production: {
      prompt: 'Ask about the library’s location, then check when it opens.',
      reference: 'ბოდიში, სად არის ბიბლიოთეკა? რომელ საათზე იღება?',
      checklist: ['I asked for a location.', 'I asked for a time.'],
      feedback: 'Use სად for location and როდის or რომელ საათზე for time.',
    },
    speaking: { prompt: 'Direct a visitor to the classroom and say it opens at nine.', reference: 'აუდიტორია მეორე სართულზეა. ცხრა საათზე იღება.', checklist: ['I mentioned the floor.', 'I confirmed the time.'] },
    assessment: [
      text('Answer “at ten o’clock”.', ['ათ საათზე'], 'ათი becomes ათ before საათზე in this expression.'),
      choice('Which response means “next to the entrance”?', ['შესასვლელთან.', 'სართულზე.', 'საათზე.'], 'შესასვლელთან.', 'შესასვლელი is entrance. -თან expresses being by it.'),
    ],
  }),
  lesson({
    id: 'L06', title: 'Finding your way', georgianTitle: 'გზის პოვნა',
    objective: 'Ask for a destination and follow a simple route.',
    summary: 'You are looking for the metro. Ask a passerby and confirm a turn before you leave.',
    minutes: 13, sourceWeek: 6,
    vocabulary: [
      ['მეტრო სად არის?', 'Where is the metro?'], ['პირდაპირ', 'Straight ahead'], ['მარჯვნივ', 'To the right'],
      ['მარცხნივ', 'To the left'], ['ახლოსაა?', 'Is it close?'], ['შორსაა', 'It’s far'],
      ['გზა', 'Road or way'], ['როგორ მივიდე?', 'How do I get there?'],
    ],
    dialogue: lines([
      ['Traveler', 'ბოდიში, მეტრო სად არის?', 'Excuse me, where is the metro?'],
      ['Passerby', 'პირდაპირ წადით. მერე მარჯვნივ შეუხვიეთ.', 'Go straight. Then turn right.'],
      ['Traveler', 'მარჯვნივ, ხომ?', 'Right, correct?'],
      ['Passerby', 'დიახ, მარჯვნივ. ახლოსაა.', 'Yes, right. It’s close.'],
    ]),
    grammar: {
      title: 'Put directions in sequence',
      summary: 'The directions directly tell the listener what to do. The word მერე links an action with what happens next. Learn the polite direction forms as useful expressions.',
      examples: [
        { georgian: 'პირდაპირ წადით.', english: 'Go straight.', note: 'წადით tells one person politely or multiple people to go.' },
        { georgian: 'მერე მარცხნივ შეუხვიეთ.', english: 'Then turn left.', note: 'მერე supplies the order. მარცხნივ gives the direction.' },
      ],
      commonMistake: 'Keep მარცხნივ (left) and მარჯვნივ (right) distinct. Repeat a turn back if it is unclear.',
    },
    grammarPractice: [choice('Which word introduces the next instruction?', ['ახლოს', 'მერე', 'სად'], 'მერე', 'მერე means “then” in these directions.')],
    practice: [
      text('Ask “Where is the metro?”', ['მეტრო სად არის', 'სად არის მეტრო', 'ბოდიში მეტრო სად არის'], 'Move the place before or after სად არის in a short location question.'),
      order('Build “Then turn left”.', ['შეუხვიეთ', 'მარცხნივ', 'მერე'], ['მერე მარცხნივ შეუხვიეთ', 'მერე შეუხვიეთ მარცხნივ'], 'Use მერე for the next step and მარცხნივ for left.'),
      choice('What should you do after „პირდაპირ წადით“?', ['Keep going straight.', 'Turn left now.', 'Wait here.'], 'Keep going straight.', 'პირდაპირ gives the direction “straight ahead”.'),
    ],
    production: {
      prompt: 'Imagine a stranger asks where the metro is. Give directions with two actions.',
      reference: 'პირდაპირ წადით. მერე მარჯვნივ შეუხვიეთ.',
      checklist: ['I gave two actions in order.', 'I clearly named the turn.'],
      feedback: 'Use მერე when two actions need to be done in order.',
    },
    speaking: { prompt: 'Ask where the metro is, then repeat back a right turn to confirm.', reference: 'ბოდიში, მეტრო სად არის? მარჯვნივ, ხომ?', checklist: ['I opened politely.', 'I named the right direction.'] },
    assessment: [
      text('Write “Go straight” to a stranger.', ['პირდაპირ წადით', 'წადით პირდაპირ'], 'Use polite წადით and the direction პირდაპირ.'),
      choice('Which instruction tells you to turn left after continuing straight?', ['პირდაპირ წადით. მერე მარცხნივ შეუხვიეთ.', 'მარჯვნივ შეუხვიეთ. მერე პირდაპირ წადით.', 'ახლოსაა.'], 'პირდაპირ წადით. მერე მარცხნივ შეუხვიეთ.', 'The first instruction is straight, then comes the left turn.'),
    ],
  }),
  lesson({
    id: 'L07', title: 'Taking a taxi', georgianTitle: 'ტაქსით მგზავრობა',
    objective: 'Give a destination to a driver and confirm where to meet.',
    summary: 'Two campus entrances have similar names. Tell the driver where you are and confirm the right destination.',
    minutes: 13, sourceWeek: 6,
    vocabulary: [
      ['ტაქსი', 'Taxi'], ['ავტობუსით', 'By bus'], ['ტაქსით', 'By taxi'], ['უნივერსიტეტამდე', 'As far as the university'],
      ['მთავარ შესასვლელთან', 'By the main entrance'], ['აქ ვარ', 'I’m here'], ['მოვდივარ', 'I’m coming'],
      ['აქ გამიჩერეთ, თუ შეიძლება', 'Please stop here'],
    ],
    dialogue: lines([
      ['Driver', 'გამარჯობა, სად ხართ?', 'Hello, where are you?'],
      ['Rider', 'მთავარ შესასვლელთან ვარ.', 'I’m at the main entrance.'],
      ['Driver', 'გასაგებია. სად მიდიხართ?', 'Understood. Where are you going?'],
      ['Rider', 'უნივერსიტეტამდე, თუ შეიძლება.', 'To the university, please.'],
    ]),
    grammar: {
      title: 'Say how you travel and where you are going',
      summary: 'In these transport examples -ით gives the means of travel. -მდე points to how far you want to go. Use a short destination phrase with თუ შეიძლება in a taxi.',
      examples: [
        { georgian: 'ტაქსით მივდივარ.', english: 'I’m going by taxi.', note: 'ტაქსით tells how you travel.' },
        { georgian: 'უნივერსიტეტამდე, თუ შეიძლება.', english: 'To the university, please.', note: 'უნივერსიტეტამდე tells the driver the endpoint.' },
      ],
      commonMistake: 'Use ტაქსით to give the mode of travel. The standalone word ტაქსი simply names the vehicle.',
    },
    grammarPractice: [text('Complete “by bus”: ავტობუს___. Enter the ending.', ['ით', '-ით'], 'The expression is ავტობუსით, with instrumental -ით.')],
    practice: [
      choice('Which phrase says how you are traveling?', ['ტაქსით.', 'უნივერსიტეტამდე.', 'აქ ვარ.'], 'ტაქსით.', 'The -ით form here means “by taxi”.'),
      text('Tell the driver “I’m here”.', ['აქ ვარ', 'მე აქ ვარ'], 'აქ names the place and ვარ means “I am”.'),
      order('Tell a driver “To the university, please”.', ['თუ შეიძლება', 'უნივერსიტეტამდე'], ['უნივერსიტეტამდე თუ შეიძლება', 'თუ შეიძლება უნივერსიტეტამდე'], 'The destination phrase gives the endpoint of the ride.'),
    ],
    production: {
      prompt: 'Text your driver where to pick you up, then give your destination politely.',
      reference: 'მთავარ შესასვლელთან ვარ. უნივერსიტეტამდე, თუ შეიძლება.',
      checklist: ['The pickup point is identifiable.', 'I gave a destination.', 'I used a polite request.'],
      feedback: 'Use a nearby landmark to specify your pickup point.',
    },
    speaking: { prompt: 'Confirm your pickup point and ask the driver to stop here.', reference: 'მთავარ შესასვლელთან ვარ. აქ გამიჩერეთ, თუ შეიძლება.', checklist: ['I gave the pickup landmark.', 'My request to stop was clear.'] },
    assessment: [
      text('Write “by taxi”.', ['ტაქსით'], 'The -ით ending expresses the means of travel here.'),
      choice('Which tells a driver where you are waiting?', ['მთავარ შესასვლელთან ვარ.', 'უნივერსიტეტამდე, თუ შეიძლება.', 'ტაქსით მივდივარ.'], 'მთავარ შესასვლელთან ვარ.', 'The phrase uses -თან to locate you beside the main entrance.'),
    ],
  }),
  lesson({
    id: 'L08', title: 'Contact details', georgianTitle: 'ტელეფონის ნომერი',
    objective: 'Ask for a phone number and clarify one digit.',
    summary: 'A new study partner gives you their number. Ask to hear it again and confirm that you wrote it correctly.',
    minutes: 13, sourceWeek: 7,
    vocabulary: [
      ['ტელეფონის ნომერი', 'Phone number'], ['შენი ნომერი', 'Your number (familiar)'], ['ნომერი მომწერე', 'Text me the number'],
      ['გაიმეორე, თუ შეიძლება', 'Repeat it, please (familiar)'], ['ბოლო ციფრი', 'Last digit'],
      ['ხუთი', 'Five'], ['ექვსი', 'Six'], ['სწორია?', 'Is it correct?'],
    ],
    dialogue: lines([
      ['Ana', 'რა არის შენი ნომერი?', 'What’s your number?'],
      ['Giorgi', 'მოგწერ, თუ გინდა.', 'I’ll text you if you like.'],
      ['Ana', 'კარგი. ბოლო ციფრი ხუთია?', 'Okay. Is the last digit five?'],
      ['Giorgi', 'არა, ექვსია.', 'No, it’s six.'],
    ]),
    grammar: {
      title: 'Notice who receives a message',
      summary: 'Use მომწერე as a familiar request to text me. Use მოგწერ to say I will text you. Treat them as whole expressions first and pay attention to who receives the message.',
      examples: [
        { georgian: 'ნომერი მომწერე.', english: 'Text me the number.', note: 'The request points to the speaker as recipient.' },
        { georgian: 'ნომერს მოგწერ.', english: 'I’ll text you the number.', note: 'The speaker says they will send it to the listener.' },
      ],
      commonMistake: 'მომწერე is a request that someone send a message to you. მოგწერ is your offer to send it to the person you are addressing.',
    },
    grammarPractice: [choice('Which asks the other person to send a message to you?', ['ნომერი მომწერე.', 'ნომერს მოგწერ.', 'ბოლო ციფრი ხუთია.'], 'ნომერი მომწერე.', 'The familiar request მომწერე asks the listener to write to the speaker.')],
    practice: [
      text('Ask a friend to repeat something politely. Use თუ შეიძლება.', ['გაიმეორე, თუ შეიძლება', 'გაიმეორე თუ შეიძლება', 'თუ შეიძლება, გაიმეორე', 'თუ შეიძლება გაიმეორე'], 'Keep the familiar command გაიმეორე and soften it with თუ შეიძლება.'),
      order('Build “Is the last digit five?”', ['ხუთია', 'ციფრი', 'ბოლო'], ['ბოლო ციფრი ხუთია'], 'ბოლო ციფრი means “last digit”. ხუთია supplies the value.'),
      choice('What does „არა, ექვსია“ mean when confirming a digit?', ['No, it’s six.', 'Yes, it’s six.', 'No, it’s five.'], 'No, it’s six.', 'არა rejects the earlier guess. ექვსია supplies six.'),
    ],
    production: {
      prompt: 'Ask a classmate to text you their number, then confirm that the last digit is six.',
      reference: 'ნომერი მომწერე. ბოლო ციფრი ექვსია?',
      checklist: ['I asked my classmate to send their number.', 'I confirmed the last digit.'],
      feedback: 'A short confirmation question helps resolve a single unclear digit.',
    },
    speaking: { prompt: 'Ask a classmate to repeat the number, then confirm the last digit they gave.', reference: 'გაიმეორე, თუ შეიძლება. ბოლო ციფრი ხუთია?', checklist: ['I asked for repetition.', 'I pronounced the number clearly.'] },
    assessment: [
      text('Ask “Is it correct?”', ['სწორია', 'ეს სწორია'], 'სწორია asks whether the detail is right.'),
      choice('What does „ნომერს მოგწერ“ mean?', ['I’ll text you the number.', 'Text me the number.', 'Repeat the last digit.'], 'I’ll text you the number.', 'მოგწერ places the speaker in the sending role.'),
    ],
  }),
  lesson({
    id: 'L09', title: 'At the shop', georgianTitle: 'მაღაზიაში',
    objective: 'Ask the price, compare items and confirm your choice.',
    summary: 'You want to buy something small for a friend. Compare options before telling the seller which one you want.',
    minutes: 13, sourceWeek: 8,
    vocabulary: [
      ['რა ღირს ეს?', 'How much is this?'], ['ასი ლარი', 'One hundred lari'], ['იაფი', 'Cheap'],
      ['უფრო იაფი', 'Cheaper'], ['უფრო დიდი', 'Bigger'], ['ეს მინდა', 'I want this one'],
      ['ორი ვაშლი', 'Two apples'], ['სხვა ფერი გაქვთ?', 'Do you have another color?'],
    ],
    dialogue: lines([
      ['Customer', 'რა ღირს ეს ჩანთა?', 'How much is this bag?'],
      ['Seller', 'ასი ლარი.', 'One hundred lari.'],
      ['Customer', 'უფრო იაფი გაქვთ?', 'Do you have a cheaper one?'],
      ['Seller', 'კი, ეს უფრო იაფია.', 'Yes, this one is cheaper.'],
      ['Customer', 'კარგი, ეს მინდა.', 'Okay, I want this one.'],
    ]),
    grammar: {
      title: 'Compare options with უფრო',
      summary: 'Place უფრო before an adjective to say “more”. It works with words such as იაფი and დიდი. Use the short -ა copula when saying something is cheaper or bigger.',
      examples: [
        { georgian: 'ეს უფრო იაფია.', english: 'This is cheaper.', note: 'უფრო modifies იაფი. The -ა adds “is”.' },
        { georgian: 'უფრო დიდი გაქვთ?', english: 'Do you have a bigger one?', note: 'Context supplies what kind of item you are asking about.' },
      ],
      commonMistake: 'უფრო gives the comparison. იაფი alone simply means cheap or inexpensive.',
    },
    grammarPractice: [text('Complete “cheaper”: ___ იაფი.', ['უფრო'], 'Place უფრო before the adjective.')],
    practice: [
      order('Build “How much is this?”', ['ეს', 'ღირს', 'რა'], ['რა ღირს ეს', 'ეს რა ღირს'], 'Use რა ღირს for the price question. Add ეს to indicate the item.'),
      text('Write “I want this one”.', ['ეს მინდა', 'მე ეს მინდა', 'ეს მე მინდა'], 'ეს identifies the item. მინდა expresses what you want.'),
      choice('Which request asks for a different color?', ['სხვა ფერი გაქვთ?', 'უფრო დიდი გაქვთ?', 'ასი ლარი?'], 'სხვა ფერი გაქვთ?', 'სხვა ფერი means “another color”.'),
    ],
    production: {
      prompt: 'Ask what a bag costs, ask for a cheaper one, and choose one.',
      reference: 'რა ღირს ეს ჩანთა? უფრო იაფი გაქვთ? კარგი, ეს მინდა.',
      checklist: ['I asked for the price.', 'I asked about a cheaper option.', 'I confirmed my choice.'],
      feedback: 'After a price question, use უფრო to name a specific comparison.',
    },
    speaking: { prompt: 'Ask about a cheaper option, then order two apples.', reference: 'უფრო იაფი გაქვთ? ორი ვაშლი, თუ შეიძლება.', checklist: ['I asked for a comparison.', 'I made the quantity clear.'] },
    assessment: [
      text('Describe what you are pointing at: “This is bigger”.', ['ეს უფრო დიდია'], 'უფრო დიდია means “is bigger”. The demonstrative ეს means “this”.'),
      choice('Which phrase orders two apples?', ['ორი ვაშლი.', 'ვაშლი უფრო იაფია.', 'ასი ლარი ღირს.'], 'ორი ვაშლი.', 'The numeral carries the quantity, so ვაშლი stays singular.'),
    ],
  }),
  lesson({
    id: 'L10', title: 'Weekend plans', georgianTitle: 'შაბათ-კვირის გეგმები',
    objective: 'Invite a friend and agree on a place and time.',
    summary: 'The weather changes your plans. Suggest another time or place and confirm what you both agreed to.',
    minutes: 14, sourceWeek: 9,
    vocabulary: [
      ['შაბათს', 'On Saturday'], ['კვირას', 'On Sunday'], ['ხვალ', 'Tomorrow'],
      ['შევხვდეთ?', 'Shall we meet?'], ['კაფეში', 'In a café'], ['სამ საათზე', 'At three o’clock'],
      ['თუ იწვიმებს', 'If it rains'], ['კარგი აზრია', 'That’s a good idea'],
    ],
    dialogue: lines([
      ['Ana', 'შაბათს პარკში შევხვდეთ?', 'Shall we meet in the park on Saturday?'],
      ['Giorgi', 'კარგი აზრია. რომელ საათზე?', 'Good idea. At what time?'],
      ['Ana', 'სამ საათზე. თუ იწვიმებს, კაფეში შევხვდეთ.', 'At three. If it rains, let’s meet in the café.'],
      ['Giorgi', 'შევთანხმდით.', 'Agreed.'],
    ]),
    grammar: {
      title: 'Suggest a plan with შევხვდეთ',
      summary: 'Use შევხვდეთ as a useful “let’s meet” expression. It can act as a suggestion or a question. Tell your partner when and where, and use თუ for a weather condition.',
      examples: [
        { georgian: 'ხვალ შევხვდეთ?', english: 'Shall we meet tomorrow?', note: 'The question proposes a shared action.' },
        { georgian: 'თუ იწვიმებს, კაფეში შევხვდეთ.', english: 'If it rains, let’s meet in the café.', note: 'თუ introduces the condition for the alternative.' },
      ],
      commonMistake: 'სამი is the standalone number. Use სამ საათზე in the time expression.',
    },
    grammarPractice: [choice('Which sentence makes a suggestion?', ['ხვალ შევხვდეთ?', 'ხვალ კვირაა.', 'კაფე აქ არის.'], 'ხვალ შევხვდეთ?', 'შევხვდეთ is useful for proposing a meeting.')],
    practice: [
      order('Ask “Shall we meet tomorrow?”', ['შევხვდეთ', 'ხვალ'], ['ხვალ შევხვდეთ', 'შევხვდეთ ხვალ'], 'ხვალ tells when and შევხვდეთ makes the suggestion.'),
      text('Give the time “at three o’clock”.', ['სამ საათზე'], 'Use სამ before საათზე in this expression.'),
      choice('If it rains, where does the dialogue suggest meeting?', ['კაფეში.', 'პარკში.', 'უნივერსიტეტში.'], 'კაფეში.', 'The conditional sentence makes the café the rainy-weather plan.'),
    ],
    production: {
      prompt: 'Invite a friend to meet on Sunday. Give a time and a different location if it rains.',
      reference: 'კვირას სამ საათზე შევხვდეთ? თუ იწვიმებს, კაფეში შევხვდეთ.',
      checklist: ['I proposed Sunday.', 'I gave a time.', 'I named a rainy-weather plan.'],
      feedback: 'Separate the main invitation and the conditional plan into two short utterances.',
    },
    speaking: { prompt: 'Invite a friend to meet at a café, then confirm your plan in one sentence.', reference: 'კაფეში შევხვდეთ? კარგი, შაბათს სამ საათზე.', checklist: ['The invitation is recognizable.', 'The final timing is clear.'] },
    assessment: [
      text('Tell a friend, “Let’s meet in the café on Saturday”.', ['შაბათს კაფეში შევხვდეთ', 'კაფეში შევხვდეთ შაბათს', 'კაფეში შაბათს შევხვდეთ'], 'Supply the day with შაბათს and the location with კაფეში.'),
      choice('Which expression introduces a rainy-weather alternative?', ['თუ იწვიმებს', 'სამ საათზე', 'კარგი აზრია'], 'თუ იწვიმებს', 'თუ introduces “if” in this sentence.'),
    ],
  }),
];
