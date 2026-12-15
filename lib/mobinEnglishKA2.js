// Fixed order and IDs keep resumed rounds and corrections stable across devices.
const gap = (prompt, answer, explain, ...accept) => ({ prompt, answer, explain, accept, sentence: true })
const pick = (prompt, answer, distractors, explain) => ({ prompt, answer, distractors, explain })
function set(key, title, description, rows, kind = 'practice') {
  const id = 'ka2-' + key
  return { id, title, description, kind, questions: rows.map(({ distractors, ...q }, i) => {
    const options = distractors?.slice()
    options?.splice(([2,0,3,1,1,3,0,2,3,0][i] + key.length) % 4, 0, q.answer)
    return { ...q, options, id: id + '-' + (i+1), group: title + ' · ' + (i < 5 && kind !== 'test' ? 'Mittel' : 'Schwer') }
  }) }
}
const trip = `On Saturday, Lily and Dad have £36 for tickets. The boat trip costs £12 each and the tower costs £9 each. They choose the boat because Dad wants to take photos from the river. They can visit the free garden afterwards. Their boat leaves at 11.15 and passengers must arrive a quarter of an hour early. The walk from the station takes ten minutes. Lily wants to buy a sandwich first, so they plan to leave the station at 10.40.`
const note = `Hi Ben, our class is making a guide to London. I was going to write about the zoo, but Jo has already picked it. So I’m going to interview a guard at the Tower instead. He can only meet me on Thursday, a day before we have to hand in our work. Could you send me your Tower photos by Wednesday? Please leave out the one with my little brother in it. Mum doesn’t want it in the guide. Thanks, Ava`
const read = (text, rows) => rows.map(q => ({...q, text}))
const reading = set('read','Reading','Zwei London-Texte · Zeiten, Gründe und Hinweise im Text',[
  ...read(trip,[
    pick('Why do they choose the boat?', 'Dad wants pictures from the water.', ['The tower is closed.','The boat is cheaper.','The garden costs too much.'],'„because“ leitet den Grund ein. Dad möchte vom Fluss aus fotografieren.'),
    pick('What can they visit without spending any more money?', 'The garden', ['The tower','The boat','The sandwich shop'],'„Free“ bedeutet hier kostenlos.'),
    gap('How much money is left after both boat tickets? Write the number only.', '12','Zwei Karten kosten zusammen £24. Von £36 bleiben £12 übrig.'),
    pick('When must they be at the boat at the latest?', '11.00',['10.45','11.15','11.05'],'A quarter of an hour sind 15 Minuten. Ziehe sie von 11.15 Uhr ab.'),
    pick('How long can they spend buying food if they leave as planned?', '10 minutes',['5 minutes','15 minutes','20 minutes'],'Von 10.40 bis 11.00 bleiben 20 Minuten. Der Fußweg dauert davon zehn.'),
  ]),
  ...read(note,[
    pick('Which plan has Ava changed?', 'Her topic for the guide',['The day the guide is due','The time of the interview','The person taking the photos'],'„Instead“ zeigt den Wechsel vom Zoo zum Tower.'),
    gap('On which day is the work due? Write the weekday.', 'Friday','Thursday liegt einen Tag vor dem Abgabetermin.'),
    pick('What does “it” in “Jo has already picked it” refer to?', 'The zoo',['The guide','The interview','The Tower'],'Jo hat Avas ursprüngliches Thema gewählt.'),
    pick('Which action would follow both of Ava’s instructions?', 'Send only Tower pictures without her brother on Tuesday.', ['Send all the pictures on Monday.','Send the Tower pictures without him on Friday.','Send only zoo pictures on Wednesday.'],'„By Wednesday“ heißt spätestens Mittwoch. Das Bild mit dem Bruder soll fehlen.'),
    pick('Which statement is supported by the message?', 'Ava needs the pictures before meeting the guard.', ['Ben has to interview the guard.','Mum dislikes every Tower photo.','Jo is going to write about a guard.'],'Die Bilder sollen bis Mittwoch da sein, das Gespräch ist erst am Donnerstag.'),
  ])
])
const future = set('future','Going to-future','Pläne und Vorhersagen · Fragen, Verneinung und Kurzantworten',[
  pick('Mia and I ___ the Crown Jewels tomorrow.', 'are going to see',['am going to see','are going to seeing','is going to see'],'Mia and I = we. Nach are going to steht die Grundform see.'),
  gap('I ___ (take) the train tomorrow. Use going to.', 'am going to take','Zu I gehört am. Danach folgen going to und die Grundform.',"’m going to take"),
  pick('Look at those dark clouds! What is the most likely prediction?', 'It is going to rain.',['It was going to rain yesterday.','It is going to raining.','It are going to rain.'],'Die Wolken sind ein sichtbares Anzeichen für die Zukunft.'),
  gap('Dad ___ (not / drive) today. Use going to.', 'is not going to drive','Not steht hinter is, nicht hinter going.',"isn’t going to drive","’s not going to drive"),
  pick('Are you and Tom going to stay here? Give a negative short answer.', 'No, we aren’t.',['No, we don’t.','No, I am not.','No, they aren’t.'],'Du antwortest für dich und Tom mit we und dem Hilfsverb are.'),
  gap('Where ___ (your cousins / stay) tonight? Use going to.', 'are your cousins going to stay','Nach where folgt are vor dem Subjekt your cousins.'),
  gap('Who ___ (carry) the bags? Ask about the person doing it. Use going to.', 'is going to carry','Who ist selbst das Subjekt. Dahinter steht is going to carry.'),
  pick('Which question fits “By train”?', 'How are they going to get there?', ['Where are they going to get the train?','How they are going to get there?','When are they going to leave?'],'How fragt nach dem Verkehrsmittel. Are steht vor they.'),
  gap('Make a question with going to. Use these words in order: your dad / be / at home', 'Is your dad going to be at home?','Is eröffnet die Frage. Das zweite be ist das Vollverb und bleibt in der Grundform.'),
  gap('Rewrite in the negative: We are going to change trains at Victoria.', 'We are not going to change trains at Victoria.','Nur das Hilfsverb wird verneint. Change bleibt unverändert.',"We aren’t going to change trains at Victoria.","We’re not going to change trains at Victoria.")
])
const compare = set('compare','Comparisons','Adjektive im Satz · -er, -est, more, most und Sonderformen',[
  gap('We need an ___ (early) bus than this one.', 'earlier','Konsonant + y wird vor -er zu i. Than zeigt den Vergleich.'),
  pick('Which is ___ (big) park in the city?', 'the biggest',['the bigest','bigger','the most big'],'Big verdoppelt das g. Für die höchste Stufe brauchst du hier the.'),
  gap('The view today is ___ (good) than yesterday.', 'better','Good wird unregelmäßig gesteigert, good → better → best.'),
  pick('The boat is not as ___ as the cab.', 'expensive',['more expensive','most expensive','expensiver'],'Zwischen as und as steht die Grundform.'),
  gap('Of all the guides, Pat is ___ (strict). Include the article.', 'the strictest','Of all verlangt den Superlativ. An strict hängst du -est an.'),
  gap('That was ___ (bad) journey of the year. Include the article.', 'the worst','Bad → worse → the worst. Die ganze Gruppe ist hier das Jahr.'),
  pick('I felt ___ before the second interview than before the first.', 'more nervous',['nervouser','the most nervous','more nervouser'],'Nervous bildet den Vergleich mit more. Than vergleicht zwei Situationen.'),
  gap('This is the ___ (beautiful) photo in our guide.', 'most beautiful','The steht schon da. Beautiful braucht im Superlativ most.'),
  gap('The second puzzle was ___ (simple) than the first.', 'simpler','Simple endet auf e, deshalb reicht -r. More simple ist ebenfalls möglich.','more simple'),
  gap('Of the three bags, this one is ___ (heavy). Include the article.', 'the heaviest','Drei Taschen bilden die Gruppe. Aus heavy wird heaviest, mit i statt y.')
])
const map = q => ({ ...q, map: true })
const directions = set('route','Getting around','Stadtplan lesen · Wege erklären und mit der Tube fahren',[
  pick('You know the way but want to know the distance. What do you ask?', 'How far is it?', ['How long does it take?','How do I get there?','How often does it run?'],'Far fragt nach Entfernung, long nach Dauer und often nach Häufigkeit.'),
  gap('Turn left ___ King Street. Use the preposition for entering a street.', 'into','Into beschreibt die Bewegung in die neue Straße hinein.','onto'),
  pick('The bakery is on the other side of the road, facing the bank. It is ___ the bank.', 'opposite',['next to','behind','inside'],'Opposite heißt direkt gegenüber. Next to wäre auf derselben Seite daneben.'),
  gap('Take the Central line towards the east. Complete with one word: Take the Central line ___.','eastbound','Die Endung -bound gibt die Fahrtrichtung an.'),
  pick('Your train stops at Victoria. You need to leave it there. What do you do?', 'Get off at Victoria.', ['Get on at Victoria.','Walk past Victoria.','Stay on until the next stop.'],'Get off heißt aussteigen, get on einsteigen.'),
  map(pick('Start at the bank. Walk east past the mall. Where do you arrive?', 'The bakery',['The school','The park','The hospital'],'Osten liegt rechts. In der unteren Reihe folgt auf die Mall die Bäckerei.')),
  map(gap('Start at the mall facing north. Turn left and walk one block. Write the place without “the”.', 'bank','Wenn du nach Norden blickst, liegt Westen links. Links von der Mall ist die Bank.')),
  map(pick('Start at the school facing west. Walk one block, turn left and walk another block.', 'The mall',['The bank','The park','The bakery'],'Erst nach Westen zum Park, dann von dort nach Süden zur Mall.')),
  map(pick('You face south at the park. Which way takes you straight to the hospital?', 'Turn right and walk one block.', ['Turn left and walk one block.','Go straight on for one block.','Turn around and walk one block.'],'Beim Blick nach Süden liegt Westen rechts von dir.')),
  map(gap('Start at the bakery. Go north one block and west two blocks. Name the final place without “the”.', 'hospital','Über der Bäckerei liegt die Schule. Über den Park geht es zwei Felder nach Westen zum Krankenhaus.'))
])
const mail = set('mail','Writing an email','Mimi antworten · Aufbau, Zeitangaben und höfliche Rückfragen',[
  pick('Which order matches the five parts on your worksheet?', 'Greeting → Beginning → Main part → Ending → Closing',['Greeting → Main part → Beginning → Closing → Ending','Beginning → Greeting → Main part → Ending → Closing','Greeting → Beginning → Ending → Main part → Closing'],'Erst begrüßen und einleiten, dann antworten. Zum Schluss kommen Schlusssatz und Grußformel.'),
  pick('Which line belongs immediately after “Hi Mimi,” as a friendly beginning?', 'Thanks for your email. How are you?', ['See you soon,','Write back soon!','Yours sincerely,'],'Bedanke dich und frage nach Mimi, bevor du über den Club schreibst.'),
  gap('We meet ___ Mondays ___ 1 pm. Type both prepositions separated by a space.', 'on at','On steht vor Wochentagen und at vor Uhrzeiten.','on, at'),
  pick('Which sentence says that talking is forbidden?', 'We aren’t allowed to talk.', ['We don’t have to talk.','We aren’t going to talk.','We don’t like talking.'],'Not allowed heißt verboten. Don’t have to bedeutet nur, dass man nicht muss.'),
  gap('Complete the phrase: We listen ___ music while we read.', 'to','Listen braucht vor dem Objekt die Präposition to.'),
  pick('Mimi asks when and where you meet and what you do. Which answer covers everything?', 'We read in room 4 on Mondays from 1 to 2 pm.', ['We read with Mrs Monter on Mondays.','We meet in room 4 at 1 pm every Monday.','We read in room 4 with our teacher.'],'Nur die vollständige Antwort enthält Tag, Zeit, Ort und Tätigkeit.'),
  pick('Choose the correct indirect question.', 'You want to know which club I like best.', ['You want to know which club do I like best.','You want to know which club like I best.','You want know which club I like best.'],'In der indirekten Frage steht I vor like. Do fällt weg.'),
  gap('Put in order: club / do / like / best / Which / you', 'Which club do you like best?','Direkte Frage mit which club + do + you + like + best.'),
  pick('Which ending invites a reply and is followed by a closing?', 'I hope to hear from you soon! Bye, Mobin', ['Hi Mimi, thanks for writing!','Bye, Mobin. We meet on Monday.','Dear Mimi, which club do you like?'],'Der Wunsch nach einer Antwort gehört vor die Grußformel und den Namen.'),
  gap('Complete the ending using all four words: soon / as / as / you. Write back ___ can!', 'as soon as you','As soon as you can bedeutet so bald du kannst.')
])
const a = set('exam-a','Probetest A','Ein Ausflug an die Themse · alle Themen gemischt',[
  ...read('Our bus was due at the station at ten, but it arrived twenty minutes late. The guided walk started at half past ten. We reached the meeting point five minutes before it started. Sam missed the start because he went back for his camera.',[
    pick('How long did it take the group to reach the meeting point after the bus arrived?', 'Five minutes',['Ten minutes','Twenty minutes','Half an hour'],'Der Bus kam um 10.20 Uhr. Die Gruppe war um 10.25 Uhr am Treffpunkt.'),
    gap('Which item made Sam go back? Copy one noun.', 'camera','„Went back for“ zeigt, was Sam noch holen wollte.'),
    pick('Which statement is true?', 'The group arrived on time despite the delay.', ['Sam arrived first.','The walk started at ten.','The bus was early.'],'Die Gruppe war fünf Minuten vor Beginn da, obwohl der Bus verspätet war.')
  ]),
  gap('When ___ (the walk / end)? Use going to.', 'is the walk going to end','The walk steht im Singular. Setze is vor das Subjekt.'),
  pick('Is Sam going to join us? Give a positive short answer.', 'Yes, he is.', ['Yes, he’s.','Yes, he does.','Yes, Sam going to.'],'Am Ende einer positiven Kurzantwort wird is nicht verkürzt.'),
  gap('Walking is ___ (relaxing) than driving.', 'more relaxing','Than verlangt einen Vergleich. Relaxing wird mit more gesteigert.'),
  gap('It is the ___ (hot) day this month.', 'hottest','Hot verdoppelt das t vor -est. The steht schon im Satz.'),
  map(pick('From the hospital, walk east one block, then south. What is on your left as you arrive at the mall?', 'The bakery',['The bank','The school','The park'],'Du schaust nach Süden. Links ist deshalb Osten, wo die Bäckerei liegt.')),
  gap('Walk ___ the bank without stopping. Use the word meaning “vorbei an”.', 'past','Past beschreibt den Weg an einem Ort vorbei. Passed ist eine Verbform.'),
  pick('Mimi asks about your plans. Which sentence answers her in the going to-future?', 'I’m going to take a boat trip.', ['I took a boat trip.','I’m going take a boat trip.','I’m going to taking a boat trip.'],'Auf am going to folgt die Grundform take.')
], 'test')
const b = set('exam-b','Probetest B','Ein neuer Club in London · Transferaufgaben',[
  ...read('On wet Fridays the photo club meets in the library instead of the park. This Friday the forecast says rain. Bring a pencil, but leave your camera at home. In pairs, you are going to draw a map for new pupils. The best map will appear in the school magazine.',[
    pick('Where should you go if the forecast is right?', 'To the library',['To the park','To the magazine office','To the station'],'Bei Regen ersetzt die Bibliothek den Park.'),
    gap('Who will use the maps? Copy two words from the text.', 'new pupils','For new pupils bezeichnet die Zielgruppe.'),
    pick('What is each pair expected to do?', 'Draw one map together.', ['Take photos of the library.','Publish a magazine.','Bring two cameras.'],'In pairs bedeutet zu zweit. Die Aufgabe lautet, eine Karte zu zeichnen.')
  ]),
  gap('My partner and I ___ (not / bring) cameras. Use going to.', 'are not going to bring','My partner and I entspricht we. Die Verneinung lautet are not.',"aren’t going to bring","’re not going to bring"),
  gap('Ask with going to: Which map / they / choose', 'Which map are they going to choose?','Nach dem Frageausdruck which map steht are vor they.'),
  pick('Our map is easier to read ___ theirs, but not ___ colourful as theirs.', 'than / as',['then / as','as / than','than / more'],'Easier than vergleicht. Not as colourful as enthält die Grundform.'),
  gap('This is ___ (interesting) project of all. Include the article.', 'the most interesting','Of all steht für die Höchststufe. Interesting braucht most.'),
  map(gap('From the bank go north, then east one block. Where are you? Omit “the”.','park','Erst zum Krankenhaus, dann nach Osten zum Park.')),
  pick('You need a different train to finish your journey. What must you do?', 'Change trains',['Cross the street','Miss the train','Stay on the same train'],'Change trains bedeutet umsteigen.'),
  gap('Use all the words to ask Mimi a question: going / you / What / to / are / draw', 'What are you going to draw?','What + are + you + going to + Grundform. Eine Rückfrage bezieht Mimi ein.')
], 'test')
export const KA2_MODES = [reading, future, compare, directions, mail, a, b]

