import { shoulderCases } from '../../../data/shoulderMriCases'

const patientFrames = new Map(shoulderCases.flatMap(record => record.frames.map(frame => [
  frame.src.split('/').pop().replace('.webp', ''),
  { src: frame.src, credit: record.credit, url: record.url, source: frame.source || record.imageSource },
])))

export function patient(id, label, caption, modality = 'Patientenbild · MRT', points = []) {
  return { ...patientFrames.get(id), label, caption, kind: modality, category: 'patient', points }
}

export function generated(id, label, caption, points = []) {
  return {
    src: '/educational/schulter-pro/' + id + '.webp', label, caption, points, category: 'synthetic',
    kind: id.startsWith('sim-') ? 'MRT-Simulation · KI-generiert' : '3D-Lehrmodell · KI-generiert',
  }
}

export const posterior = generated('posterior', 'Von hinten', 'Suche zuerst den hellen Knochenkamm, der quer über das Schulterblatt zieht. Wähle eine Zahl, um die benachbarte Struktur zu bestimmen.', [
  [46, 25, 'Spina scapulae', 'Der Knochenkamm trennt die Fossa supraspinata oberhalb von der Fossa infraspinata unterhalb. Er führt nach außen zum Akromion.'],
  [40, 17, 'M. supraspinatus', 'Folge den Fasern nach außen. Die Sehne unterquert das Akromion und erreicht das Tuberculum majus. Diesen Verlauf siehst du später im parakoronalen MRT.'],
  [43, 47, 'M. infraspinatus', 'Der breite Muskel liegt unter der Spina scapulae. Seine Sehne zieht zur Rückseite des Tuberculum majus. Er unterstützt mit dem Teres minor die Außenrotation.'],
  [74, 13, 'Akromion', 'Das äußere Ende der Spina scapulae bildet das knöcherne Schulterdach über Bursa und Supraspinatussehne.'],
])

export const anterior = generated('anterior', 'Von vorn', 'Vorne überkreuzen sich zwei Blickrichtungen. Die Subscapularissehne zieht quer zum Humerus. Die lange Bizepssehne verläuft im Sulcus nach unten.', [
  [62, 48, 'M. subscapularis', 'Der Muskel bedeckt die Vorderseite der Skapula. Seine Sehne setzt am Tuberculum minus an. Im axialen MRT kannst du den Ansatz neben dem Sulcus verfolgen.'],
  [22, 49, 'Lange Bizepssehne', 'Der helle Strang verläuft zwischen beiden Tuberkeln. Im axialen MRT triffst du ihn quer als kleines, meist signalarmes Oval.'],
  [48, 20, 'Korakoid', 'Der hakenförmige Fortsatz liegt vor dem Gelenk. Er hilft bei der Orientierung zur ventralen Seite.'],
])

export const intact = generated('sim-intact', 'Durchgehende Fasern', 'Verfolge das dunkle Band über der Humeruskopfkalotte bis zum Ansatz. Achte darauf, ob die Fasern bis zum Knochen reichen.', [
  [26, 33, 'Sehnenfasern', 'Die dunklen Fasern folgen der Rundung des Humeruskopfs. Der schmale helle Saum darüber liegt außerhalb der Sehne.'],
])

export const defect = generated('sim-defect', 'Lücke am Ansatz', 'Suche am äußeren Ende des dunklen Bandes die helle Unterbrechung. Das Modell verdeutlicht den Ort des Defekts.', [
  [22, 34, 'Flüssigkeitsspalt', 'Im Modell ersetzt Flüssigkeit einen Teil der Fasern am Ansatz. In einer klinischen Serie verfolgst du den Spalt zur Gelenk- und zur Bursaseite.'],
])

