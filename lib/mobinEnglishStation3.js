// Blue entries in Station 3, in page order. The extra forms on the same
// entries (became, cut, gentlemen and woke up) are practised in context.
const words = [
  ['dark', 'dunkel', ['darc', 'daark', 'darck'], 'The lights went out and the room became ___.'],
  ['spooky', 'gespenstisch', ['spoky', 'spookey', 'spouky'], 'The strange noises made the story sound ___.'],
  ['spot', 'Fleck, Stelle oder Ort', ['spott', 'spat', 'spote'], 'We picked a quiet ___ for our picnic.'],
  ['ghost', 'Geist', ['gost', 'ghoast', 'goast'], 'In the story, a ___ walks through closed doors.'],
  ['blood', 'Blut', ['blod', 'blud', 'bload'], 'The small cut left a drop of ___ on the paper.'],
  ['haunted', 'von Geistern heimgesucht', ['hounted', 'hauntet', 'hauntid'], 'People say the old house is ___ by a ghost.'],
  ['die', 'sterben', ['dye', 'dai', 'deih'], 'The plant will ___ without water.'],
  ['kill', 'töten', ['kil', 'kile', 'kille'], 'A strong frost can ___ young plants.'],
  ['death', 'Tod', ['deaf', 'deth', 'deat'], 'The story begins with the ___ of a king.'],
  ['murder', 'Mord', ['murderr', 'murdor', 'murdur'], 'The detective tries to solve a ___ in the novel.'],
  ['become', 'werden', ['beecome', 'becaume', 'becom'], 'She hopes to ___ an actor one day.'],
  ['king', 'König', ['cing', 'kingg', 'keeng'], 'In the play, the prince will become ___.'],
  ['prison', 'Gefängnis', ['prisson', 'prizon', 'prisen'], 'The old building was once a ___ with locked cells.'],
  ['queen', 'Königin', ['quean', 'qeen', 'quene'], 'In the story, the ___ rules the country.'],
  ['cut off', 'abschneiden, abtrennen', ['cut of', 'cutt off', 'cutoff'], 'Use scissors to ___ the loose thread.'],
  ['pub', 'Kneipe, Gasthaus', ['pab', 'pup', 'pubb'], 'They stopped at a ___ to have lunch.'],
  ['gentleman', 'Gentleman, feiner Herr', ['gentelman', 'gentlemen', 'gentilman'], 'The polite man acted like a real ___.'],
  ['wake up', 'aufwachen, aufwecken', ['wakeup', 'waik up', 'wake of'], 'On school days I usually ___ at seven.'],
  ['night', 'Nacht', ['knight', 'nite', 'nigth'], 'After sunset it was a cold, clear ___.'],
  ['victim', 'Opfer', ['victum', 'viktim', 'victime'], 'The officer spoke to the ___ of the theft.'],
  ['Victorian', 'viktorianisch', ['Victoriaan', 'Victorien', 'Victoran'], 'The museum displays clothes from the ___ era.'],
  ['terrible', 'schrecklich, schlimm', ['terribel', 'terible', 'terribble'], 'The journey was ___ because we missed the last train.'],
]

const advanced = [
  ['became', 'werden · Simple Past', ['become', 'beecome', 'becaime'], 'In the play, the prince ___ king last year.'],
  ['gentlemen', 'Gentleman im Plural', ['gentlemans', 'gentelman', 'gentleman'], 'Ladies and ___, please take your seats.'],
  ['woke up', 'aufwachen · Simple Past', ['wake up', 'waked up', 'wokeup'], 'Yesterday I ___ long before the alarm rang.'],
  ['cut', 'schneiden · Simple Past', ['cutted', 'cutt', 'cuted'], 'Yesterday she ___ the paper into four pieces.'],
  ['death', 'Tod · Nomen', ['die', 'died', 'deth'], 'Which noun completes the phrase “after his ___”?'],
  ['die', 'sterben · Grundform', ['death', 'died', 'dye'], 'These flowers might ___ in the cold.'],
  ['haunted', 'von Geistern heimgesucht', ['hounted', 'hauntet', 'hauntid'], 'Choose the correct spelling for “a ___ castle”.'],
  ['Victorian', 'viktorianisch · Epochenname', ['victorian', 'Victorien', 'Victoreaen'], 'Which spelling is correct in “a ___ house”?'],
]