export const WRITING = [
  {
    id: 'ka2-letter', title: 'Eine E-Mail an Mimi',
    task: 'Stelle Mimi deinen Lieblingsclub vor. Nenne Tag, Uhrzeit, Ort und Aktivitäten. Stelle ihr eine Frage.',
    notes: 'Reading Club · Mondays, 1–2 pm · room 4 · Mrs Monter · choose a book · music · no talking · nickname “Lesemäuse”',
    model: 'Hi Mimi,\nThanks for your email! How are you? You want to know which club I like best.\nMy favourite club is the Reading Club. We meet on Mondays from 1 to 2 pm in room 4 with Mrs Monter. We choose our own books and listen to music while we read. We aren’t allowed to talk. We call ourselves the Lesemäuse. That means “reading mice”. Which club do you like best?\nI hope to hear from you soon!\nBye,\nMobin',
    check: 'Begrüßung und Einleitung · alle Angaben im Hauptteil · Rückfrage · Schlusssatz · Gruß mit Name'
  },
  {
    id: 'ka2-guide', title: 'Wegbeschreibung in London', map: true,
    task: 'Schreibe Ben eine kurze Nachricht. Er steht an der Bank und schaut nach Norden. Führe ihn über die Mall zur Schule. Beschreibe danach euren Plan mit going to.',
    notes: 'Start at the bank · pass the mall · turn at the bakery · meet at school · visit the park together',
    model: 'Hi Ben,\nTurn right at the bank and walk straight ahead past the mall. Turn left at the bakery. Walk one block north to the school. I’m going to meet you there. Then we’re going to visit the park together.\nSee you soon,\nMobin',
    check: 'Start und Blickrichtung · rechts und links · Orientierungspunkte · Ziel · am/are going to + Grundform'
  }
]
