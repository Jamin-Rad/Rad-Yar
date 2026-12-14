const pick = (topic, prompt, example, answer, wrong, explanation, pos = 1) => {
  const options = wrong.split('|')
  options.splice(pos, 0, answer)
  return {topic, prompt, example, answer, options, explanation}
}
const type = (topic, prompt, example, answer, explanation, accept = []) =>
  ({topic, prompt, example, answer, explanation, accept})

const v = 'Wortschatz', p = 'Präsens & esse', k = 'Deklination & Kasus',
  s = 'Satzglieder', u = 'Übersetzung', r = 'Römische Welt'

const groups = [
  ['Wortschatz & Grundformen', v, [
    type(v,'Ergänze den Genitiv Singular.','imperator, ___ · der Kaiser','imperatoris','Der Genitiv auf -is zeigt die konsonantische Deklination.'),
    pick(v,'Welcher Wörterbucheintrag ist vollständig und richtig?','donum · Geschenk','donum, doni, n.','donum, donum, m.|donum, donae, f.|donum, donorum, n.','Der Genitiv Singular der o-Deklination ist doni. Das Wort ist Neutrum.',2),
    pick(v,'Welcher Infinitiv gehört zu dieser Form?','respondet · er antwortet','respondere','respondet|respondes|respondetis','Respondere ist der Infinitiv. Respondeo heißt „ich antworte“.',2),
    pick(v,'Ergänze die 1. Person Singular.','audire · hören','audio','audis|audire|audit','Audio heißt „ich höre“.',0),
    pick(v,'Was bedeutet nuntius hier?','Nuntius venit et respondet.','der Bote','die Gefahr|die Träne|das Landgut','Der nuntius antwortet. Hier ist eine Person gemeint. Das Wort kann auch eine Botschaft bezeichnen.',0),
    pick(v,'Welche Reihe nennt Nominativ, Genitiv und Genus?','homo · Mensch','homo, hominis, m.','homo, homi, m.|homo, hominum, m.|homo, hominis, n.','Hominis ist der Genitiv Singular von homo.',3),
    pick(v,'Ergänze die 1. Person Singular.','tacere · schweigen','taceo','tacet|tacere|taces','Taceo heißt „ich schweige“.',3),
    pick(v,'Welches Fragewort bedeutet „woher“?','___ venitis?','unde','ubi|cur|quid','Unde fragt nach der Herkunft. Ubi fragt nach dem Ort.'),
  ]],
  ['Personalendungen & esse', p, [
    pick(p,'Welche Form bedeutet „ihr wartet“?','exspectare','exspectatis','exspectamus|exspectant|exspectas','Die 2. Person Plural hat die Endung -tis.',2),
    pick(p,'Wer spricht hier?','Gaudemus.','wir','ich|ihr|sie (Plural)','-mus signalisiert die 1. Person Plural.',0),
    pick(p,'Bilde die Form für „du hörst“.','audire','audis','audit|auditis|audiunt','In der 2. Person Singular steht -s.',1),
    pick(p,'Welche Verbform ist ein Infinitiv?','Endung und Person','navigare','navigatis|navigant|navigas','Navigare endet auf -re. Die anderen Formen haben Personalendungen.',3),
    type(p,'Ergänze „wir sind“.','Hic ___.','sumus','Sumus ist die 1. Person Plural von esse.'),
    pick(p,'Wie übersetzt du „Ubi estis?“?','esse','Wo seid ihr?','Wo bist du?|Wo sind wir?|Wo sind sie?','Estis ist die 2. Person Plural.',2),
    pick(p,'Bilde die Verbform für „sie kommen“.','venire · 3. Person Plural','veniunt','venimus|venitis|venit','Veniunt endet auf -nt. Das u steht vor dem Personenzeichen.',0),
    pick(p,'Welche Form passt zum Subjekt?','Flavia et amica hic ___.','sunt','est|sumus|estis','Flavia und ihre Freundin bilden zusammen ein Subjekt im Plural. Dazu passt sunt.'),
  ]],
  ['Deklinationen & drei Kasus', k, [
    pick(k,'Woran erkennst du hier die konsonantische Deklination?','eques, equitis','am Genitiv Singular auf -is','am Nominativ auf -es|am Genitiv auf -i|am Akkusativ auf -os','Vergleiche den Genitiv Singular: -ae, -i oder -is.',0),
    pick(k,'Bilde den Akkusativ Plural.','villa, villae, f.','villas','villae|villam|villarum','In der a-Deklination endet der Akkusativ Plural auf -as.',3),
    type(k,'Bilde den Genitiv Plural.','equus, equi, m.','equorum','Der Genitiv Plural der o-Deklination endet auf -orum.'),
    pick(k,'Welche Formen kann dona in den drei behandelten Kasus darstellen?','donum, doni, n.','Nominativ oder Akkusativ Plural','nur Nominativ Plural|Genitiv Singular oder Akkusativ Plural|Nominativ Singular oder Genitiv Plural','Beim Neutrum sind Nominativ und Akkusativ gleich. Im Plural steht -a.',2),
    pick(k,'Bilde den Genitiv Plural.','senator, senatoris','senatorum','senatoris|senatores|senatorem','Die konsonantische Deklination bildet hier den Genitiv Plural auf -um.',1),
    pick(k,'Welche Pluralform passt als direktes Objekt?','Imperator ___ salutat. · die Senatoren','senatores','senator|senatorem|senatorum','Senatores kann isoliert Nominativ oder Akkusativ Plural sein. Hier ist es das Objekt.',3),
    pick(k,'Bilde den Akkusativ Singular.','homo, hominis, m.','hominem','hominis|homines|hominum','Verwende den Stamm homin- und die Endung -em.',2),
    pick(k,'Welche Form ist ein Genitiv Plural?','a-Deklination','provinciarum','provincias|provinciae|provinciam','-arum kennzeichnet den Genitiv Plural der a-Deklination.'),
  ]],
  ['Satzwerkstatt', s, [
    pick(s,'Welches Wort ist das Subjekt?','Donum servi amica videt.','amica','donum|servi|videt','Amica steht im Nominativ Singular. Servi gehört als Genitiv zu donum.',2),
    pick(s,'Welches Wort ist der Kern des Akkusativobjekts?','Lacrimas amicae Quintus videt.','lacrimas','amicae|Quintus|videt','Was sieht Quintus? Die Tränen. Amicae beschreibt, wessen Tränen es sind.',2),
    pick(s,'Welches Genitivattribut gehört zu verba?','Verba hominum non audimus.','hominum','verba|non|audimus','Hominum heißt „der Menschen“. Das Subjekt „wir“ steckt in audimus.',0),
    pick(s,'Was ist das Subjekt?','Nuntium exspectatis.','ihr','der Bote|wir|sie (Singular)','-tis zeigt die 2. Person Plural. Nuntium ist Akkusativobjekt.',3),
    pick(s,'Welches Wort ist das Prädikat?','Servi dona imperatoris apportant.','apportant','Servi|dona|imperatoris','Apportant ist die finite Verbform. Die Endung -nt passt zu servi.',3),
    pick(s,'Welche farbliche Zuordnung stimmt?','Senatores equum imperatoris vident.','Blau: senatores · Grün: equum · Gelb: imperatoris · Rot: vident','Blau: equum · Grün: senatores · Gelb: imperatoris · Rot: vident|Blau: senatores · Grün: imperatoris · Gelb: equum · Rot: vident|Blau: imperatoris · Grün: equum · Gelb: senatores · Rot: vident','Senatores ist das Subjekt (blau), equum steht im Akkusativ (grün), imperatoris im Genitiv (gelb) und vident ist das Prädikat (rot).'),
    pick(s,'Welcher Ausdruck bildet zusammen das Akkusativobjekt?','Flavia donum amici tenet.','donum amici','Flavia|amici tenet|Flavia donum','Donum ist der Kern des Objekts. Amici ist sein Genitivattribut.',0),
    type(s,'Schreibe das Genitivattribut ab.','Nuntius provinciarum pericula videt.','provinciarum','Provinciarum gehört zu pericula: die Gefahren der Provinzen.'),
  ]],
  ['Übersetzungsatelier', u, [
    pick(u,'Welche Übersetzung passt?','Servae dona senatoris apportant.','Die Dienerinnen bringen die Geschenke des Senators.','Der Senator bringt die Geschenke der Dienerinnen.|Die Dienerinnen bringen das Geschenk der Senatoren.|Die Dienerin bringt die Geschenke des Senators.','Apportant und servae stehen im Plural. Senatoris ist Genitiv Singular.',2),
    type(u,'Übersetze ins Deutsche.','Ubi estis?','Wo seid ihr?','Ubi heißt „wo“, estis heißt „ihr seid“.'),
    pick(u,'Welche Übersetzung passt?','Equites clamorem populi audiunt.','Die Reiter hören das Geschrei des Volkes.','Das Volk hört die Reiter schreien.|Der Reiter hört den Ruf der Völker.|Die Reiter rufen das Volk.','Equites ist das Subjekt, clamorem das Objekt. Populi ist Genitiv Singular.',0),
    pick(u,'Wie übersetzt du die Wortgruppe?','villa senatorum','das Landhaus der Senatoren','die Landhäuser des Senators|die Senatoren des Landhauses|das Landhaus des Senators','Senatorum ist Genitiv Plural.',3),
    type(u,'Übersetze nur „nuntius imperatoris“ als Wortgruppe.','nuntius kann eine Person bezeichnen','der Bote des Kaisers','Imperatoris ist Genitiv Singular. Auch „die Botschaft des Kaisers“ ist ohne Satzkontext möglich.',['die Botschaft des Kaisers','Bote des Kaisers','Botschaft des Kaisers']),
    pick(u,'Welche Übersetzung stellt die Satzglieder richtig dar?','Equum Flaviae video.','Ich sehe das Pferd Flavias.','Flavia sieht mein Pferd.|Das Pferd sieht Flavia.|Du siehst Flavias Pferd.','Video heißt „ich sehe“. Equum ist das Objekt.',1),
    pick(u,'Was passiert zuerst?','Nuntius venit. Tum amici tacent.','Der Bote kommt.','Die Freunde kommen.|Der Bote schweigt.|Die Freunde sehen den Kaiser.','Venit ist „kommt“. Tum leitet hier das anschließende Schweigen ein.',0),
    pick(u,'Welche Übersetzung passt zu beiden Sätzen?','Amici in circo sedent. Iam clamorem audiunt.','Die Freunde sitzen im Circus und hören schon Geschrei.','Die Freunde gehen aus dem Circus und schweigen.|Der Freund sitzt allein und ruft.|Der Kaiser sitzt im Circus und hört die Freunde.','Amici ist Plural. Sedent und audiunt beziehen sich auf dieselben Freunde.',2),
  ]],
  ['Imperium & Circus Maximus', r, [
    pick(r,'Welche heutigen Länder nennt der Text zur Ausdehnung des Reiches?','„Das Römische Reich“ · S. 22','Spanien, Syrien und Ägypten','Spanien, Irland und Polen|Ägypten, Indien und Syrien|Syrien, Schweden und Spanien','Der Text nennt Spanien im Westen, Syrien im Osten und Ägypten im Süden.',0),
    pick(r,'Welche Aussage über das heutige Großbritannien passt zum Text?','„Das Römische Reich“ · S. 22','Teile der Insel gehörten zum Reich.','Die gesamte Insel zählte dauerhaft zum Reich.|Kein Teil der Insel war römisch.|Auf der Insel lag die Hauptstadt des Reiches.','Der Text beschreibt die Ausdehnung bis in den Norden Britanniens und nennt Rom als Hauptstadt.'),
    pick(r,'Wie heißt der Mittelstreifen der Rennbahn auf Latein?','Circus Maximus','spina','meta|pulvinar|carceres','Spina heißt hier der Mittelstreifen, um den die Wagen fuhren.',2),
    pick(r,'Was markierten die metae?','Aufbau des Circus','die Wendepunkte','die zwölf Startboxen|den Sitz des Kaisers|die Rundenzähler', 'Die metae standen an den Enden der spina.',2),
    {...pick(r,'Wie viele Runden mussten für den Sieg gefahren werden?','Antikes Wagenrennen','7','4|10|12','Ein Rennen ging über sieben Runden.',1), accept: ['sieben']},
    pick(r,'Wozu dienten bewegliche Eier und Delfine?','Aufbauten auf der spina','zum Zählen der Runden','zum Öffnen der Startboxen|zur Anzeige der Mannschaftsfarbe|zum Auslosen des Siegers','Die beweglichen Figuren zeigten den Stand des Rennens an.',3),
    pick(r,'Was war die pompa circensis?','Vor dem Start','ein Festzug','eine Mannschaft|ein Viergespann|die Kaiserloge','Der Festzug führte vor den Rennen in den Circus.',0),
    pick(r,'Warum war ein Sturz für den Wagenlenker besonders gefährlich?','Zügel und Rennwagen','Die Zügel waren am Körper befestigt.','Die Pferde liefen ohne Zügel.|Die Wagen waren an der spina festgebunden.|Die Startboxen öffneten sich erst nach der ersten Runde.','Ein Messer konnte helfen, die Zügel bei einem Unfall zu durchtrennen.'),
  ]],
]

