// The two school handouts, in order: be–hurt and keep–write.
const rows = [
  ['be', 'was/were', 'sein'],
  ['beat', 'beat', 'schlagen, besiegen'],
  ['become', 'became', 'werden'],
  ['begin', 'began', 'beginnen'],
  ['bet', 'bet', 'wetten'],
  ['bite', 'bit', 'beißen'],
  ['break', 'broke', 'zerbrechen'],
  ['bring', 'brought', 'mitbringen'],
  ['build', 'built', 'bauen'],
  ['burn', 'burnt/burned', 'verbrennen'],
  ['buy', 'bought', 'kaufen'],
  ['catch', 'caught', 'fangen'],
  ['choose', 'chose', 'auswählen'],
  ['come', 'came', 'kommen'],
  ['cost', 'cost', 'kosten'],
  ['cut', 'cut', 'schneiden'],
  ['deal with', 'dealt with', 'umgehen mit'],
  ['do', 'did', 'tun'],
  ['draw', 'drew', 'zeichnen, ziehen'],
  ['dream', 'dreamt/dreamed', 'träumen'],
  ['drink', 'drank', 'trinken'],
  ['drive', 'drove', 'fahren'],
  ['eat', 'ate', 'essen'],
  ['fall', 'fell', 'hinfallen'],
  ['feed', 'fed', 'füttern'],
  ['feel', 'felt', 'fühlen'],
  ['fight', 'fought', 'kämpfen, sich streiten'],
  ['find', 'found', 'finden'],
  ['fit', 'fit/fitted', 'passen'],
  ['fly', 'flew', 'fliegen'],
  ['forget', 'forgot', 'vergessen'],
  ['forgive', 'forgave', 'verzeihen'],
  ['freeze', 'froze', 'gefrieren'],
  ['get', 'got', 'bekommen'],
  ['give', 'gave', 'geben'],
  ['go', 'went', 'gehen, fahren'],
  ['grow', 'grew', 'wachsen'],
  ['hang', 'hung', 'hängen'],
  ['have', 'had', 'haben'],
  ['hear', 'heard', 'hören'],
  ['hide', 'hid', 'sich verstecken'],
  ['hit', 'hit', 'treffen'],
  ['hold', 'held', 'festhalten'],
  ['hurt', 'hurt', 'verletzen'],
  ['keep', 'kept', 'behalten'],
  ['know', 'knew', 'wissen, kennen'],
  ['lead', 'led', 'führen'],
  ['learn', 'learnt/learned', 'lernen'],
  ['leave', 'left', 'verlassen'],
  ['let', 'let', 'lassen'],
  ['lie', 'lay', 'liegen'],
  ['lose', 'lost', 'verlieren'],
  ['make', 'made', 'machen'],
  ['mean', 'meant', 'bedeuten, meinen'],
  ['meet', 'met', 'treffen'],
  ['pay', 'paid', 'bezahlen'],
  ['put', 'put', 'legen, stellen, setzen'],
  ['read', 'read', 'lesen'],
  ['ride', 'rode', 'reiten, fahren'],
  ['ring', 'rang', 'klingeln'],
  ['run', 'ran', 'rennen'],
  ['say', 'said', 'sagen'],
  ['see', 'saw', 'sehen'],
  ['sell', 'sold', 'verkaufen'],
  ['send', 'sent', 'verschicken'],
  ['set up', 'set up', 'errichten, aufbauen'],
  ['shoot', 'shot', 'schießen'],
  ['show', 'showed', 'zeigen'],
  ['sing', 'sang', 'singen'],
  ['sink', 'sank', 'sinken'],
  ['sit', 'sat', 'sitzen'],
  ['sleep', 'slept', 'schlafen'],
  ['smell', 'smelt/smelled', 'riechen'],
  ['speak', 'spoke', 'sprechen'],
  ['spell', 'spelt/spelled', 'buchstabieren'],
  ['spend', 'spent', 'ausgeben, verbringen'],
  ['stand', 'stood', 'stehen'],
  ['steal', 'stole', 'stehlen'],
  ['swim', 'swam', 'schwimmen'],
  ['take', 'took', 'nehmen'],
  ['teach', 'taught', 'unterrichten'],
  ['tell', 'told', 'erzählen'],
  ['think', 'thought', 'denken'],
  ['throw', 'threw', 'werfen'],
  ['understand', 'understood', 'verstehen'],
  ['wake up', 'woke up', 'aufwachen'],
  ['wear', 'wore', 'anhaben'],
  ['win', 'won', 'gewinnen'],
  ['write', 'wrote', 'schreiben'],
]

function question([verb, forms, meaning], id, prompt, tip = '') {
  const [answer, ...accept] = forms.split('/')
  return {id, verb, group: 'Simple Past', prompt, answer, accept,
    explain: `${verb} → ${[answer, ...accept].join(' / ')} · ${meaning}.${tip ? ' ' + tip : ''}`}
}

