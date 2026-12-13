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
    type(v,'Schreibe den Infinitiv zu dieser Form.','respondet · er antwortet','respondere','Respondere ist der Infinitiv. Respondeo heißt „ich antworte“.'),
    type(v,'Ergänze die 1. Person Singular.','audire · hören','audio','Audio heißt „ich höre“.'),
    pick(v,'Was bedeutet nuntius hier?','Nuntius venit.','der Bote','die Gefahr|die Träne|das Landgut','In diesem Satz kommt eine Person. Nuntius kann auch eine Botschaft bezeichnen.',0),
    pick(v,'Welche Reihe nennt Nominativ, Genitiv und Genus?','homo · Mensch','homo, hominis, m.','homo, homi, m.|homo, hominum, m.|homo, hominis, n.','Hominis ist der Genitiv Singular von homo.',3),
    type(v,'Ergänze die 1. Person Singular.','tacere · schweigen','taceo','Taceo heißt „ich schweige“.'),
    pick(v,'Welches Fragewort bedeutet „woher“?','___ venitis?','unde','ubi|cur|quid','Unde fragt nach der Herkunft. Ubi fragt nach dem Ort.'),
  ]],
  ['Personalendungen & esse', p, [
    type(p,'Schreibe die Form für „ihr wartet“.','exspectare','exspectatis','Die 2. Person Plural hat die Endung -tis.'),
    pick(p,'Wer spricht hier?','Gaudemus.','wir','ich|ihr|sie (Plural)','-mus signalisiert die 1. Person Plural.',0),
    type(p,'Bilde die Form für „du hörst“.','audire','audis','In der 2. Person Singular steht -s.'),
    pick(p,'Welche Verbform ist ein Infinitiv?','Endung und Person','navigare','navigatis|navigant|navigas','Navigare endet auf -re. Die anderen Formen haben Personalendungen.',3),
    type(p,'Ergänze „wir sind“.','Hic ___.','sumus','Sumus ist die 1. Person Plural von esse.'),
    pick(p,'Wie übersetzt du „Ubi estis?“?','esse','Wo seid ihr?','Wo bist du?|Wo sind wir?|Wo sind sie?','Estis ist die 2. Person Plural.',2),
    type(p,'Bilde die Verbform für „sie kommen“.','venire · 3. Person Plural','veniunt','Veniunt endet auf -nt. Das u steht vor dem Personenzeichen.'),
    pick(p,'Welche Form passt zum Subjekt?','Amicae in villa ___.','sunt','est|sumus|estis','Amicae ist hier Nominativ Plural. Dazu passt sunt.'),
  ]],
  ['Deklinationen & drei Kasus', k, [
    pick(k,'Woran erkennst du hier die konsonantische Deklination?','eques, equitis','am Genitiv Singular auf -is','am Nominativ auf -es|am Genitiv auf -i|am Akkusativ auf -os','Vergleiche den Genitiv Singular: -ae, -i oder -is.',0),
    type(k,'Bilde den Akkusativ Plural.','villa, villae, f.','villas','In der a-Deklination endet der Akkusativ Plural auf -as.'),
    type(k,'Bilde den Genitiv Plural.','equus, equi, m.','equorum','Der Genitiv Plural der o-Deklination endet auf -orum.'),
    pick(k,'Welche Formen kann dona in den drei behandelten Kasus darstellen?','donum, doni, n.','Nominativ oder Akkusativ Plural','nur Nominativ Plural|Genitiv Singular oder Akkusativ Plural|Nominativ Singular oder Genitiv Plural','Beim Neutrum sind Nominativ und Akkusativ gleich. Im Plural steht -a.',2),
    type(k,'Bilde den Genitiv Plural.','senator, senatoris','senatorum','Die konsonantische Deklination bildet hier den Genitiv Plural auf -um.'),
    pick(k,'Welche Pluralform passt als direktes Objekt?','Imperator ___ salutat. · die Senatoren','senatores','senator|senatorem|senatorum','Senatores kann isoliert Nominativ oder Akkusativ Plural sein. Hier ist es das Objekt.',3),
    type(k,'Bilde den Akkusativ Singular.','homo, hominis, m.','hominem','Verwende den Stamm homin- und die Endung -em.'),
    pick(k,'Welche Form ist ein Genitiv Plural?','a-Deklination','provinciarum','provincias|provinciae|provinciam','-arum kennzeichnet den Genitiv Plural der a-Deklination.'),
  ]],
  ['Satzwerkstatt', s, [
    pick(s,'Welches Wort ist das Subjekt?','Donum servi amica videt.','amica','donum|servi|videt','Amica steht im Nominativ Singular. Servi gehört als Genitiv zu donum.',2),
    type(s,'Schreibe das Akkusativobjekt ab.','Lacrimas amicae Quintus videt.','lacrimas','Was sieht Quintus? Die Tränen. Amicae beschreibt, wessen Tränen es sind.'),
    pick(s,'Welches Genitivattribut gehört zu verba?','Verba hominum non audimus.','hominum','verba|non|audimus','Hominum heißt „der Menschen“. Das Subjekt „wir“ steckt in audimus.',0),
    pick(s,'Was ist das Subjekt?','Nuntium exspectatis.','ihr','der Bote|wir|sie (Singular)','-tis zeigt die 2. Person Plural. Nuntium ist Akkusativobjekt.',3),
    type(s,'Schreibe das Prädikat ab.','Servi dona imperatoris portant.','portant','Portant ist die finite Verbform. Die Endung -nt passt zu servi.'),
    pick(s,'Welche farbliche Zuordnung stimmt?','Senatores equum imperatoris vident.','Blau: senatores · Grün: equum · Gelb: imperatoris · Rot: vident','Blau: equum · Grün: senatores · Gelb: imperatoris · Rot: vident|Blau: senatores · Grün: imperatoris · Gelb: equum · Rot: vident|Blau: imperatoris · Grün: equum · Gelb: senatores · Rot: vident','Nominativ blau, Akkusativ grün, Genitiv gelb und Prädikat rot.'),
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
    pick(u,'Welche beiden Aussagen passen?','Amici in circo sedent. Iam clamorem audiunt.','Die Freunde sitzen im Circus und hören schon Geschrei.','Die Freunde gehen aus dem Circus und schweigen.|Der Freund sitzt allein und ruft.|Der Kaiser sitzt im Circus und hört die Freunde.','Amici ist Plural. Sedent und audiunt beziehen sich auf dieselben Freunde.',2),
  ]],
  ['Imperium & Circus Maximus', r, [
    pick(r,'Welche heutige Ländergruppe lag zumindest teilweise im Römischen Reich?','Ausdehnung des Imperium Romanum','Spanien, Frankreich und Ägypten','Norwegen, Polen und Island|Indien, Japan und China|Irland, Schweden und Finnland','Die Römer beherrschten Gebiete rund um das Mittelmeer und darüber hinaus.',0),
    pick(r,'Welche Aussage über das heutige Großbritannien stimmt?','Römisches Reich','Teile der Insel gehörten zum Reich.','Die gesamte Insel zählte dauerhaft zum Reich.|Kein Teil der Insel war römisch.|Auf der Insel lag die Hauptstadt des Reiches.','Das Reich umfasste Teile Britanniens, aber nicht dauerhaft die ganze Insel.'),
    type(r,'Wie heißt der Mittelstreifen der Rennbahn auf Latein?','Circus Maximus','spina','Spina heißt hier der Mittelstreifen, um den die Wagen fuhren.'),
    pick(r,'Was markierten die metae?','Aufbau des Circus','die Wendepunkte','die zwölf Startboxen|den Sitz des Kaisers|die Rundenzähler', 'Die metae standen an den Enden der spina.',2),
    type(r,'Wie viele Runden mussten für den Sieg gefahren werden?','Antikes Wagenrennen','7','Ein Rennen ging über sieben Runden.',['sieben']),
    pick(r,'Wozu dienten bewegliche Eier und Delfine?','Aufbauten auf der spina','zum Zählen der Runden','zum Öffnen der Startboxen|zur Anzeige der Mannschaftsfarbe|zum Auslosen des Siegers','Die beweglichen Figuren zeigten den Stand des Rennens an.',3),
    pick(r,'Was war die pompa circensis?','Vor dem Start','ein Festzug','eine Mannschaft|ein Viergespann|die Kaiserloge','Der Festzug führte vor den Rennen in den Circus.',0),
    pick(r,'Warum war ein Sturz für den Wagenlenker besonders gefährlich?','Zügel und Rennwagen','Die Zügel waren am Körper befestigt.','Die Pferde liefen ohne Zügel.|Die Wagen waren an der spina festgebunden.|Die Startboxen öffneten sich erst nach der ersten Runde.','Ein Messer konnte helfen, die Zügel bei einem Unfall zu durchtrennen.'),
  ]],
]