const exams = [
  ['Probeklausur A', [
    pick(v,'Ergänze den Genitiv Singular.','canis, ___ · Hund','canis','canem|canum|canes','Nominativ und Genitiv Singular lauten hier gleich.',1),
    pick(p,'Bilde „ihr antwortet“.','respondere','respondetis','respondemus|respondes|respondent','Die 2. Person Plural endet auf -tis.',2),
    pick(p,'Welche Übersetzung trifft zu?','Ibi sumus.','Dort sind wir.','Dort seid ihr.|Dort sind sie.|Dort bin ich.','Sumus ist die 1. Person Plural.',2),
    pick(k,'Welche Deklination zeigt der Eintrag?','periculum, periculi, n.','o-Deklination','a-Deklination|konsonantische Deklination|keine der drei','Der Genitiv Singular endet auf -i.',0),
    pick(k,'Bilde den Akkusativ Plural.','servus, servi','servos','servi|servum|servorum','Die maskuline o-Deklination bildet den Akkusativ Plural auf -os.',0),
    type(k,'Bilde den Genitiv Singular.','provincia · Provinz · a-Deklination','provinciae','In der a-Deklination endet der Genitiv Singular auf -ae.'),
    pick(s,'Welches Wort ist das Subjekt?','Amicum imperatoris servae salutant.','servae','amicum|imperatoris|salutant','Servae ist Nominativ Plural und passt zu salutant.',3),
    pick(s,'Welches Wort ist das Genitivattribut?','Senatores clamorem populi audiunt.','populi','Senatores|clamorem|audiunt','Populi beantwortet „wessen Geschrei?“',3),
    pick(u,'Welche Übersetzung passt?','Equum amici exspectamus.','Wir warten auf das Pferd des Freundes.','Wir warten auf die Freunde des Reiters.|Der Freund wartet auf unser Pferd.|Ihr wartet auf das Pferd des Freundes.','-mus heißt „wir“. Equum ist das Objekt, amici der Genitiv.'),
    pick(r,'Welches heutige Land gehörte zumindest teilweise zum Reich?','Ostseite des Mittelmeers','Syrien','Norwegen|Japan|Irland','Das Reich erstreckte sich im Osten bis nach Syrien.',0),
    pick(r,'Wie heißen die Startboxen auf Latein?','Circus Maximus','carceres','spina|metae|pulvinar','Die carceres waren die Startboxen der Gespanne.',2),
    pick(r,'Was war eine quadriga?','Wagenrennen','ein Viergespann','ein Rundenzähler|eine Wendemarke|eine Kaiserloge','Eine quadriga ist ein von vier Pferden gezogenes Gespann.',3),
  ]],
  ['Probeklausur B', [
    pick(v,'Welcher Infinitiv gehört zu dieser Form?','videmus · wir sehen','videre','videt|video|vident','Videre heißt „sehen“, video heißt „ich sehe“.',3),
    type(v,'Nenne die 1. Person Singular.','rogare · fragen','rogo','Die Form für „ich frage“ lautet rogo.'),
    pick(p,'Welche Form ist 2. Person Singular?','Personalendungen','times','timeo|timent|timetis','-s zeigt die 2. Person Singular.',3),
    pick(p,'Ergänze „du bist“.','Nuntius ___.','es','sum|est|estis','Es ist die 2. Person Singular von esse.',0),
    pick(k,'Bilde den Genitiv Plural.','serva, servae, f.','servarum','servas|servae|servorum','Die a-Deklination hat hier die Endung -arum.',2),
    pick(k,'Welcher Kasus passt hier zu canem?','Canem in villa audio.','Akkusativ Singular','Nominativ Plural|Genitiv Singular|Akkusativ Plural','Wen höre ich? Den Hund. Die Form endet auf -em.',0),
    pick(s,'Welches Wort ist das Prädikat?','Amici pericula provinciae timent.','timent','Amici|pericula|provinciae','Timent ist die finite Form der 3. Person Plural.',0),
    pick(s,'Welches Wort ist Genitivattribut und worauf bezieht es sich?','Dona amici Flavia tenet.','amici gehört zu dona','dona gehört zu amici|Flavia gehört zu dona|amici gehört zu Flavia','Amici ist Genitiv Singular und bestimmt dona näher.',2),
    pick(u,'Welche Übersetzung passt?','Verba amici non auditis.','Ihr hört die Worte des Freundes nicht.','Wir hören die Freunde nicht.|Die Freunde hören eure Worte nicht.|Du hörst das Wort des Freundes nicht.','-tis zeigt „ihr“, verba ist Akkusativ Plural.',3),
    pick(r,'Welche Aussage stimmt?','Römische Provinzen','Zum Reich gehörten auch Gebiete in Nordafrika.','Das Reich lag ausschließlich auf der italienischen Halbinsel.|Alle römischen Provinzen lagen in Europa.|Rom lag außerhalb des Reiches.','Zu den römisch beherrschten Gebieten gehörte zum Beispiel Ägypten.',0),
    pick(r,'Was war das Startsignal laut Lerntext?','Circus Maximus','Ein weißes Tuch wurde fallengelassen.','Die Delfine wurden gleichzeitig entfernt.|Die Zuschauer riefen siebenmal.|Die Siegespalmen wurden gehoben.','Das fallende weiße Tuch war das Zeichen zum Start.',2),
    pick(r,'Wie hieß die Kaiserloge?','Circus Maximus','pulvinar','spina|carceres|metae','Im pulvinar verfolgten der Kaiser und hochgestellte Personen das Rennen.',1),
  ]],
]