const notes = {
  be: 'I/he/she/it was; you/we/they were.',
  read: 'Die Schreibweise bleibt gleich. Im Simple Past spricht man das Wort wie „red“ aus.',
  lie: 'lie bedeutet hier „liegen“. Die Vergangenheitsform von „lügen“ lautet lied.',
  show: 'Showed ist Simple Past. Shown ist das Past Participle.',
  pay: 'Paid wird mit ai geschrieben.',
}

const groups = [rows.slice(0, 15), rows.slice(15, 30), rows.slice(30, 44),
  rows.slice(44, 59), rows.slice(59, 74), rows.slice(74)]

const formRounds = groups.map((group, i) => ({
  id: 'irregular-forms-' + (i + 1), kind: 'practice', title: group[0][0] + ' → ' + group.at(-1)[0],
  description: 'Schreibe zu jeder Grundform die Vergangenheitsform.',
  questions: group.map(row => question(row, 'form-' + row[0].replaceAll(' ', '-'),
    row[0] + ' · ' + row[2], notes[row[0]])),
}))

const sentences = [
  ['be', 'Last Monday, we ___ late for school. (be)', 'were'],
  ['be', 'The bus ___ already full. (be)', 'was'],
  ['bring', 'Maya ___ her old camera on the trip. (bring)'],
  ['buy', 'We ___ our train tickets before lunch. (buy)'],
  ['catch', 'The keeper ___ the ball with one hand. (catch)'],
  ['choose', 'In the end, they ___ the shorter route. (choose)'],
  ['deal with', 'Our teacher ___ the problem after class. (deal with)'],
  ['drink', 'After the match, I ___ two glasses of water. (drink)'],
  ['lie', 'The dog ___ under the table all afternoon. (lie)'],
  ['read', 'Grandpa ___ the letter yesterday. (read)'],
  ['set up', 'We ___ our tent before it got dark. (set up)'],
  ['show', 'The guide ___ us a picture of the old bridge. (show)'],
  ['sing', 'Our class ___ three songs at the concert. (sing)'],
  ['swim', 'My cousin ___ across the pool yesterday. (swim)'],
  ['teach', 'A friend ___ me how to play chess last year. (teach)'],
  ['think', 'At first, I ___ it was a joke. (think)'],
  ['wake up', 'I ___ early on Saturday. (wake up)'],
  ['write', 'Maya ___ a short report after the trip. (write)'],
]

const byVerb = new Map(rows.map(row => [row[0], row]))
export const IRREGULAR_MODES = [...formRounds, {
  id: 'irregular-sentences', kind: 'practice', title: 'Simple Past im Satz',
  description: 'Ergänze die Lücken mit der passenden Verbform. Tippe nur das fehlende Wort oder die fehlenden Wörter.',
  questions: sentences.map(([verb, prompt, override], i) => {
    const row = byVerb.get(verb)
    return question(override ? [verb, override, row[2]] : row, 'sentence-' + (i + 1), prompt, notes[verb])
  }),
}]
export const IRREGULAR_VERB_COUNT = rows.length

const ROUND_SIZE = 10
export const IRREGULAR_MIXED = {
  id: 'irregular-mixed', kind: 'practice', title: 'Gemischte Runde', roundSize: ROUND_SIZE,
  description: 'Zehn wechselnde Aufgaben aus beiden Lernblättern. Nach jeder Antwort siehst du die Lösung.',
  questions: IRREGULAR_MODES.flatMap(mode => mode.questions),
}

const mixedQuestionsById = new Map(IRREGULAR_MIXED.questions.map(question => [question.id, question]))

export function irregularMixedQuestions(ids, reviewOnly = false) {
  if (!Array.isArray(ids) || !ids.length || ids.length > ROUND_SIZE ||
      (!reviewOnly && ids.length !== ROUND_SIZE) || new Set(ids).size !== ids.length) return []
  const questions = ids.map(id => mixedQuestionsById.get(id))
  return questions.every(Boolean) ? questions : []
}

function shuffled(items) {
  const values = [...items]
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const value = values[i]
    values[i] = values[j]
    values[j] = value
  }
  return values
}

export function nextIrregularRound(previousIds = []) {
  const excluded = new Set(previousIds.map(id => mixedQuestionsById.get(id)?.verb))
  const forms = formRounds.flatMap(mode => mode.questions)
  const contexts = shuffled(IRREGULAR_MODES.at(-1).questions.filter(question => !excluded.has(question.verb)))
  const selected = []
  const used = new Set(excluded)
  for (const question of contexts) {
    if (used.has(question.verb)) continue
    selected.push(question)
    used.add(question.verb)
    if (selected.length === 2) break
  }
  for (const handout of [forms.slice(0, 44), forms.slice(44)]) {
    selected.push(...shuffled(handout.filter(question => !used.has(question.verb))).slice(0, 4))
  }
  return shuffled(selected).map(question => question.id)
}
