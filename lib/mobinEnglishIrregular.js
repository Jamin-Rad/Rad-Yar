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

const distractors = {
  be:'were|been|am', beat:'beated|bet|beaten', become:'become|becaime|becomed',
  begin:'begun|begain|beginned', bet:'bett|beet|bette', bite:'bite|bitten|bitt',
  break:'brake|broken|broak', bring:'brang|bought|brougth', build:'builded|bilt|build',
  burn:'burt|burnd|burnned', buy:'brought|baught|bougth', catch:'catched|cought|caugth',
  choose:'choose|chosen|chosed', come:'come|caim|comed', cost:'costt|coast|cosst',
  cut:'cutt|cutted|cutten', 'deal with':'dealed with|delt with|dealt', do:'done|dide|doed',
  draw:'drue|drawn|drawe', dream:'dremt|dreamd|dreammed', drink:'drunk|dronk|drinked',
  drive:'driven|droove|drived', eat:'eaten|eated|aet', fall:'fail|fallen|falled',
  feed:'feed|fedd|feeded', feel:'feel|felled|fellt', fight:'fot|faught|fougth',
  find:'founded|faund|foud', fit:'fitt|fited|fitten', fly:'flown|flue|flyed',
  forget:'forgotten|forgott|forgetted', forgive:'forgiven|forgive|forgaive',
  freeze:'frozen|froose|freezed', get:'gotten|gott|getted', give:'given|gaive|gived',
  go:'gone|want|goed', grow:'grown|grue|growed', hang:'hong|hugg|hungh',
  have:'hade|haved|hadd', hear:'heared|herd|heerd', hide:'hidden|hidd|hided',
  hit:'hitt|hitted|hede', hold:'holded|helt|heald', hurt:'hurtt|hurted|hert',
  keep:'keept|keaped|kep', know:'known|new|knowed', lead:'lead|leaded|ledd',
  learn:'lernt|learnd|learnned', leave:'leaved|lefft|lift', let:'lett|leat|letted',
  lie:'lied|lain|ley', lose:'loost|losed|losst', make:'maked|maid|maide',
  mean:'meaned|ment|meent', meet:'meat|meeted|mett', pay:'payed|paied|pade',
  put:'putt|putted|pute', read:'red|readed|readd', ride:'ridden|road|rided',
  ring:'rung|reng|ringed', run:'run|renn|runned', say:'sayed|saied|sad',
  see:'seen|sewed|sawed', sell:'selled|solled|sould', send:'sended|sentt|sant',
  'set up':'sett up|setted up|setup', shoot:'shott|shote|shooted',
  show:'shown|shoed|showd', sing:'sung|seng|singed', sink:'sunk|senk|sinked',
  sit:'sitt|sitted|sett', sleep:'sleeped|sleped|sleapt', smell:'smelted|smeld|smellled',
  speak:'spoken|spok|speaked', spell:'spelld|spellet|spellt', spend:'spended|spant|spentt',
  stand:'standed|stode|stoud', steal:'stolen|stoled|stealed', swim:'swum|swem|swimmed',
  take:'taken|tooked|toke', teach:'teached|tought|taugth', tell:'telled|tould|tolled',
  think:'thinked|thaught|thougth', throw:'thrown|through|throu', understand:'understode|understanded|understoud',
  'wake up':'wake up|waked up|wokeup', wear:'worn|ware|weared', win:'wonn|woon|winned',
  write:'written|wroat|writed',
}