export const planes = [
  patient('normal-coronal', 'Parakoronal', 'Orientiere dich am Humeruskopf. Über seiner Kalotte zieht die dunkle Supraspinatussehne unter dem Akromion bis zum Tuberculum majus.', 'Patientenbild · MRT', [
    [33, 38, 'Humeruskopf', 'Folge der Rundung nach oben, bis du das dunkle Sehnenband oberhalb des Gelenkknorpels erreichst.'],
    [25, 24, 'Supraspinatussehne', 'Verfolge das dunkle Band unter dem Akromion nach außen bis zum knöchernen Ansatz.'],
    [39, 13, 'Akromion', 'Dieser Knochen liegt über dem Sehnenband. Seine Unterfläche begrenzt den Subakromialraum nach oben.'],
  ]),
  patient('normal-axial', 'Axial', 'Suche zuerst Humeruskopf und Glenoid. An der Vorderseite des Kopfs liegen der Sulcus intertubercularis und der Subscapularisansatz.', 'Patientenbild · MRT', [
    [36, 46, 'Humeruskopf', 'Seine runde Gelenkfläche steht der flachen Pfanne medial gegenüber.'],
    [64, 62, 'Glenoid', 'Verfolge den Gelenkspalt zu den beiden Pfannenrändern. Dort suchst du das vordere und das hintere Labrum.'],
  ]),
  patient('normal-sagittal', 'Parasagittal', 'Diese laterale Schicht verläuft durch den Humeruskopf. Verfolge den Sehnenbogen von vorn nach hinten. Zur Muskelbeurteilung gehst du in der Serie nach medial zum Skapula-Y.', 'Patientenbild · MRT', [
    [45, 39, 'Humeruskopf', 'Die Kalotte liegt in dieser lateralen Schicht unter dem Sehnenbogen.'],
    [48, 21, 'Rotatorenmanschette', 'Der Sehnenbogen lässt sich hier entlang seiner Ausdehnung von vorn nach hinten prüfen.'],
  ]),
]

export const biceps = patient('subscapularis-biceps', 'Axiale PD mit Fettsättigung', 'Suche den Sulcus an der Vorderseite des Humeruskopfs. Bestimme die Lage des dunklen Sehnenquerschnitts relativ zur medialen Sulcuskante.')

export const labrum = [
  patient('perthes-native', 'Native MRT', 'Suche im axialen flüssigkeitssensitiven Bild den vorderen unteren Pfannenrand. Verfolge die Grenzfläche zwischen Labrum und Knochen.'),
  patient('alpsa-arthrogram', 'MR-Arthrographie', 'Beim selben Patienten grenzt das helle intraartikuläre Kontrastmittel den abgelösten Gewebekomplex am Glenoidhals ab.', 'Patientenbild · MR-Arthrographie'),
]

export const trauma = [
  patient('posterior-ap', 'Röntgen a. p.', 'Beurteile zuerst die Überlagerung von Kopf und Pfanne. Wechsle dann zur zweiten Ebene, bevor du die Luxationsrichtung festlegst.', 'Patientenbild · Röntgen'),
  patient('posterior-y', 'Skapula-Y', 'Das Zentrum des Y markiert die projizierte Pfanne. Vergleiche die Lage des Humeruskopfzentrums mit der Gabelung zwischen Korakoid und Akromion.', 'Patientenbild · Röntgen'),
  patient('posterior-ct', 'Axiale CT', 'In der axialen Ebene ist die Position des Humeruskopfs hinter der Pfanne erkennbar. Inspiziere die vordere innere Kopfkontur auf eine Impression.', 'Patientenbild · CT'),
]

export const tearFrames = [
  patient('partial-width-coronal', 'Parakoronal', 'Verfolge den Defekt am Supraspinatusansatz von der tiefen Gelenkseite in Richtung Bursa.'),
  patient('partial-width-sagittal', 'Parasagittal', 'Prüfe, welcher Anteil der Sehnenbreite von vorn nach hinten betroffen ist und ob weiter dorsal Fasern erhalten sind.'),
]

export const interstitial = patient('interstitial-tear', 'Parakoronale PD mit Fettsättigung', 'Vergleiche das helle Signal im Sehneninneren mit der gelenkseitigen und der bursaseitigen Fasergrenze.')
export const bursal = patient('impingement-bursal', 'Bursaseitiger Defekt', 'Verfolge die obere Supraspinatuskontur unter dem Akromion. Von der Bursaseite reicht ein Defekt in die Sehne hinein.')

