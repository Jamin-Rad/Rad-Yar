export const sources = [
  {
    title: 'ACR, SPR und SSR · Durchführung und Befundung der Schulter-MRT',
    url: 'https://gravitas.acr.org/PPTS/DownloadPreviewDocument?DocId=45&ReleaseId=2',
  },
  {
    title: 'Haute Autorité de santé · Präoperativer Befund der Rotatorenmanschette (2026)',
    url: 'https://www.has-sante.fr/upload/docs/application/pdf/2026-09/dir1/template_-_essential_information_to_be_included_in_a_preopoerative_imaging_report_for_rotator_cuff_pathology.pdf#page=4',
  },
  {
    title: 'Ma et al. · Messpunkte für Rissbreite und Retraktion (2021)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8551316/',
  },
  {
    title: 'Timins et al. · Magic-Angle-Effekt in der Supraspinatussehne (1995)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/7785568/',
  },
  {
    title: 'Fuchs et al. · Fettinfiltration der Manschettenmuskeln in der MRT (1999)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/10633896/',
  },
  {
    title: 'Yoon et al. · Mediale Bizepssehnenverlagerung und Subscapularisruptur (2018)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/30271779/',
  },
]

export const reading = [
  {
    title: 'Den Ansatz finden',
    text: 'Beginne in der schräg-koronaren Serie. Verfolge die Supraspinatussehne vom Muskel über den Humeruskopf bis an das Tuberculum majus. Gelenkseitig liegt der Humeruskopf, bursaseitig das Fettgewebe unter dem Deltoideus. Gehe mehrere Schichten nach ventral und dorsal. Nahe dem gemeinsamen Ansatz hilft die schräg-sagittale Serie, die Fasern bis zu ihrem Muskel zurückzuverfolgen.',
    source: 0,
  },
  {
    title: 'Den Faserdefekt belegen',
    text: 'Suche auf flüssigkeitssensitiven Bildern nach einer Unterbrechung der Fasern. Verfolge den Defekt bis zur Gelenkfläche, zur Bursa oder zu beiden. Eine durchgehende Restschicht entscheidet für eine Partialruptur. Beschreibe Oberfläche, tiefste Ausdehnung und verbliebene Fasern. Eine intratendinöse Aufspaltung kann weit nach medial reichen und im Querschnitt schmal erscheinen.',
    source: 1,
  },
  {
    title: 'Signal gegen Morphologie prüfen',
    text: 'Helles Signal bei kurzer Echozeit kann am gekrümmten Ansatz durch den Magic-Angle-Effekt entstehen. Prüfe dieselbe Stelle auf einer T2-Serie mit langer Echozeit und verfolge die Faserkontur in der zweiten Ebene. Eine verdickte, inhomogene Sehne mit erhaltenen Fasern passt zur Tendinopathie. Ein flüssigkeitsäquivalenter Spalt mit Faserunterbrechung spricht für einen Riss.',
    source: 3,
  },
  {
    title: 'Breite und Rückzug messen',
    text: 'Beim ansatznahen Defekt der Supraspinatussehne misst du schräg-sagittal vom vorderen zum hinteren Defektrand (AP-Breite). Miss schräg-koronar auf Höhe der größten Lücke vom lateralen Rand des ursprünglichen Footprints zum freien Sehnenrand (mediolaterale Retraktion). Beide Werte in Millimetern auf kalibrierten Bildern dokumentieren. Bei versetzten Sehnenschichten benenne den jeweils gemessenen Stumpf.',
    source: 2,
  },
  {
    title: 'Den zugehörigen Muskel ansehen',
    text: 'Öffne die schräg-sagittale T1-Serie ohne Fettsättigung. Suche die Schicht, in der Spina, Korakoidbasis und Skapulakörper ein Y bilden. Beurteile für jeden betroffenen Muskel getrennt, wie gut er seine Fossa ausfüllt und wie viel Fett innerhalb des Muskelbauchs sichtbar ist.',
    source: 4,
  },
  {
    title: 'Den vorderen Manschettenrand prüfen',
    text: 'Verfolge axial die oberen Subscapularisfasern zum Tuberculum minus und die lange Bizepssehne in den Sulcus intertubercularis. Liegt die Bizepssehne medial, suche nach einem Defekt des oberen Subscapularis und seiner Sehnenführung. Auch bei regelrechter Bizepslage muss der Subscapularisansatz selbst beurteilt werden.',
    source: 5,
  },
  {
    title: 'Die Zuweisungsfrage beantworten',
    text: 'Im Befund stehen betroffene Sehne und Abschnitt, Defekttiefe, Breite, Retraktion und Zustand des zugehörigen Muskels. In der Beurteilung beantwortest du die klinische Frage zuerst. Ergänze einen Begleitbefund, wenn er das Verletzungsmuster verändert. Fehlen eine geeignete Ebene, eine Maßkalibrierung oder die Muskelserie, benenne genau die offene Frage.',
    source: 1,
  },
]