const modes = [...groups.map(([title, topic, questions]) => ({title, topic, questions, kind: 'training'})),
  ...exams.map(([title, questions]) => ({title, questions, kind: 'exam'}))]

export const decemberRounds = Object.fromEntries(modes.flatMap((mode, index) => {
  const id = 'ka26-dec-' + (index + 1)
  return [[id, mode], [id + '-review', {...mode, title: mode.title + ' · Fehlerwiederholung'}]]
}))
export const decemberSections = [
  ['Prüfungen', 'Direkt starten · Je zwölf Aufgaben zu den Themen der Klassenarbeit.', ['ka26-dec-7', 'ka26-dec-8']],
  ['Wortschatz', 'Lektionen 1–4 · Grundformen, Genitiv und Genus.', ['ka26-dec-1']],
  ['Personalendungen', 'Präsens, Infinitiv und die Formen von esse.', ['ka26-dec-2']],
  ['Deklinationen und Kasus', 'Nominativ, Genitiv und Akkusativ in Singular und Plural.', ['ka26-dec-3']],
  ['Satzbau und Übersetzung', 'Subjekt, Prädikat, Akkusativobjekt und Genitivattribut.', ['ka26-dec-4', 'ka26-dec-5']],
  ['Reich und Anwendung', 'Imperium Romanum und Wagenrennen im Circus Maximus.', ['ka26-dec-6']],
]