const contextual = [
  ['be', 'The bus is usually empty, but yesterday it ___ full.', 'was', 'were|is|been'],
  ['bring', 'I usually leave my camera at home. For yesterday’s trip, I ___ it with me.', 'brought', 'bought|bring|brougth'],
  ['buy', 'We already had a map, but we ___ two tickets at the station yesterday.', 'bought', 'brought|buy|bougth'],
  ['catch', 'The ball nearly hit the window, but Sam ___ it just in time.', 'caught', 'catched|catch|cought'],
  ['choose', 'There were two routes to the park. In the end, we ___ the shorter one.', 'chose', 'choose|chosen|chosed'],
  ['deal with', 'Mia normally asks for help, but on Monday she ___ the problem herself.', 'dealt with', 'deal with|dealed with|delt with'],
  ['drink', 'On school days she drinks tea. Yesterday morning she ___ a glass of milk.', 'drank', 'drinks|drunk|dronk'],
  ['lie', 'The dog was tired, so it ___ under the table for an hour.', 'lay', 'lied|lain|lies'],
  ['read', 'Dad reads the news every day. Last night he ___ a novel instead.', 'read', 'reads|red|readed'],
  ['set up', 'Before it got dark, the group ___ the tent.', 'set up', 'sets up|setted up|setup'],
  ['show', 'At first, we could not find the path. Then a guide ___ us the way.', 'showed', 'shows|shown|showd'],
  ['sing', 'Our class usually sings in the music room, but last Friday we ___ on stage.', 'sang', 'sing|sung|seng'],
  ['swim', 'Yesterday, Eva ___ across the pool before I reached the stairs.', 'swam', 'swims|swum|swem'],
  ['teach', 'A friend ___ me how to play chess last summer.', 'taught', 'teaches|thought|teached'],
  ['think', 'I ___ the museum was open, so I was surprised to see a closed door.', 'thought', 'think|taught|thougth'],
  ['wake up', 'Normally I wake up at seven, but this morning I ___ at six.', 'woke up', 'wakes up|wokeup|waked up'],
  ['write', 'She normally writes short emails. Yesterday she ___ a long letter.', 'wrote', 'writes|written|writed'],
  ['pay', 'At the end of yesterday’s meal, Noah ___ the bill.', 'paid', 'pays|payed|paied'],
  ['wear', 'She wears trainers to school. At the party last night, she ___ boots.', 'wore', 'wears|worn|ware'],
  ['hear', 'While I was in the kitchen yesterday, I ___ the doorbell.', 'heard', 'hear|herd|heared'],
  ['bring', 'The shop did not sell snacks, so we ___ some from home last Saturday.', 'brought', 'bought|brang|brings'],
  ['lie', 'When I looked outside yesterday, the cat ___ in the sun, fast asleep.', 'lay', 'lied|lies|lain'],
  ['be', 'Yesterday morning my friends and I ___ the first ones at the station.', 'were', 'was|are|been'],
  ['say', 'On the way home yesterday, Eva ___ goodbye to us.', 'said', 'say|sayed|saied'],
  ['speak', 'Yesterday the guide ___ to us in English.', 'spoke', 'speaks|spoken|spok'],
  ['forget', 'Ben usually remembers his keys, but he ___ them yesterday.', 'forgot', 'forgets|forgotten|forgott'],
  ['fly', 'Last year we ___ to Edinburgh rather than taking the train.', 'flew', 'fly|flown|flue'],
  ['throw', 'At yesterday’s match, Leo ___ the ball back to the goalkeeper.', 'threw', 'throws|thrown|through'],
  ['lead', 'On last week’s trip, the guide ___ us through the old town.', 'led', 'leads|lead|leaded'],
  ['lose', 'I could not get into the house yesterday because I ___ my key.', 'lost', 'lose|loost|losed'],
]

function withOptions(q, wrong, index) {
  const options = wrong.split('|')
  options.splice((index * 3 + Math.floor(index / 4)) % 4, 0, q.answer)
  return {...q, options}
}

// Keep the first 19 context verbs out of the 70 form slots so all 89 verbs
// appear across the ten tests. Some are tested again in a different context.
const contextVerbs = new Set(contextual.slice(0, 19).map(([verb]) => verb))
const formPool = rows.filter(([verb]) => !contextVerbs.has(verb))
const spacedForms = formPool.map((_, i) => formPool[(i * 27) % formPool.length])

export const IRREGULAR_QUIZZES = Array.from({length: 10}, (_, round) => {
  const forms = spacedForms.slice(round * 7, round * 7 + 7).map(row => {
    const [verb] = row
    const prompt = verb === 'be' ? 'I am → Yesterday I ___. Wähle das Simple Past.' :
      `Wähle das Simple Past von „${verb}“.`
    return [question(verb === 'be' ? [verb, 'was', row[2]] : row, 'form-' + verb, prompt, notes[verb]), distractors[verb]]
  })
  const contexts = contextual.slice(round * 3, round * 3 + 3).map(([verb, prompt, answer, wrong], i) => {
    const row = byVerb.get(verb)
    return [question([verb, answer, row[2]], 'context-' + i, prompt, notes[verb]), wrong]
  })
  const ordered = [forms[0], forms[1], contexts[0], forms[2], forms[3], contexts[1], forms[4], forms[5], contexts[2], forms[6]]
  return {
    id: 'irregular-quiz-' + (round + 1), kind: 'test', title: 'Verbtest ' + (round + 1),
    description: 'Simple Past erkennen und Verben im Satz wählen.',
    questions: ordered.map(([q, wrong], i) => withOptions(q, wrong, round * 10 + i)),
  }
})