const exams = [
  ['Probeklausur A', [
    type(v,'Ergänze den Genitiv Singular.','canis, ___ · Hund','canis','Nominativ und Genitiv Singular lauten hier gleich.'),
    type(p,'Bilde „ihr antwortet“.','respondere','respondetis','Die 2. Person Plural endet auf -tis.'),
    pick(p,'Welche Übersetzung trifft zu?','Ibi sumus.','Dort sind wir.','Dort seid ihr.|Dort sind sie.|Dort bin ich.','Sumus ist die 1. Person Plural.',2),
    pick(k,'Welche Deklination zeigt der Eintrag?','periculum, periculi, n.','o-Deklination','a-Deklination|konsonantische Deklination|keine der drei','Der Genitiv Singular endet auf -i.',0),
    type(k,'Bilde den Akkusativ Plural.','servus, servi','servos','Die maskuline o-Deklination bildet den Akkusativ Plural auf -os.'),
    type(k,'Bilde den Genitiv Singular.','provincia · Provinz · a-Deklination','provinciae','In der a-Deklination endet der Genitiv Singular auf -ae.'),
    pick(s,'Welches Wort ist das Subjekt?','Amicum imperatoris servae salutant.','servae','amicum|imperatoris|salutant','Servae ist Nominativ Plural und passt zu salutant.',3),
    type(s,'Schreibe das Genitivattribut ab.','Senatores clamorem populi audiunt.','populi','Populi beantwortet „wessen Geschrei?“'),
    pick(u,'Welche Übersetzung passt?','Equum amici exspectamus.','Wir warten auf das Pferd des Freundes.','Wir warten auf die Freunde des Reiters.|Der Freund wartet auf unser Pferd.|Ihr wartet auf das Pferd des Freundes.','-mus heißt „wir“. Equum ist das Objekt, amici der Genitiv.'),
    pick(r,'Welches heutige Land gehörte zumindest teilweise zum Reich?','Ostseite des Mittelmeers','Syrien','Norwegen|Japan|Irland','Das Reich erstreckte sich im Osten bis nach Syrien.',0),
    type(r,'Wie heißen die Startboxen auf Latein?','Circus Maximus','carceres','Die carceres waren die Startboxen der Gespanne.'),
    pick(r,'Was war eine quadriga?','Wagenrennen','ein Viergespann','ein Rundenzähler|eine Wendemarke|eine Kaiserloge','Eine quadriga ist ein von vier Pferden gezogenes Gespann.',3),
  ]],
  ['Probeklausur B', [
    type(v,'Nenne den Infinitiv.','videmus · wir sehen','videre','Videre heißt „sehen“, video heißt „ich sehe“.'),
    type(v,'Nenne die 1. Person Singular.','rogare · fragen','rogo','Die Form für „ich frage“ lautet rogo.'),
    pick(p,'Welche Form ist 2. Person Singular?','Personalendungen','times','timeo|timent|timetis','-s zeigt die 2. Person Singular.',3),
    type(p,'Ergänze „du bist“.','Nuntius ___.','es','Es ist die 2. Person Singular von esse.'),
    type(k,'Bilde den Genitiv Plural.','serva, servae, f.','servarum','Die a-Deklination hat hier die Endung -arum.'),
    pick(k,'Welcher Kasus passt hier zu canem?','Canem in villa audio.','Akkusativ Singular','Nominativ Plural|Genitiv Singular|Akkusativ Plural','Wen höre ich? Den Hund. Die Form endet auf -em.',0),
    type(s,'Schreibe das Prädikat ab.','Amici pericula provinciae timent.','timent','Timent ist die finite Form der 3. Person Plural.'),
    pick(s,'Welches Wort ist Genitivattribut und worauf bezieht es sich?','Dona amici Flavia tenet.','amici gehört zu dona','dona gehört zu amici|Flavia gehört zu dona|amici gehört zu Flavia','Amici ist Genitiv Singular und bestimmt dona näher.',2),
    pick(u,'Welche Übersetzung passt?','Verba amici non auditis.','Ihr hört die Worte des Freundes nicht.','Wir hören die Freunde nicht.|Die Freunde hören eure Worte nicht.|Du hörst das Wort des Freundes nicht.','-tis zeigt „ihr“, verba ist Akkusativ Plural.',3),
    pick(r,'Welche Aussage stimmt?','Römische Provinzen','Zum Reich gehörten auch Gebiete in Nordafrika.','Das Reich lag ausschließlich auf der italienischen Halbinsel.|Alle römischen Provinzen lagen in Europa.|Rom lag außerhalb des Reiches.','Zu den römisch beherrschten Gebieten gehörte zum Beispiel Ägypten.',0),
    pick(r,'Was war das Startsignal laut Lerntext?','Circus Maximus','Ein weißes Tuch wurde fallengelassen.','Die Delfine wurden gleichzeitig entfernt.|Die Zuschauer riefen siebenmal.|Die Siegespalmen wurden gehoben.','Das fallende weiße Tuch war das Zeichen zum Start.',2),
    type(r,'Wie hieß die Kaiserloge?','Circus Maximus','pulvinar','Im pulvinar verfolgten der Kaiser und hochgestellte Personen das Rennen.'),
  ]],
]

const modes = [...groups.map(([title, topic, questions]) => ({title, topic, questions, kind: 'training'})),
  ...exams.map(([title, questions]) => ({title, questions, kind: 'exam'}))]

export const decemberRounds = Object.fromEntries(modes.flatMap((mode, index) => {
  const id = 'ka26-dec-' + (index + 1)
  return [[id, mode], [id + '-review', {...mode, title: mode.title + ' · Fehlerwiederholung'}]]
}))
export const decemberSections = [
  ['Themenübungen', 'Acht Aufgaben pro Thema. Die Lösung mit Erklärung erscheint nach jeder Antwort.', modes.slice(0, 6).map((_, i) => 'ka26-dec-' + (i + 1))],
  ['Prüfungen', 'Je zwölf neue Aufgaben aus den Lernzielen. Die Auswertung erscheint nach der Abgabe.', ['ka26-dec-7', 'ka26-dec-8']],
]