const spellingTips = {
  spooky: 'Schreibe oo und am Ende ein y.',
  blood: 'Blut schreibt man mit oo, obwohl es hier nicht wie in spooky klingt.',
  ghost: 'Das h steht direkt hinter g.',
  haunted: 'Nach h steht au. Die Endung ist -ed.',
  death: 'Death ist das Nomen „Tod“. Das Verb „sterben“ heißt die.',
  prison: 'Prison hat ein s und endet auf -on.',
  queen: 'Schreibe qu und danach ee.',
  'cut off': 'Zwei Wörter. Off hat zwei f.',
  gentleman: 'Singular: gentleman. Plural: gentlemen.',
  gentlemen: 'Im Plural ändert sich -man zu -men.',
  'wake up': 'Zwei Wörter. Die Vergangenheitsform lautet woke up.',
  'woke up': 'Im Simple Past ändert sich wake zu woke. Up bleibt ein eigenes Wort.',
  night: 'Die Buchstaben gh sind stumm. Knight bedeutet „Ritter“.',
  victim: 'Schreibe victim mit c und mit i in beiden Silben.',
  Victorian: 'Victorian beginnt im Englischen mit einem großen V.',
  terrible: 'Zwei r, ein b. Die Endung lautet -ible.',
  became: 'Become ist die Grundform; became ist Simple Past.',
  cut: 'Die Grundform und das Simple Past lauten beide cut.',
}

function item([answer, meaning, distractors, context], i, kind) {
  const prompt = kind === 'exam' ? context : kind === 'context' || kind === 'typed' && i >= 8
    ? context + ' · ' + meaning
    : kind === 'typed' ? `Schreibe auf Englisch: ${meaning}.` : `Welche Schreibweise passt zu „${meaning}“?`
  const wrong = kind === 'typed' ? [] : [...distractors]
  wrong.splice((i * 3 + Math.floor(i / 4)) % 4, 0, answer)
  let accept = []
  if (kind === 'typed' && i < 8 && ['cut off', 'wake up', 'die', 'become'].includes(answer)) accept = ['to ' + answer]
  return {id: `${kind}-${i + 1}`, group: 'Station 3', prompt, answer, accept,
    ...(kind !== 'typed' && {options: wrong}),
    caseSensitive: answer === 'Victorian',
    explain: `${answer} bedeutet „${meaning}“.${spellingTips[answer] ? ' ' + spellingTips[answer] : ''}`}
}

const hard = ['haunted', 'ghost', 'blood', 'death', 'queen', 'prison', 'gentleman', 'terrible']
const contextualHard = ['night', 'victim', 'Victorian']
const byWord = new Map([...words, ...advanced].map(row => [row[0], row]))
const typed = [...hard, 'became', 'gentlemen', 'woke up', 'cut', ...contextualHard].map(word => byWord.get(word))

export const LEGACY_STATION3_MODES = [
  {id: 'dec09-station3-spelling-choice', kind: 'test', title: 'Probetest 1 · Bedeutung & Schreibweise',
    description: 'Erkenne die richtige englische Schreibweise unter vier ähnlichen Antworten.',
    questions: [...words, ...advanced].map((row, i) => item(row, i, 'choice'))},
  {id: 'dec09-station3-context', kind: 'test', title: 'Probetest 2 · Wörter im Satz',
    description: 'Wähle die Form, die in die Lücke passt. Achte auf Wortart, Singular, Plural und Simple Past.',
    questions: [...words.filter((_, i) => i % 2 === 0), ...advanced, ...words.filter((_, i) => i % 2 === 1)].map((row, i) => item(row, i, 'context'))},
  {id: 'dec09-station3-difficult', kind: 'practice', title: 'Schwierige Wörter · Schreibtraining',
    description: 'Tippe die Wörter selbst. Die häufigsten Stolperstellen kommen hier noch einmal vor.',
    questions: typed.map((row, i) => item(row, i, 'typed'))},
]