export const questions = [
  {
    stem: 'Auf zwei schräg-koronaren T2-FS-Schichten reicht ein Spalt im vorderen Supraspinatus von der Gelenkfläche bis in die Bursa. Schräg-sagittal sind die Sehnenfasern unmittelbar dorsal davon durchgehend. Welche Formulierung trifft die Ausdehnung?',
    options: [
      { label: 'Gelenkseitige Partialruptur des vorderen Supraspinatus', why: 'Dafür müssten am selben Ort bursaseitige Fasern den Spalt überbrücken. Hier erreicht er beide Oberflächen.' },
      { label: 'Fokale transmurale Ruptur des vorderen Supraspinatus', why: 'Der Spalt erfasst lokal die gesamte Sehnendicke. Dorsal erhaltene Fasern begrenzen seine Ausdehnung in der Breite.' },
      { label: 'Ruptur der gesamten Supraspinatussehne über ihre volle Breite', why: 'Die sagittalen Bilder belegen einen erhaltenen dorsalen Sehnenanteil. Die AP-Ausdehnung muss separat angegeben werden.' },
      { label: 'Isolierte intratendinöse Delamination des Supraspinatus', why: 'Eine isolierte intratendinöse Spaltbildung bleibt innerhalb der Sehne. In dieser Vignette sind beide Sehnenoberflächen eröffnet.' },
    ],
    correct: 1,
  },
  {
    stem: 'Am Footprint ist die Supraspinatussehne in der PD-Serie mit kurzer Echozeit streifig signalreich. Am selben Ort erscheint sie auf T2-Bildern mit langer Echozeit homogen signalarm. Kaliber und Faserkontinuität sind in beiden Ebenen erhalten. Welche Erklärung hat Vorrang?',
    options: [
      { label: 'Gelenkseitige Partialruptur', why: 'Im beschriebenen Faserverlauf fehlt ein Defekt mit Kontakt zur Gelenkfläche.' },
      { label: 'Ansatznahe Tendinopathie', why: 'Eine Tendinopathie kann die Sehne signalreicher machen. Hier sprechen normales Kaliber, intakte Kontur und Rückgang des Signals bei langer Echozeit stärker für einen Orientierungseffekt.' },
      { label: 'Magic-Angle-Effekt', why: 'Die gekrümmten Kollagenfasern können auf kurzen Echozeiten signalreich werden. Die intakte Sehne und das Verschwinden des Signals bei langer Echozeit stützen diese Erklärung.' },
      { label: 'Intratendinöse Delamination', why: 'Dafür wäre eine nachvollziehbare Spaltbildung zwischen Faserlagen zu erwarten. Beschrieben ist eine echozeitabhängige Signaländerung.' },
    ],
    correct: 2,
  },
  {
    stem: 'Ein ansatznaher transmuraler Supraspinatusdefekt soll vor einer Rekonstruktion vermessen werden. Welche Messung beantwortet die Frage nach dem mediolateralen Rückzug?',
    options: [
      { label: 'Schräg-koronar vom lateralen Footprintrand zum freien Sehnenstumpf', why: 'In der Sehnenlängsachse lässt sich auf der Schicht mit der größten Lücke die Retraktion vom ursprünglichen Ansatz messen. Bezugspunkte und Einheit gehören in den Befund.' },
      { label: 'Schräg-sagittal vom vorderen zum hinteren Defektrand', why: 'Diese beiden Punkte ergeben die AP-Breite des Defekts. Sie liegen quer zur Richtung des Sehnenrückzugs.' },
      { label: 'Schräg-koronar von der Glenoidfläche zum freien Sehnenstumpf', why: 'Das Glenoid kann die Lage eines weit retrahierten Stumpfs beschreiben. Der verbliebene Abstand zum Glenoid entspricht jedoch keiner Rückzugsstrecke vom Ansatz.' },
      { label: 'Schräg-koronar vom lateralen Footprintrand zum myotendinösen Übergang', why: 'Damit erfasst du auch die Länge des verbleibenden Sehnenanteils. Zurückgezogen ist der freie Rand des Stumpfs.' },
    ],
    correct: 0,
  },
  {
    stem: 'Bei erhaltener Supraspinatussehne liegt die lange Bizepssehne auf aufeinanderfolgenden axialen Bildern medial des Sulcus. Welchen Befund suchst du jetzt gezielt?',
    options: [
      { label: 'Riss am hinteren Infraspinatusansatz', why: 'Der Infraspinatus setzt am Tuberculum majus an. Seine dorsalen Fasern führen die Bizepssehne nicht am Sulcuseingang.' },
      { label: 'Abriss des superioren Bizepsankers am Labrum', why: 'Eine Läsion des Ankers ist als Begleitbefund möglich. Das örtliche Korrelat der medialen Verlagerung liegt zunächst an der Bizepssehnenführung am Sulcuseingang.' },
      { label: 'Bursaseitigen Einriss der vorderen Supraspinatusfasern', why: 'Die bursaseitige Kontur erklärt die mediale Fehlstellung am Sulcus weniger gut als eine Läsion der anterioren Sehnenführung.' },
      { label: 'Läsion der oberen Subscapularisfasern und des Bizeps-Pulleys', why: 'Prüfe den oberen Ansatz am Tuberculum minus und die stabilisierenden Strukturen im Rotatorenintervall. Die Bizepsfehlstellung ist ein Hinweis. Die Rissausdehnung muss an der Subscapularissehne selbst erkennbar sein.' },
    ],
    correct: 3,
  },
  {
    stem: 'Eine transmurale Ruptur mit retrahiertem Sehnenrand ist gesichert. Die zugesandten Bilder zeigen nur ansatznahe, fettgesättigte Schichten. Wie beantwortest du die Frage nach der muskulären Verfettung?',
    options: [
      { label: 'Das Ausmaß der Verfettung aus der Retraktionsstrecke schätzen', why: 'Retraktion und intramuskuläres Fett beschreiben verschiedene Merkmale. Ein bestimmter Rückzug legt keinen Fettgrad fest.' },
      { label: 'Die Einschränkung angeben und schräg-sagittale T1-Bilder ohne Fettsättigung auf Höhe des Skapula-Y anfordern', why: 'Der repräsentative Muskelquerschnitt und der Kontrast zwischen Fett und Muskel fehlen. Auf geeigneten Bildern lassen sich Fettinfiltration und Volumen getrennt beurteilen.' },
      { label: 'Den Fettgrad aus der Füllung der Fossa supraspinata ableiten', why: 'Die Füllung der Fossa ist primär ein Volumenmerkmal. Sie quantifiziert den Fettanteil im Muskel nicht.' },
      { label: 'Fehlende helle Fetteinschlüsse als normalen Muskelzustand werten', why: 'Die Fettsättigung unterdrückt gerade das gesuchte Signal. Zudem zeigen die ansatznahen Schichten den Muskelbauch nur unzureichend.' },
    ],
    correct: 1,
  },
  {
    stem: 'Ein gelenkseitiger Supraspinatusdefekt setzt sich als horizontaler Spalt medial zwischen zwei Sehnenschichten fort. Die tiefe Schicht endet weiter medial als die oberflächliche. Bursaseitig bleibt eine Faserbrücke erhalten. Was gehört in die Beurteilung?',
    options: [
      { label: 'Transmurale Ruptur mit Retraktion bis zum medialen Ende des Spalts', why: 'Die mediale Länge beschreibt die Spaltausdehnung. Die erhaltene bursaseitige Brücke begrenzt die Tiefe des Defekts.' },
      { label: 'Intratendinöse Partialruptur ohne Oberflächenkontakt', why: 'Der Spalt hat im Ausgangsbefund direkten Kontakt zur Gelenkfläche. Eine rein intratendinöse Einordnung unterschlägt diesen Anteil.' },
      { label: 'Gelenkseitige Partialruptur mit Delamination und weiter medial stehendem tiefem Sehnenblatt', why: 'Die Formulierung benennt den Oberflächenkontakt, die horizontale Schichttrennung und den unterschiedlichen Rückzug. So lässt sich der tiefe Stumpf gezielt aufsuchen.' },
      { label: 'Bursaseitige Partialruptur mit führender Retraktion des oberflächlichen Blatts', why: 'Oberflächliche Fasern überbrücken den Defekt. Das nach medial versetzte Blatt liegt auf der Gelenkseite.' },
    ],
    correct: 2,
  },
]

