import { biceps, interstitial, labrum, tearFrames } from './atlas'

export const cases = [
  {
    label: 'Schmerzhafter Bogen',
    history: 'Ein 55-jähriger Mann berichtet über Schulterschmerzen. Beim Anheben des Arms ist ein Teil des Bewegungsbogens schmerzhaft.',
    frames: tearFrames,
    ask: 'Verfolge den Defekt am Ansatz der Supraspinatussehne von der Gelenkseite zur Bursa. Wechsle dann die Ebene. Welche Fasern bleiben weiter hinten erhalten?',
    findings: 'Vorne am Ansatz am Tuberculum majus sind die Sehnenfasern über die gesamte Dicke unterbrochen. Der Defekt verbindet Gelenk und Bursa. Nach dorsal setzt sich der Riss an der Gelenkseite fort. Ein Teil der Sehnenbreite ist erhalten.',
    measurement: 'Der transmurale Anteil misst in der Originalserie 19 × 16 mm. Ein separates Maß für die Retraktion des Sehnenstumpfs ist dort nicht angegeben. Der Originalbefund beschreibt einen erhaltenen Muskelbauch ohne Atrophie oder Fettstreifen.',
    diagnosis: 'Transmurale Ruptur des vorderen Supraspinatusansatzes über einen Teil der Sehnenbreite, mit dorsaler artikularseitiger Fortsetzung.',
    reason: 'Die parakoronare Ebene zeigt die Verbindung zwischen beiden Sehnenoberflächen. In der parasagittalen Ebene lässt sich die Ausdehnung von vorne nach hinten beurteilen. Deshalb gehören Dicke und Breite getrennt in den Befund.',
  },
  {
    label: 'Rechtsseitiger Schulterschmerz',
    history: 'Eine 70-jährige Frau stellt sich mit Schmerzen der rechten Schulter vor.',
    frames: [{
      ...interstitial,
      label: 'Parakoronale MRT',
      caption: 'Suche den hellen Spalt in der Supraspinatussehne und verfolge ihn zur gelenkseitigen und zur bursaseitigen Oberfläche.',
    }],
    ask: 'Folge dem hellen Spalt längs durch die Sehne. Siehst du oberhalb und unterhalb noch durchgehende dunkle Fasern?',
    findings: 'Im mittleren Abschnitt der Supraspinatussehne verläuft ein schmaler flüssigkeitssignalreicher Spalt. Sowohl zur Gelenkfläche als auch zur Bursa bleiben Fasern durchgängig. Die subakromiale Bursa enthält wenig Flüssigkeit.',
    measurement: 'Für die Einordnung ist die Lage des Spalts entscheidend. Seine Länge und seinen Anteil an der Sehnendicke kann man in der kalibrierten Originalserie bestimmen. Für diesen Ausschnitt ist kein Messwert belegt.',
    diagnosis: 'Intratendinöse Partialruptur der Supraspinatussehne.',
    reason: 'Die beiden erhaltenen Faserschichten begrenzen den Defekt. Bei einer artikularseitigen Partialruptur öffnet er sich zum Gelenk, bei einer bursaseitigen zur Bursa. Ein geringer Flüssigkeitssaum in der Bursa allein erlaubt diese Zuordnung nicht.',
  },
  {
    label: 'Schmerzen nach Trauma',
    history: 'Bei einem 40-jährigen Mann wird die Schulter nach einem Trauma untersucht.',
    frames: [biceps],
    ask: 'Suche den Sulcus intertubercularis zwischen den beiden Höckern des Humeruskopfs. Wo liegt die lange Bizepssehne? Prüfe anschließend den Ansatz am Tuberculum minus.',
    findings: 'Die lange Bizepssehne liegt medial außerhalb ihres knöchernen Sulkus. Am Ansatz der Subscapularissehne unterbricht ein flüssigkeitssignalreicher Defekt die Fasern über die gesamte Dicke. Die Originalserie zeigt zusätzlich ein Ödem in den Muskelfasern des Subscapularis.',
    measurement: 'Die kraniokaudale Höhe der Subscapularisläsion beurteilst du über mehrere axiale Schichten und kontrollierst sie parasagittal. Der einzelne Axialschnitt zeigt die Lage der Bizepssehne verlässlich, liefert aber kein Maß für die gesamte Risshöhe.',
    diagnosis: 'Transmurale Subscapularisruptur mit medialer Luxation der langen Bizepssehne.',
    reason: 'Der obere Subscapularisrand trägt zur Führung der Bizepssehne am Eintritt in den Sulkus bei. Die mediale Fehlstellung lenkt den Blick auf den Subscapularis und die übrigen Anteile der Halteschlinge.',
  },
  {
    label: 'Wiederholte Subluxationen',
    history: 'Ein 40-jähriger Mann berichtet über wiederholte Subluxationen. Vor sieben Jahren hatte er eine traumatische Schulterluxation.',
    frames: [
      labrum[0],
      { ...labrum[1], caption: 'Vergleiche den Verlauf des hellen Kontrastmittels am vorderen unteren Pfannenrand mit dem Flüssigkeitssignal im nativen MRT.' },
    ],
    ask: 'Beginne im nativen MRT am vorderen unteren Glenoidrand. Wo liegt das abgelöste Labrum in der anschließenden MR-Arthrographie derselben Schulter?',
    findings: 'Im nativen MRT verläuft ein Flüssigkeitsspalt unter dem vorderen Labrum. In der MR-Arthrographie liegt der anteroinferiore Labrum-Band-Komplex nach medial auf den Glenoidhals verlagert. Das abgehobene Periost bildet eine Tasche.',
    measurement: 'Der Originalbefund beschreibt die Ausdehnung von 2 bis 6 Uhr. Die Uhrzeit gibt die Lage am Pfannenrand an. Für die Quantifizierung eines knöchernen Glenoiddefekts braucht man eine geeignete En-face-Darstellung.',
    diagnosis: 'ALPSA-Läsion bei rezidivierender Schulterinstabilität.',
    reason: 'Ein Spalt unter dem Labrum ließ im nativen MRT zunächst an eine Perthes-Läsion denken. Die mediale Verlagerung des abgelösten Komplexes unter dem angehobenen Periost erklärt die Zuordnung zur ALPSA-Läsion in der MR-Arthrographie.',
  },
]

export const reportPoints = [
  ['Lokalisation', 'Habe ich die Supraspinatussehne, den vorderen Sehnenanteil und den Ansatz am Tuberculum majus benannt?'],
  ['Tiefe und Breite', 'Geht aus meinem Text hervor, dass der vordere Anteil transmural gerissen ist, während ein Teil der Breite erhalten bleibt?'],
  ['Ausdehnung', 'Ordne ich die 19 × 16 mm dem transmuralen Anteil zu und beschreibe die artikularseitige Fortsetzung nach dorsal?'],
  ['Muskel und Retraktion', 'Habe ich den erhaltenen Muskelzustand aus dem Originalbefund übernommen und die nicht bezifferte Retraktion als solche kenntlich gemacht?'],
]