export const osteoarthritis = {
  src: '/educational/glenohumeral-oa/typical-oa.jpg', label: 'Glenohumerale Arthrose', category: 'patient', kind: 'Patientenbild · Röntgen',
  caption: 'Suche den schmalen Gelenkspalt zwischen Kopf und Pfanne. Der knöcherne Vorsprung am unteren Humeruskopfrand ist ein Osteophyt.',
  credit: 'V. V. Senatorov, R. Cuevas-Trisan, F. J. Garcia, G. P. Suciu, R. H. Parkes und A. M. Alonso · CC BY 4.0',
  url: 'https://doi.org/10.4172/2167-7921.1000200',
  source: 'https://commons.wikimedia.org/wiki/File:X-ray_of_osteoarthritis_of_the_shoulder.jpg',
  license: 'https://creativecommons.org/licenses/by/4.0/',
}

export const cuffArthropathy = {
  src: '/educational/glenohumeral-oa/radiopaedia-43425.png', label: 'Humeruskopfhochstand', category: 'patient', kind: 'Patientenbild · Röntgen',
  caption: 'Vergleiche den Abstand zwischen Humeruskopf und Akromion mit dem ersten Beispiel. Ausgeprägter Hochstand und degenerativer Umbau lenken den Blick auf die Funktion der Manschette.',
  credit: 'Domenico Nicoletti · Radiopaedia.org · rID 43425', url: 'https://radiopaedia.org/cases/43425',
  source: 'https://www.orthopaedia.com/glenohumeral-arthritis/',
}

export const acJoint = {
  src: '/ak-luxation/schulter-ap-rid48600.png', label: 'AC- und CC-Abstand', category: 'patient', kind: 'Patientenbild · Röntgen',
  caption: 'Die Markierungen zeigen Gelenkspalt und korakoklavikulären Abstand als Messorte. Nutze die Aufnahme zur Orientierung vor der Beurteilung einer Stufenbildung.',
  credit: 'Jeffrey Hocking · Radiopaedia.org · rID 48600', url: 'https://radiopaedia.org/cases/48600',
}

export const calcium = {
  src: '/educational/schulter-pro/calcific-tendinopathy.jpg', label: 'Kalkdepots am Ansatz', category: 'patient', kind: 'Patientenbild · Röntgen',
  caption: 'Am oberen äußeren Humeruskopf liegen kalkdichte Herde in Projektion auf die Sehnenansätze. Suche ihre Grenzen zur benachbarten Knochenkortikalis.',
  credit: 'Frank Gaillard · Radiopaedia.org · rID 7501', url: 'https://radiopaedia.org/cases/7501',
  source: 'https://prod-images-static.radiopaedia.org/images/133457/ef3cbca76f5c6f697762f880e2e0bd_gallery.jpg',
  points: [[18.5, 38, 'Laterales Kalkdepot', 'Der kleine dichte Fokus liegt direkt außerhalb der lateralen Knochenkontur. In der Originalserie werden Depots in Supra- und Infraspinatus beschrieben.']],
}

export const capsule = {
  src: '/educational/schulter-pro/adhesive-capsulitis.jpg', label: 'Recessus axillaris', category: 'patient', kind: 'Patientenbild · MRT',
  caption: 'Parakoronaler flüssigkeitssensitiver Schnitt. Folge der unteren Gelenkkapsel vom unteren Glenoidrand zum Humerushals. Beachte die verdickte Kapsel und die Signalsteigerung in ihrer Umgebung.',
  credit: 'Dai Roberts · Radiopaedia.org · rID 77586', url: 'https://radiopaedia.org/cases/77586',
  source: 'https://prod-images-static.radiopaedia.org/images/52650943/2eb64d7f8f20783fe012b2ab7917ea_gallery.jpeg',
  points: [[47, 67, 'Unterer Kapselumschlag', 'Hier liegt der Recessus axillaris. Die Kapselwand umschließt den kleinen hellen Flüssigkeitssaum.']],
}
