import { phrases, type ReadingPassage } from './courseTypes.ts';

type ReadingDraft = Omit<ReadingPassage, 'verification' | 'glosses' | 'questions'> & {
  glosses: [string, string][];
  questions: [prompt: string, options: string[], correctIndex: number, feedback: string][];
};

function passage(draft: ReadingDraft): ReadingPassage {
  return {
    ...draft,
    verification: 'needs_review',
    glosses: phrases(draft.id, draft.glosses),
    questions: draft.questions.map(([prompt, options, correctIndex, feedback], index) => ({
      kind: 'choice',
      id: `${draft.id}-q${index + 1}`,
      prompt,
      options,
      answer: options[correctIndex],
      feedback,
    })),
  };
}

export const readingPassages: ReadingPassage[] = [
  passage({
    id: 'R01', lessonId: 'L01', title: 'Outside the classroom', georgianTitle: 'აუდიტორიასთან', band: 'short',
    georgian: 'ანა: გამარჯობა! მე ანა ვარ.\nგიორგი: გამარჯობა! მე გიორგი ვარ.\nანა: სტუდენტი ხარ?\nგიორგი: კი, სტუდენტი ვარ.',
    english: 'Ana: Hello! I’m Ana.\nGiorgi: Hello! I’m Giorgi.\nAna: Are you a student?\nGiorgi: Yes, I’m a student.',
    glosses: [['გამარჯობა', 'Hello'], ['სტუდენტი', 'Student'], ['ხარ', 'You are (familiar)']],
    questions: [
      ['Who speaks first?', ['Giorgi', 'Ana', 'A teacher'], 1, 'The first line names the speaker as ანა.'],
      ['What does Ana ask?', ['Whether Giorgi is a student', 'Whether Giorgi studies Georgian', 'Whether Giorgi is a teacher'], 0, 'სტუდენტი ხარ? asks whether the listener is a student.'],
      ['What does Giorgi confirm?', ['He is a teacher.', 'His name is Ana.', 'He is a student.'], 2, 'კი confirms the question and სტუდენტი ვარ gives his role.'],
    ],
  }),
  passage({
    id: 'R02', lessonId: 'L01', title: 'A new student profile', georgianTitle: 'ახალი სტუდენტი', band: 'short',
    georgian: 'გამარჯობა! მე ნინო ვარ. სტუდენტი ვარ. თბილისში ვცხოვრობ. ქართულს და ინგლისურს ვლაპარაკობ.',
    english: 'Hello! I’m Nino. I’m a student. I live in Tbilisi. I speak Georgian and English.',
    glosses: [['თბილისში', 'In Tbilisi'], ['ვცხოვრობ', 'I live'], ['ვლაპარაკობ', 'I speak']],
    questions: [
      ['Whose profile is this?', ['Ana’s', 'Giorgi’s', 'Nino’s'], 2, 'მე ნინო ვარ gives the writer’s name.'],
      ['Where does the writer live?', ['Tbilisi', 'Batumi', 'Kutaisi'], 0, 'თბილისში means “in Tbilisi”.'],
      ['What languages does the writer mention?', ['Only Georgian', 'Georgian and English', 'Georgian and French'], 1, 'ქართულს და ინგლისურს names Georgian and English.'],
    ],
  }),
  passage({
    id: 'R03', lessonId: 'L02', title: 'Family photo captions', georgianTitle: 'ოჯახის ფოტოები', band: 'phrases',
    georgian: 'ფოტო 1: ეს დედაჩემია. მარინა ჰქვია.\nფოტო 2: ეს ჩემი ძმაა. ლუკა ჰქვია.\nფოტო 3: ეს ჩემი დაა. ნინო ჰქვია.',
    english: 'Photo 1: This is my mother. Her name is Marina.\nPhoto 2: This is my brother. His name is Luka.\nPhoto 3: This is my sister. Her name is Nino.',
    glosses: [['ფოტო', 'Photo'], ['დედაჩემია', 'Is my mother'], ['ჰქვია', 'Is named']],
    questions: [
      ['Who is in the first photo?', ['The writer’s sister', 'The writer’s mother', 'The writer’s brother'], 1, 'დედაჩემია means “is my mother”.'],
      ['Which photo shows Luka?', ['Photo 2', 'Photo 1', 'Photo 3'], 0, 'Photo 2 says ლუკა ჰქვია.'],
      ['How is Nino related to the writer?', ['Mother', 'Friend', 'Sister'], 2, 'ჩემი დაა means “is my sister”.'],
    ],
  }),
  passage({
    id: 'R04', lessonId: 'L02', title: 'A message about a friend', georgianTitle: 'ჩემი მეგობარი', band: 'short',
    georgian: 'ეს ჩემი მეგობარი სალომეა. ის სტუდენტია და ბათუმში ცხოვრობს. ერთი ძმა ჰყავს. მისი ძმა თბილისში ცხოვრობს.',
    english: 'This is my friend Salome. She is a student and lives in Batumi. She has one brother. Her brother lives in Tbilisi.',
    glosses: [['მეგობარი', 'Friend'], ['მისი', 'His or her'], ['ცხოვრობს', 'Lives']],
    questions: [
      ['Who is Salome?', ['The writer’s sister', 'The writer’s friend', 'The writer’s teacher'], 1, 'ჩემი მეგობარი identifies her as the writer’s friend.'],
      ['How many brothers does Salome have?', ['None', 'Two', 'One'], 2, 'ერთი ძმა ჰყავს says she has one brother.'],
      ['Where does Salome’s brother live?', ['Tbilisi', 'Batumi', 'Gori'], 0, 'მისი ძმა თბილისში ცხოვრობს gives his city.'],
    ],
  }),
  passage({
    id: 'R05', lessonId: 'L03', title: 'Monday timetable', georgianTitle: 'ორშაბათის განრიგი', band: 'phrases',
    georgian: 'ორშაბათი\n09:00 — ქართული ენის ლექცია\n11:00 — კომპიუტერული მეცნიერების ლექცია\n14:00 — შეხვედრა ბიბლიოთეკაში',
    english: 'Monday\n09:00 — Georgian language lecture\n11:00 — Computer science lecture\n14:00 — Meeting in the library',
    glosses: [['ორშაბათი', 'Monday'], ['ლექცია', 'Lecture'], ['შეხვედრა', 'Meeting'], ['ბიბლიოთეკაში', 'In the library']],
    questions: [
      ['Which day does this timetable cover?', ['Monday', 'Tuesday', 'Sunday'], 0, 'ორშაბათი is Monday.'],
      ['What happens at 11:00?', ['A Georgian lecture', 'A library meeting', 'A computer science lecture'], 2, 'The 11:00 entry names computer science.'],
      ['Where is the 14:00 meeting?', ['A café', 'The library', 'The entrance'], 1, 'ბიბლიოთეკაში gives the meeting location.'],
    ],
  }),
  passage({
    id: 'R06', lessonId: 'L03', title: 'A day at university', georgianTitle: 'ერთი დღე უნივერსიტეტში', band: 'connected',
    georgian: 'მე ლუკა ვარ. კომპიუტერულ მეცნიერებას ვსწავლობ. დილით უნივერსიტეტში მივდივარ. ლექციის შემდეგ მეგობართან ერთად ყავას ვსვამ. საღამოს სახლში წიგნს ვკითხულობ.',
    english: 'I’m Luka. I study computer science. In the morning I go to university. After the lecture I drink coffee with a friend. In the evening I read a book at home.',
    glosses: [['ლექციის შემდეგ', 'After the lecture'], ['ერთად', 'Together'], ['სახლში', 'At home']],
    questions: [
      ['What does Luka study?', ['Music', 'Computer science', 'Medicine'], 1, 'კომპიუტერულ მეცნიერებას ვსწავლობ gives his field.'],
      ['Who joins Luka for coffee?', ['A friend', 'A teacher', 'His brother'], 0, 'მეგობართან ერთად means “with a friend”.'],
      ['When does Luka read at home?', ['Before university', 'During the lecture', 'In the evening'], 2, 'საღამოს gives the time as evening.'],
    ],
  }),
  passage({
    id: 'R07', lessonId: 'L04', title: 'A café menu', georgianTitle: 'კაფეს მენიუ', band: 'phrases',
    georgian: 'ყავა — 5 ლარი\nჩაი — 4 ლარი\nწყალი — 2 ლარი\nხაჭაპური — 9 ლარი',
    english: 'Coffee — 5 lari\nTea — 4 lari\nWater — 2 lari\nKhachapuri — 9 lari',
    glosses: [['ჩაი', 'Tea'], ['წყალი', 'Water'], ['ხაჭაპური', 'Georgian cheese bread']],
    questions: [
      ['Which drink costs four lari?', ['Coffee', 'Water', 'Tea'], 2, 'ჩაი is tea and its price is four lari.'],
      ['What is the cheapest menu item?', ['Water', 'Tea', 'Coffee'], 0, 'წყალი costs two lari.'],
      ['How much are one coffee and one khachapuri together?', ['Nine lari', 'Fourteen lari', 'Eleven lari'], 1, 'ყავა costs five lari and ხაჭაპური costs nine.'],
    ],
  }),
  passage({
    id: 'R08', lessonId: 'L04', title: 'To go, please', georgianTitle: 'თან წავიღებ', band: 'short',
    georgian: 'მომხმარებელი: ერთი ყავა, თუ შეიძლება.\nბარისტა: ყავა არ გვაქვს. ჩაი გინდათ?\nმომხმარებელი: კი, ერთი ჩაი. თან წავიღებ.',
    english: 'Customer: One coffee, please.\nBarista: We don’t have coffee. Would you like tea?\nCustomer: Yes, one tea. I’ll take it with me.',
    glosses: [['მომხმარებელი', 'Customer'], ['არ გვაქვს', 'We don’t have'], ['თან წავიღებ', 'I’ll take it with me']],
    questions: [
      ['What does the customer ask for first?', ['Tea', 'Coffee', 'Water'], 1, 'ერთი ყავა is the customer’s opening order.'],
      ['Why does the customer switch to tea?', ['Coffee is unavailable.', 'Tea is cheaper.', 'The barista dislikes coffee.'], 0, 'ყავა არ გვაქვს means the café does not have coffee.'],
      ['Where will the customer drink the tea?', ['In the café', 'With the barista', 'Away from the café'], 2, 'თან წავიღებ signals a takeaway.'],
    ],
  }),
  passage({
    id: 'R09', lessonId: 'L05', title: 'A room change', georgianTitle: 'აუდიტორია შეიცვალა', band: 'short',
    georgian: 'დღეს ლექცია მეორე სართულზეა. ახალი აუდიტორიაა 204. ლექცია ათ საათზე იწყება. შეხვედრა ბიბლიოთეკაშია, არა აუდიტორიაში.',
    english: 'Today’s lecture is on the second floor. The new classroom is 204. The lecture starts at ten. The meeting is in the library, not in the classroom.',
    glosses: [['მეორე სართულზე', 'On the second floor'], ['აუდიტორია', 'Classroom'], ['იწყება', 'Starts']],
    questions: [
      ['Which room should you use for the lecture?', ['104', '204', 'Library'], 1, 'The notice gives 204 as the new classroom.'],
      ['When does the lecture start?', ['Nine o’clock', 'Eleven o’clock', 'Ten o’clock'], 2, 'ათ საათზე means at ten.'],
      ['Where is the meeting?', ['The library', 'Room 204', 'The café'], 0, 'შეხვედრა ბიბლიოთეკაშია places the meeting in the library.'],
    ],
  }),
  passage({
    id: 'R10', lessonId: 'L05', title: 'Library hours', georgianTitle: 'ბიბლიოთეკის სამუშაო საათები', band: 'phrases',
    georgian: 'ბიბლიოთეკა\nორშაბათი–პარასკევი: 09:00–18:00\nშაბათი: 10:00–14:00\nკვირა: დაკეტილია\nშესასვლელი პირველ სართულზეა.',
    english: 'Library\nMonday–Friday: 09:00–18:00\nSaturday: 10:00–14:00\nSunday: Closed\nThe entrance is on the first floor.',
    glosses: [['შაბათი', 'Saturday'], ['დაკეტილია', 'Is closed'], ['პირველ სართულზე', 'On the first floor']],
    questions: [
      ['What time does the library close on Saturday?', ['14:00', '18:00', '10:00'], 0, 'The Saturday hours end at 14:00.'],
      ['On which day is it closed?', ['Saturday', 'Friday', 'Sunday'], 2, 'კვირა is Sunday and the sign says დაკეტილია.'],
      ['Where is the entrance?', ['Second floor', 'First floor', 'Beside the station'], 1, 'პირველ სართულზე means “on the first floor”.'],
    ],
  }),
  passage({
    id: 'R11', lessonId: 'L06', title: 'Street signs', georgianTitle: 'ქუჩის ნიშნები', band: 'phrases',
    georgian: 'მეტრო — პირდაპირ\nბიბლიოთეკა — მარჯვნივ\nპარკი — მარცხნივ\nგასასვლელი — პირდაპირ და მერე მარცხნივ',
    english: 'Metro — straight ahead\nLibrary — to the right\nPark — to the left\nExit — straight ahead and then left',
    glosses: [['პირდაპირ', 'Straight ahead'], ['მარცხნივ', 'Left'], ['გასასვლელი', 'Exit']],
    questions: [
      ['Which place is straight ahead with no turn?', ['The metro', 'The exit', 'The library'], 0, 'The metro line ends with პირდაპირ alone.'],
      ['Where should you turn for the library?', ['Left', 'Right', 'At the exit'], 1, 'მარჯვნივ means “to the right”.'],
      ['What do the exit signs tell you to do after going straight?', ['Keep walking straight', 'Turn right', 'Turn left'], 2, 'და მერე მარცხნივ means “and then left”.'],
    ],
  }),
  passage({
    id: 'R12', lessonId: 'L06', title: 'Directions from a friend', georgianTitle: 'მეგობრის მითითებები', band: 'connected',
    georgian: 'მეტროდან პირდაპირ წადი. მერე პირველ ქუჩაზე მარჯვნივ შეუხვიე. მარცხნივ აფთიაქია. კაფე აფთიაქთან არის. მე კაფეში ვარ.',
    english: 'From the metro, go straight. Then turn right at the first street. There is a pharmacy on the left. The café is by the pharmacy. I’m in the café.',
    glosses: [['მეტროდან', 'From the metro'], ['პირველ ქუჩაზე', 'At the first street'], ['აფთიაქი', 'Pharmacy']],
    questions: [
      ['Where do the directions begin?', ['At the café', 'At the metro', 'At the pharmacy'], 1, 'The instructions start with მეტროდან.'],
      ['Which way do you turn at the first street?', ['Right', 'Left', 'There is no turn.'], 0, 'The phrase uses მარჯვნივ after the first street.'],
      ['Where is the writer waiting?', ['In the metro', 'At the pharmacy', 'In the café'], 2, 'მე კაფეში ვარ means “I’m in the café”.'],
    ],
  }),
  passage({
    id: 'R13', lessonId: 'L07', title: 'Taxi pickup message', georgianTitle: 'შეტყობინება მძღოლს', band: 'short',
    georgian: 'გამარჯობა! მთავარ შესასვლელთან ვარ. შავი ჩანთა მაქვს. უნივერსიტეტამდე მივდივარ. გთხოვთ, აქ გამიჩერეთ.',
    english: 'Hello! I’m at the main entrance. I have a black bag. I’m going to the university. Please stop here.',
    glosses: [['მთავარ შესასვლელთან', 'By the main entrance'], ['შავი ჩანთა', 'Black bag'], ['გთხოვთ', 'Please']],
    questions: [
      ['Where is the passenger?', ['By the side entrance', 'By the main entrance', 'At the metro'], 1, 'მთავარ შესასვლელთან gives the main entrance.'],
      ['What can help the driver recognize the passenger?', ['A black bag', 'A red jacket', 'A white umbrella'], 0, 'The passenger says შავი ჩანთა მაქვს.'],
      ['Where is the passenger going?', ['The pharmacy', 'The station', 'The university'], 2, 'უნივერსიტეტამდე is the destination.'],
    ],
  }),
  passage({
    id: 'R14', lessonId: 'L07', title: 'Which entrance?', georgianTitle: 'რომელი შესასვლელი?', band: 'short',
    georgian: 'მძღოლი: სკოლის შესასვლელთან ხართ?\nმგზავრი: არა, უნივერსიტეტის მთავარ შესასვლელთან ვარ.\nმძღოლი: გასაგებია. ორ წუთში მოვალ.',
    english: 'Driver: Are you at the school entrance?\nPassenger: No, I’m at the main university entrance.\nDriver: Understood. I’ll be there in two minutes.',
    glosses: [['მძღოლი', 'Driver'], ['მგზავრი', 'Passenger'], ['ორ წუთში', 'In two minutes']],
    questions: [
      ['Which entrance does the driver first mention?', ['The library entrance', 'The school entrance', 'The university entrance'], 1, 'სკოლის შესასვლელი is the school entrance.'],
      ['Where is the passenger actually waiting?', ['The main university entrance', 'The school entrance', 'The side entrance'], 0, 'The passenger explains that they are by the main university entrance.'],
      ['When will the driver arrive?', ['In ten minutes', 'In twenty minutes', 'In two minutes'], 2, 'ორ წუთში means in two minutes.'],
    ],
  }),
  passage({
    id: 'R15', lessonId: 'L08', title: 'A contact card', georgianTitle: 'საკონტაქტო ბარათი', band: 'phrases',
    georgian: 'სახელი: ანა\nნომრის ბოლო ციფრი: ექვსი\nდამიკავშირდი საღამოს. მესიჯი მომწერე, თუ შეიძლება.',
    english: 'Name: Ana\nLast digit of the number: six\nContact me in the evening. Message me, please.',
    glosses: [['ბოლო ციფრი', 'Last digit'], ['დამიკავშირდი', 'Contact me'], ['მესიჯი', 'Message']],
    questions: [
      ['Whose card is this?', ['Nino’s', 'Giorgi’s', 'Ana’s'], 2, 'The name field says ანა.'],
      ['What is the last digit?', ['Six', 'Five', 'Seven'], 0, 'ექვსი is six.'],
      ['When does the person ask you to contact them?', ['During class', 'In the evening', 'In the morning'], 1, 'საღამოს is the evening.'],
    ],
  }),
  passage({
    id: 'R16', lessonId: 'L08', title: 'A study group message', georgianTitle: 'სასწავლო ჯგუფის შეტყობინება', band: 'connected',
    georgian: 'დღეს ჯგუფი ბიბლიოთეკაში იკრიბება. შეხვედრა ხუთ საათზეა. თუ ვერ მოხვალ, სალომეს მისწერე. მისი ნომრის ბოლო ციფრი ხუთია და არა ექვსი.',
    english: 'Today the group meets in the library. The meeting is at five. If you cannot come, write to Salome. The last digit of her number is five, not six.',
    glosses: [['იკრიბება', 'Meets or gathers'], ['ვერ მოხვალ', 'You cannot come'], ['მისწერე', 'Write to them']],
    questions: [
      ['Where will the group meet?', ['The library', 'A café', 'The park'], 0, 'ბიბლიოთეკაში places the meeting in the library.'],
      ['Whom should you contact if you cannot come?', ['Ana', 'Luka', 'Salome'], 2, 'The instruction says სალომეს მისწერე.'],
      ['Which last digit is correct?', ['Six', 'Five', 'Four'], 1, 'ხუთია და არა ექვსი corrects the number to five.'],
    ],
  }),
  passage({
    id: 'R17', lessonId: 'L09', title: 'Market prices', georgianTitle: 'ფასები ბაზარში', band: 'phrases',
    georgian: 'ვაშლი — 3 ლარი კილოგრამი\nმსხალი — 5 ლარი კილოგრამი\nპური — 2 ლარი\nშავი ჩანთა — 15 ლარი',
    english: 'Apples — 3 lari per kilogram\nPears — 5 lari per kilogram\nBread — 2 lari\nBlack bag — 15 lari',
    glosses: [['მსხალი', 'Pear'], ['კილოგრამი', 'Kilogram'], ['პური', 'Bread']],
    questions: [
      ['Which fruit is cheaper by the kilogram?', ['Pears', 'Apples', 'They cost the same.'], 1, 'Apples cost three lari per kilogram and pears cost five.'],
      ['What costs two lari?', ['Bread', 'A bag', 'Apples'], 0, 'პური is bread and is listed at two lari.'],
      ['What color is the bag?', ['Blue', 'White', 'Black'], 2, 'შავი means “black”.'],
    ],
  }),
  passage({
    id: 'R18', lessonId: 'L09', title: 'A cheaper bag', georgianTitle: 'უფრო იაფი ჩანთა', band: 'connected',
    georgian: 'ნინო ლურჯ ჩანთას ეძებს. ლურჯი ჩანთა ორმოცი ლარი ღირს. შავი ჩანთა უფრო იაფია და ოცდაათი ლარი ღირს. ნინო შავ ჩანთას ყიდულობს.',
    english: 'Nino is looking for a blue bag. The blue bag costs forty lari. The black bag is cheaper and costs thirty lari. Nino buys the black bag.',
    glosses: [['ლურჯი', 'Blue'], ['ეძებს', 'Is looking for'], ['ყიდულობს', 'Buys']],
    questions: [
      ['Which color does Nino look for first?', ['Black', 'Blue', 'White'], 1, 'The first sentence says ლურჯ ჩანთას ეძებს.'],
      ['How much is the blue bag?', ['Thirty lari', 'Twenty lari', 'Forty lari'], 2, 'ორმოცი is forty.'],
      ['Which bag does Nino buy?', ['The black bag', 'The blue bag', 'Neither bag'], 0, 'შავ ჩანთას ყიდულობს names the bag she buys.'],
    ],
  }),
  passage({
    id: 'R19', lessonId: 'L10', title: 'An invitation', georgianTitle: 'მოწვევა', band: 'connected',
    georgian: 'გამარჯობა, გიორგი! შაბათს სამ საათზე თავისუფალი ხარ? პარკში შევხვდეთ? ნინოც მოვა. მერე კაფეში წავიდეთ.',
    english: 'Hi, Giorgi! Are you free on Saturday at three? Shall we meet in the park? Nino will come too. Then let’s go to a café.',
    glosses: [['თავისუფალი ხარ?', 'Are you free?'], ['ნინოც', 'Nino too'], ['წავიდეთ', 'Let’s go']],
    questions: [
      ['When is the invitation for?', ['Saturday at three', 'Sunday at three', 'Saturday at five'], 0, 'შაბათს სამ საათზე gives Saturday at three.'],
      ['Who else is coming?', ['Ana', 'Nino', 'Luka'], 1, 'ნინოც მოვა means “Nino will come too”.'],
      ['Where do they plan to go after meeting?', ['The metro', 'The library', 'A café'], 2, 'მერე კაფეში წავიდეთ proposes the café afterward.'],
    ],
  }),
  passage({
    id: 'R20', lessonId: 'L10', title: 'Rain changes the plan', georgianTitle: 'წვიმა და ახალი გეგმა', band: 'connected',
    georgian: 'ხვალ ალბათ იწვიმებს. პარკში აღარ შევხვდეთ. კაფეში შევხვდეთ, უნივერსიტეტთან. დრო იგივეა — სამ საათზე. შემოსასვლელთან დაგელოდები.',
    english: 'It’ll probably rain tomorrow. Let’s move our meeting from the park. Let’s meet in the café, near the university. The time is the same — three o’clock. I’ll wait for you by the entrance.',
    glosses: [['ალბათ', 'Probably'], ['იგივეა', 'Is the same'], ['დაგელოდები', 'I’ll wait for you']],
    questions: [
      ['Why has the plan changed?', ['The university is closed.', 'It will probably rain.', 'The friend has a lecture.'], 1, 'ხვალ ალბათ იწვიმებს explains the expected rain.'],
      ['Where is the new meeting place?', ['The café near the university', 'The park', 'The library'], 0, 'The message proposes the café near the university.'],
      ['What remains the same?', ['The meeting place', 'The weather', 'The meeting time'], 2, 'დრო იგივეა says the time remains the same.'],
    ],
  }),
];