const exams = [
  [
    ['death', 'Tod', ['die', 'died', 'deth'], 'The king’s ___ changed the future of the country.'],
    ['became', 'werden · Simple Past', ['become', 'bekame', 'becomed'], 'The town ___ famous for its stories a century ago.'],
    ['gentlemen', 'feine Herren', ['gentleman', 'gentlemans', 'gentelmen'], 'The two ___ offered their seats to the visitors.'],
    ['woke up', 'aufwachen · Simple Past', ['wake up', 'waked up', 'wokeup'], 'I ___ in the middle of the night when the window opened.'],
    ['haunted', 'von Geistern heimgesucht', ['hounted', 'hauntet', 'hauntid'], 'A castle with a ghost is said to be ___.'],
    ['prison', 'Gefängnis', ['prisson', 'prizon', 'prisen'], 'The building with cells was used as a ___.'],
    ['Victorian', 'viktorianisch', ['victorian', 'Victorien', 'Victorean'], 'The museum has a room with furniture from the ___ era.'],
  ],
  [
    ['night', 'Nacht', ['knight', 'nigth', 'nite'], 'The story takes place on a winter ___.'],
    ['cut off', 'abschneiden', ['cut of', 'cutoff', 'cutt off'], 'The label is in the way. Could you ___ the end?'],
    ['blood', 'Blut', ['blod', 'bload', 'blud'], 'There was a drop of ___ where the dog had hurt its paw.'],
    ['die', 'sterben', ['dye', 'death', 'died'], 'Without enough sunlight, these plants may ___.'],
    ['victim', 'Opfer', ['victum', 'victime', 'viktim'], 'In the story, the detective asks the ___ what was stolen.'],
    ['terrible', 'schrecklich', ['terible', 'terribel', 'terribble'], 'The train was delayed again. What a ___ journey!'],
    ['spooky', 'gespenstisch', ['spoky', 'spookey', 'spouky'], 'The puppets in the dark room looked really ___.'],
  ],
]

export const STATION3_MODES = [
  {id: 'dec09-station3-practice-1', kind: 'practice', title: 'Übung 1 · Schreibweisen unterscheiden',
    description: 'Erkenne das richtig geschriebene Wort unter vier ähnlichen Formen.',
    questions: [...words.slice(0, 12), words[15], words[18], words[21]].map((row, i) => item(row, i, 'choice'))},
  {id: 'dec09-station3-practice-2', kind: 'practice', title: 'Übung 2 · Wörter im Satz',
    description: 'Lies den Satz und wähle das Wort, das zur Lücke und zur Bedeutung passt.',
    questions: [...words.slice(12), ...advanced.slice(0, 4), words[4]].map((row, i) => item(row, i, 'context'))},
  {id: 'dec09-station3-practice-3', kind: 'practice', title: 'Übung 3 · Schwierige Wörter schreiben',
    description: 'Tippe die Wörter selbst. Achte auf Vokale, Doppelbuchstaben und Großschreibung.',
    questions: typed.map((row, i) => item(row, i, 'typed'))},
  ...exams.map((rows, i) => ({
    id: 'dec09-station3-exam-' + (i + 1), kind: 'test', title: 'Test ' + (i + 1) + ' · Schwierig',
    description: i === 0 ? 'Unterscheide ähnliche Schreibweisen, Mehrzahl und Zeitformen.' :
      'Achte auf stille Buchstaben, Wortarten und mehrteilige Verben.',
    questions: rows.map((row, j) => item(row, j, 'exam')),
  })),
]