export const cards = [
  { front: 'Ein Defekt durchsetzt vorne die ganze Sehnendicke. Dorsal sind Fasern erhalten. Wie formulierst du die Ruptur?', back: '„Fokale transmurale Ruptur im vorderen Sehnenanteil.“ Die separat gemessene AP-Breite macht die Ausdehnung nachvollziehbar.' },
  { front: 'Welchen Verlauf musst du für eine gelenkseitige Partialruptur zeigen?', back: 'Der Faserdefekt öffnet sich zur Gelenkfläche. Am selben Ort überbrücken bursaseitige Fasern die Läsion.' },
  { front: 'Welchen Vergleich wählst du bei isolierter Signalanhebung auf einer Sequenz mit kurzer Echozeit?', back: 'Vergleiche dieselbe Stelle auf einer T2-Sequenz mit langer Echozeit. Rückläufiges Signal bei intaktem Faserverlauf stützt einen Magic-Angle-Effekt.' },
  { front: 'Zwischen welchen Punkten misst du schräg-sagittal die AP-Breite eines Footprintdefekts?', back: 'Zwischen dem vorderen und dem hinteren Rand der Faserunterbrechung quer zur Supraspinatussehne. Am kalibrierten Bild in Millimetern messen.' },
  { front: 'Welchen Endpunkt wählst du für die Retraktionsmessung vom lateralen Rand des Supraspinatus-Footprints?', back: 'Den freien Sehnenrand auf der schräg-koronaren Schicht mit der größten Lücke. Bei gestaffelten Stümpfen das jeweilige Sehnenblatt angeben.' },
  { front: 'Die lange Bizepssehne liegt medial des Sulcus. Wohin schaust du als Nächstes?', back: 'An den oberen Subscapularisansatz und zur Bizepssehnenführung im Rotatorenintervall. Die Sehnenläsion anhand ihres eigenen Faserverlaufs beschreiben.' },
  { front: 'Welche Serie öffnest du für die Verfettungsbeurteilung der Manschettenmuskeln?', back: 'Schräg-sagittales T1 ohne Fettsättigung auf Höhe des Skapula-Y. Intramuskuläres Fett separat vom Volumenverlust beurteilen.' },
  { front: 'Wie berichtest du unterschiedlich weit retrahierte Schichten einer delaminierten Sehne?', back: 'Benenne gelenk- und bursaseitiges Blatt und beschreibe, welches weiter medial endet. Auf kalibrierten Bildern die jeweiligen Abstände zum definierten Footprintbezug ergänzen.' },
]

export const roadmap = [
  'Orientierung und Protokoll · Für eine klinische Frage die passenden Ebenen auswählen.',
  'Rotatorenmanschette · Einen Faserdefekt lokalisieren und einen verwertbaren Befund schreiben.',
  'Bizeps und Instabilität · Pulley, Labrum und knöcherne Stabilisatoren gezielt beurteilen.',
  'Schmerz und Bewegungseinschränkung · Bursale, kapsuläre und artikuläre Ursachen unterscheiden.',
  'Trauma und Verlauf · Fraktur, Denervation, Infektzeichen und postoperative Veränderungen einordnen.',
]
