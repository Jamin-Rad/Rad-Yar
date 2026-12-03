const license = { license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' }

function frame(file, series, label, alt, point) {
  return { src: '/cuff-lab/' + file + '.webp', series, label, alt, point }
}

function studyFigure(number) {
  return {
    ...license,
    credit: `R. de Giovanni, E. Gaj, L. Mottola, A. B. Cecere, M. Coppola, R. Garofalo und A. Cozzolino (2026). Abb. ${number}, Einzelbilder aus der publizierten Tafel, als WebP aufbereitet.`,
    url: 'https://www.mdpi.com/2077-0383/15/10/3878',
  }
}

export const cases = [
  {
    id: 'referenz', stage: 'Referenz', title: 'Den Ansatz finden',
    history: 'Eine gesunde 23-jährige Probandin wurde für eine Vergleichsstudie untersucht. Ist die Supraspinatussehne an ihrem Ansatz durchgängig? Folge der Sehne unter dem Akromion nach lateral.',
    task: 'Markiere den Footprint im schräg-koronaren Bild. Welche Beobachtung spricht hier für erhaltene Fasern?',
    frames: [
      frame('r1', 'PD FS · koronar', 'Supraspinatusansatz · 1,5 T', 'Koronare PD-Aufnahme mit Fettsättigung durch Humeruskopf, Akromion und Supraspinatusansatz.', { x: 15, y: 30, label: 'Humeraler Sehnenansatz am Tuberculum majus' }),
      frame('r2', 'T2 FS · koronar', 'Supraspinatusansatz · 1,5 T', 'Koronare T2-Aufnahme mit Fettsättigung derselben Probandin.'),
      frame('r3', 'PD FS · axial', 'Humeruskopf und Sulcus · 1,5 T', 'Axiale PD-Aufnahme mit Fettsättigung derselben Probandin.'),
    ],
    choices: [
      { text: 'Das helle Signal entlang der Gelenkfläche reicht unter den gesamten Sehnenansatz.', feedback: 'Verfolge die helle Linie entlang der Kalotte. Am Footprint lässt sich kein Flüssigkeitsspalt unter den Ansatzfasern abgrenzen.' },
      { text: 'Ein signalarmes Faserband lässt sich bis an die Kortikalis des Tuberculum majus verfolgen.', feedback: 'Die Sehne bleibt bis zur lateralen Anheftung erkennbar. Zwischen Gelenkseite und Bursa verläuft hier kein durchgehender Flüssigkeitsspalt.' },
      { text: 'Flüssigkeit in der Bursa belegt eine offene Verbindung zum Gelenk.', feedback: 'Für diese Aussage müsste sich eine Lücke durch beide Sehnenoberflächen verfolgen lassen. Das dunkle Sehnenband bleibt hier erhalten.' },
    ],
    correct: 1,
    befund: 'Im gezeigten koronaren Schnitt ziehen die Fasern der Supraspinatussehne bis an das Tuberculum majus. Keine transmurale Unterbrechung in diesem Schnitt.',
    beurteilung: 'Erhaltene Kontinuität des dargestellten Supraspinatusansatzes.',
    limit: 'Die drei publizierten Aufnahmen sind Einzelbilder. Für einen vollständigen klinischen Normalbefund müssten alle Sehnen über die gesamte Ausdehnung verfolgt werden.',
    criteria: ['Laterale knöcherne Anheftung statt Knorpelrand lokalisiert.', 'Faserkontinuität in PD und T2 verglichen.'],
    source: {
      ...license, credit: 'J. Liu, Y. Gao, G. Gao, W. Li, X. Wang, J. Zhu, X. Liu, X. Wang, K. Zhou, H. Liu und J. Qiu (2026). Abb. 2e/f/h, 1,5-T-Aufnahmen einer gesunden Probandin. Tafel aufgeteilt und als WebP aufbereitet.',
      url: 'https://doi.org/10.1002/acm2.70825',
    },
    reference: { credit: 'Weitere Schulter zum Durchblättern · Andrew Dixon, Radiopaedia, rID 43115', url: 'https://radiopaedia.org/cases/43115' },
  },
  {
    id: 'fall-1', stage: 'Geführter Fall', title: 'Den Defekt in zwei Ebenen prüfen',
    history: 'Fragestellung an die Bildgebung: Welche Schichten der Supraspinatussehne sind am Footprint betroffen und wie weit reicht der Defekt nach dorsal?',
    task: 'Markiere die auffällige Stelle im koronaren Bild und prüfe den Sehnenbogen in der lateralen Sagittalschicht. Welche Beschreibung trifft zu?',
    frames: [
      frame('a1', 'Schräg-koronar', 'Ansatz · T2 FS', 'Koronare Ansicht des Supraspinatusansatzes im ersten Patientenfall.', { x: 22, y: 29, label: 'Defekt im ansatznahen Supraspinatus' }),
      frame('a2', 'Sagittal lateral', 'Manschettenbogen · T2 FS', 'Laterale sagittale Aufnahme durch die Humeruskopfkalotte im selben Fall.', { x: 29, y: 25, label: 'Flüssigkeit im vorderen Abschnitt des Manschettenbogens' }),
      frame('a3', 'Sagittal medial', 'Muskelquerschnitt · T1 ohne Fettsättigung', 'Mediale sagittale Aufnahme durch die Fossa supraspinata desselben Patienten.'),
      frame('a4', 'Axial', 'Sulcus intertubercularis · T2 FS', 'Axiale Aufnahme durch Humeruskopf und lange Bizepssehne desselben Patienten.'),
    ],
    choices: [
      { text: 'Bursaseitige Partialruptur mit durchgängiger tiefer Faserschicht.', feedback: 'Prüfe besonders die vordere Lücke im sagittalen Bild. In diesem Abschnitt ist keine tragende tiefe Faserbrücke erkennbar.' },
      { text: 'Transmurale Ruptur mit vollständigem Verlust des gesamten posterosuperioren Manschettenbogens.', feedback: 'Dorsal der hellen Lücke ist die Manschette weiter als zusammenhängender Bogen erkennbar. Aus der vollständigen Rissdicke folgt kein Verlust der gesamten Breite.' },
      { text: 'Ansatznaher transmuraler Supraspinatusdefekt mit dorsal erhaltenen Manschettenfasern.', feedback: 'Im koronaren Schnitt ist die Sehnenkontinuität am Ansatz unterbrochen. Sagittal liegt vorne eine helle Lücke über der Kalotte. Weiter dorsal zieht wieder Sehnengewebe über den Kopf.' },
    ],
    correct: 2,
    befund: 'Ansatznaher Defekt der Supraspinatussehne über die gesamte Sehnendicke. In der lateralen Sagittalschicht betrifft die Lücke den vorderen Manschettenbogen. Dorsal sind Fasern erhalten.',
    beurteilung: 'Transmurale Supraspinatussehnenruptur. In der dargestellten Ebene ist der posterosuperiore Manschettenbogen nur teilweise unterbrochen.',
    limit: 'Die Publikation bestätigt eine isolierte transmurale Supraspinatusruptur intraoperativ. Für maximale AP-Breite und Retraktion in Millimetern braucht man die kalibrierte Gesamtserie.',
    criteria: ['Sehnendicke koronar, Ausdehnung von vorn nach hinten sagittal beurteilt.', 'Die Lücke selbst beschrieben. Bursaflüssigkeit allein belegt keine transmurale Ruptur.', 'Medial den Muskelbauch und axial die Lage der langen Bizepssehne im Sulcus geprüft.'],
    source: studyFigure(2),
    reference: { credit: 'Zusätzlicher Vergleichsfall mit kompletter MRT-Serie · Dai Roberts, Radiopaedia, rID 76759', url: 'https://radiopaedia.org/cases/76759' },
  },
  {
    id: 'signal', stage: 'Bildvergleich', title: 'Einen hellen Sehnenabschnitt einordnen',
    history: 'Zwei korrespondierende koronare Aufnahmen derselben Schulter. Die Originalpfeile markieren dieselbe Sehnenregion. Vergleiche dort Signal und Kontur.',
    task: 'Was erklärt den Unterschied zwischen der PD- und der T2-Aufnahme am besten?',
    frames: [
      frame('s1', 'PD · kurze TE', 'Schräg-koronar · Originalpfeil', 'PD-Aufnahme mit kurzem Echo. Der Originalpfeil weist auf die ansatznahe Sehne.'),
      frame('s2', 'T2 · lange TE', 'Schräg-koronar · Originalpfeil', 'T2-Aufnahme mit längerem Echo. Der Originalpfeil weist auf die korrespondierende Stelle.'),
    ],
    choices: [
      { text: 'Winkelabhängige Signalsteigerung bei erhaltener Faserkontinuität.', feedback: 'Am markierten Ort ist die Sehne auf der kurzen TE heller. Auf T2 nimmt das Signal ab, die Faserkontur bleibt erhalten. Zusammen spricht dies für den Magic-Angle-Effekt.' },
      { text: 'Intratendinöse Ruptur mit flüssigkeitsgefülltem Spalt.', feedback: 'Eine flüssigkeitsgefüllte Spaltbildung sollte auch auf T2 als heller, strukturell abgrenzbarer Defekt nachvollziehbar sein. Dieser Befund fehlt am Pfeil.' },
      { text: 'Bursaseitige Ruptur wegen der Signalsteigerung unmittelbar unter der Bursa.', feedback: 'Für diese Diagnose müsste sich eine Unterbrechung zur bursalen Oberfläche verfolgen lassen. Die Oberfläche bleibt hier kontinuierlich.' },
    ],
    correct: 0,
    befund: 'Ansatznah umschriebene Signalsteigerung der Supraspinatussehne bei kurzer TE. In der korrespondierenden T2-Aufnahme deutliche Signalabnahme ohne erkennbaren Faserausfall.',
    beurteilung: 'Die Signaldifferenz entspricht einem Magic-Angle-Effekt. An der markierten Stelle kein morphologisches Risskorrelat.',
    limit: 'Der Vergleich gilt für diese Stelle. Eine Signalabnahme bei längerer TE allein schließt eine Tendinopathie oder eine Läsion an anderer Stelle nicht aus.',
    criteria: ['In beiden Bildern denselben Faserabschnitt betrachtet.', 'Signal und strukturelle Kontinuität getrennt bewertet.'],
    source: {
      ...license, credit: 'G. F. Marconi und T. A. A. Macedo (2015). Abb. 6, linkes und rechtes Originalbild getrennt und als WebP aufbereitet. Pfeile aus der Publikation.',
      url: 'https://doi.org/10.1590/0100-3984.2013.0006',
    },
  },
  {
    id: 'fall-2', stage: 'Eigenbefund', title: 'Eine zweite Schulter befunden',
    history: 'Neuer Patientenfall. Befunde den oberen Manschettenansatz anhand der vier Ansichten. Die überweisende Praxis möchte wissen, ob eine Unterbrechung der gesamten Sehnendicke vorliegt.',
    task: 'Diktiere den Bildbefund und beantworte die Fragestellung in einer kurzen Beurteilung.',
    frames: [
      frame('b1', 'Schräg-koronar', 'Ansatz · T2 FS', 'Koronare Aufnahme durch den oberen Manschettenansatz im zweiten Patientenfall.', { x: 20, y: 32, label: 'Bursaseitige Defektzone unmittelbar über der tiefen Faserlage' }),
      frame('b2', 'Sagittal lateral', 'Manschettenbogen · T2 FS', 'Laterale sagittale Aufnahme durch den Manschettenbogen des zweiten Falls.'),
      frame('b3', 'Sagittal medial', 'Muskelquerschnitt · T1 ohne Fettsättigung', 'Mediale sagittale Aufnahme durch die Muskelbäuche des zweiten Falls.'),
      frame('b4', 'Axial', 'Sulcus intertubercularis · T2 FS', 'Axialer Schnitt durch Humeruskopf, Glenoid und Sulcus im zweiten Fall.'),
    ],
    befund: 'Am Ansatz der Supraspinatussehne reicht ein flüssigkeitssignalreicher Defekt von der bursalen Oberfläche in die Sehne. Gelenkseitig ist eine dünne Faserlage erhalten. Begleitende Flüssigkeit in der Bursa subacromialis-subdeltoidea.',
    beurteilung: 'Bursaseitige Partialruptur der ansatznahen Supraspinatussehne. In den gezeigten Schichten kein sicherer transmuraler Defekt.',
    limit: 'Bildauswahl ohne DICOM-Kalibrierung. Tiefenausmaß und AP-Breite lassen sich daraus nicht verlässlich beziffern. Die publizierte Referenzdiagnose beruht auf dem intraoperativen Befund.',
    criteria: ['Supraspinatussehne und Ansatz benannt.', 'Bursalen Ausgangspunkt und erhaltene tiefe Fasern beschrieben.', 'Bursaflüssigkeit als Begleitbefund eingeordnet.', 'Rissdicke beurteilt und die fehlende Messgrundlage berücksichtigt.'],
    source: studyFigure(1),
  },
]

export const comparisonStack = {
  title: 'Den Defekt durch acht Nachbarschichten verfolgen',
  description: 'Anderer Patient, direkte MR-Arthrographie. Blättere von Bild 1 bis 8 und zurück. In welchen Schichten unterbricht Kontrastmittel den Ansatz? Die blauen Pfeilspitzen der Publikation zeigen den Defekt in den mittleren Schichten. Gelbe Pfeile markieren eine aponeurotische Ausziehung, grüne die lange Bizepssehne. Verfolge die Kontinuität auch an den Rändern des Defekts.',
  frames: Array.from({ length: 8 }, (_, i) => ({
    src: '/cuff-lab/v' + (i + 1) + '.webp',
    series: 'Schräg-koronar', label: 'T1 · MR-Arthrographie',
    slice: 'Nachbarschicht ' + (i + 1),
    alt: 'Schräg-koronare Aufnahme ' + (i + 1) + ' von acht aufeinanderfolgenden Originalschichten aus demselben Arthrogramm.',
  })),
  source: {
    ...license, credit: 'R. Ertogrul, H. Ogul, Y. Yahsi, Z. Sakci, A. Dostbil, M. Ozdemir und M. Kantarci (2026). Abb. 2B, acht konsekutive Schnitte in publizierter Reihenfolge. Tafel aufgeteilt, als WebP aufbereitet. Farbpfeile aus der Originalabbildung.',
    url: 'https://doi.org/10.3390/medicina62061078',
  },
}
