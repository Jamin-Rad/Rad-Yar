const lizard = {image: 'zauneidechse.webp', alt: 'Seitenansicht einer grün-braunen Eidechse auf einem sonnenbeschienenen Felsen.', caption: 'Zauneidechse am Sonnenplatz · Illustration'}
const bee = {image: 'honigbiene.webp', alt: 'Nahaufnahme einer Honigbiene von der Seite an einer weißen Blüte.', caption: 'Honigbiene beim Blütenbesuch · Illustration'}
const temperatures = {table: {
  title: 'Messwerte eines Sommertages · Beispiel',
  columns: ['Zeit', 'Luft', 'Tier A', 'Tier B'],
  rows: [['8 Uhr', '17 °C', '18 °C', '38 °C'], ['12 Uhr', '27 °C', '30 °C', '38 °C'], ['15 Uhr', '34 °C', '33 °C', '39 °C'], ['19 Uhr', '22 °C', '23 °C', '38 °C']],
}}
const skeleton = {diagram: 'skeleton'}
const organs = {diagram: 'organs'}

function choice(prompt, options, answer, explanation, material) {
  return {type: 'choice', prompt, options, answer, explanation, material}
}

function multi(prompt, options, answer, explanation, material) {
  return {type: 'multi', prompt, options, answer, explanation, material}
}

function order(prompt, options, answer, explanation) {
  return {type: 'order', prompt, options, answer, explanation}
}

// The displayed right-hand options may be reordered without changing their stable indices.
function match(prompt, labels, options, answer, explanation, material) {
  return {type: 'match', prompt, labels, options, answer, explanation, material}
}

function short(prompt, answer, explanation, material) {
  return {type: 'short', prompt, answer, explanation, material}
}

// Six focused exercises followed by three transfer exercises per chapter.
const chapters = [
  {
    id: 'temperatur', title: 'Lebensweise & Körpertemperatur', group: 'Reptilien',
    description: 'Sonnenplätze, Tagesverlauf und Wechselwärme erklären.',
    questions: [
      choice('Die Eidechse liegt morgens auf einem besonnten Stein. Welchen unmittelbaren Vorteil hat das?', ['Der Stein macht ihre Körpertemperatur unabhängig vom Wetter.', 'Sonne und warmer Untergrund erwärmen ihren Körper.', 'Die Wärme wird hauptsächlich über die Lunge aufgenommen.', 'Ihre Körpertemperatur sinkt schneller als im Schatten.'], 1, 'Zauneidechsen nutzen äußere Wärmequellen. Beim Aufwärmen werden sie in ihrem günstigen Temperaturbereich beweglicher.', lizard),
      choice('Welches Tier passt anhand der Messreihe eher zu einer Zauneidechse?', ['Tier B, weil es die höhere Körpertemperatur hat.', 'Beide Tiere, weil sie sich in derselben Umgebung befinden.', 'Tier A, weil sich seine Körpertemperatur im Tagesverlauf stark mitverändert.', 'Keines, weil bei Wechselwarmen Körper- und Lufttemperatur immer genau gleich sein müssen.'], 2, 'Tier A verändert sich stark mit der Umgebung. Sonne, Untergrund und Verhalten können trotzdem einen Unterschied zur Lufttemperatur verursachen.', temperatures),
      short('Wie nennt man Tiere, deren Körpertemperatur stark von äußeren Wärmequellen und der Umgebung abhängt? Schreibe ein Fachwort.', ['wechselwarm', 'wechselwarme tiere', 'poikilotherm', 'ektotherm'], 'Im Schulunterricht heißt dieses Merkmal wechselwarm. Durch Ortswechsel können diese Tiere ihre Körpertemperatur beeinflussen.'),
      multi('Welche zwei Orte sind für eine Zauneidechse im selben Lebensraum zu unterschiedlichen Zeiten nützlich?', ['Ein luftdichtes Versteck ohne Sauerstoff', 'Ein warmer besonnter Stein zur Erwärmung', 'Ein dauerhaft tiefer Teich als einziger Aufenthaltsort', 'Ein schattiges Versteck bei großer Hitze'], [1,3], 'Ein Lebensraum mit sonnigen und schattigen Bereichen erlaubt der Eidechse, sich aufzuwärmen und Überhitzung zu vermeiden.'),
      choice('Mittags wird der Sonnenplatz sehr heiß. Warum kann es sinnvoll sein, dass dieselbe Eidechse in die Vegetation wechselt?', ['Niedrigere Umgebungstemperatur schützt vor Überhitzung.', 'Im Schatten kann sie ihre Körpertemperatur dauerhaft unabhängig von der Umgebung halten.', 'Ihre Schuppen werden im Schatten zu einer feuchten Amphibienhaut.', 'Im Schatten braucht sie keine Lungenatmung mehr.'], 0, 'Wechselwarm bedeutet nicht, dass Tiere immer wärmere Orte suchen. Auch Abkühlen hilft, im günstigen Temperaturbereich zu bleiben.'),
      order('Ordne die Beobachtung als Ursache-Wirkungs-Kette.', ['Die Eidechse kann sich in ihrem günstigen Temperaturbereich schneller bewegen.', 'Die Sonne erwärmt den Stein.', 'Der Körper der Eidechse nimmt Wärme auf.'], [1,2,0], 'Äußere Wärme erreicht zunächst den Sonnenplatz und den Körper. Die Körpertemperatur beeinflusst dann die Beweglichkeit.'),
      choice('Zwischen 8 und 15 Uhr steigt die Körpertemperatur von Tier A um wie viel?', ['16 °C', '15 °C', '17 °C', '1 °C'], 1, 'Tier A steigt von 18 auf 33 °C. Damit beträgt die Änderung 33 − 18 = 15 °C.', temperatures),
      choice('Morgens werden neben einer kalten Wiese sowohl 26 °C auf einem Stein als auch 16 °C in der Luft gemessen. Warum reichen Luftwerte allein nicht aus?', ['Die Lufttemperatur spielt bei Reptilien nie eine Rolle.', 'Der wärmere Stein beweist, dass die Eidechse gleichwarm ist.', 'Der Untergrund und die Sonnenstrahlung beeinflussen die Wärmeaufnahme zusätzlich.', 'Die Eidechse kann maximal die Temperatur des Schattens erreichen.'], 2, 'Für das Tier zählt das Kleinklima seines konkreten Platzes, einschließlich des Untergrundes und der Sonneneinstrahlung.'),
      multi('Zwei Schüler vergleichen zwischen Eidechse und Amsel. Welche zwei Aussagen sind fachlich richtig?', ['Die Eidechse kann durch den Wechsel zwischen Sonne und Schatten ihre Temperatur beeinflussen.', 'Beide müssen ihre Körpertemperatur immer auf exakt 38 °C halten.', 'Die Temperatur der Amsel bleibt bei mäßigen Temperaturwechseln gewöhnlich konstanter.', 'Die Temperatur eines wechselwarmen Tiers ist zu jeder Zeit exakt die Lufttemperatur.'], [0,2], 'Die Eidechse reguliert viel über ihr Verhalten. Die Amsel hält als gleichwarmes Tier ihre Temperatur mit körpereigenen Mechanismen in einem engeren Bereich.'),
    ],
  },
  {
    id: 'bewegung', title: 'Skelett & Fortbewegung', group: 'Reptilien',
    description: 'Knochen erkennen und den Gang der Zauneidechse verstehen.',
    questions: [
      match('Ordne die Buchstaben der Skizze den Knochen zu.', ['A', 'B', 'C', 'D'], ['Becken', 'Schädel', 'Rippen', 'Wirbelsäule'], [1,3,2,0], 'Der Schädel liegt vorne, die Wirbelsäule reicht bis in den Schwanz. Die Rippen gehen seitlich ab. Das Becken liegt am Ansatz der Hinterbeine.', skeleton),
      choice('Was unterscheidet beim Laufen eine Zauneidechse typischerweise von einem Hund?', ['Die Eidechse hat keine gelenkigen Beine.', 'Beim Hund schwingen die Beine seitlicher als bei der Eidechse.', 'Die Beine der Eidechse stehen seitlich ab und der Rumpf bewegt sich dabei seitlich.', 'Die Eidechse benutzt nur die Hinterbeine.'], 2, 'Seitlich abstehende Beine und eine seitliche Bewegung des Rumpfes prägen den Gang der Zauneidechse. Beim Hund stehen die Beine stärker unter dem Rumpf.', lizard),
      multi('Welche zwei Knochen liegen im oberen Abschnitt von Vorder- beziehungsweise Hinterbein?', ['Oberarmknochen', 'Rippen', 'Schädel', 'Oberschenkelknochen'], [0,3], 'Der Oberarmknochen gehört zum Vorderbein und der Oberschenkelknochen zum Hinterbein.'),
      short('Welches Bauelement des Skeletts zeigt, dass auch eine beinlose Schlange ein Wirbeltier ist?', ['wirbelsäule', 'wirbelsaeule', 'rückgrat', 'rueckgrat'], 'Die Wirbelsäule ist das entscheidende Merkmal. Beine sind dafür keine Voraussetzung.'),
      choice('Ein Stabmodell zeigt, wie die Eidechse Beine und Rumpf bewegt. Was kann es gut zeigen?', ['Die genaue Zugkraft jedes einzelnen Muskels.', 'Die Lage jedes Organs unter der Haut.', 'Wie viel Wärme das Tier beim Laufen aufnimmt.', 'Das Zusammenspiel von Beinbewegung und seitlichem Biegen des Körpers.'], 3, 'Ein Modell vereinfacht. Es kann gut Bewegungsmuster zeigen, obwohl es lebende Muskeln und Organe nicht nachbildet.'),
      choice('Welche Beobachtung passt zu einem diagonalen Schritt beim Eidechsengang?', ['Das linke Vorderbein und das rechte Hinterbein bewegen sich als diagonales Paar.', 'Linkes Vorder- und linkes Hinterbein sind ein diagonales Paar.', 'Rechtes Vorderbein und rechtes Hinterbein sind ein diagonales Paar.', 'Beide Vorderbeine bilden ein diagonales Paar.'], 0, 'Bei einem diagonalen Paar liegen die beteiligten Beine auf verschiedenen Körperseiten und an verschiedenen Enden des Rumpfes.'),
      choice('Der lange hintere Körperabschnitt hat in der Skizze viele hintereinander angeordnete Knochen. Wozu gehören sie?', ['Zu den Rippen, die den Schwanz umschließen.', 'Zur Wirbelsäule, die sich in den Schwanz fortsetzt.', 'Zum Becken, das bis zur Schwanzspitze reicht.', 'Zum Oberschenkel auf der gegenüberliegenden Seite.'], 1, 'Die einzelnen Schwanzwirbel sind Teil der Wirbelsäule.', skeleton),
      match('Welche Struktur passt zu welcher Lage?', ['Oberarmknochen', 'Oberschenkelknochen', 'Rippen'], ['Seitlich am Rumpf', 'Körpernaher Abschnitt des Hinterbeins', 'Körpernaher Abschnitt des Vorderbeins'], [2,1,0], 'Oberarm und Oberschenkel liegen jeweils körpernah. Die Rippen gehören zum Rumpf.'),
      choice('Eine Eidechse läuft bodennah und hat deutlich seitlich abstehende Beine. Was muss ein brauchbares Bewegungsmodell zeigen?', ['Beine senkrecht unter einem starren Rumpf.', 'Alle vier Beine werden gleichzeitig nach vorne gezogen.', 'Seitlich angesetzte, bewegliche Beine und einen seitlich beweglichen Rumpf.', 'Nur die Bewegung der Schwanzspitze.'], 2, 'Das Modell sollte die Merkmale nachbilden, die für diese Fortbewegung entscheidend sind.'),
    ],
  },
  {
    id: 'haut-atmung-entwicklung', title: 'Schuppen, Lungen & Entwicklung', group: 'Reptilien',
    description: 'Schutz vor Wasserverlust, Oberflächen und Entwicklung im Ei.',
    questions: [
      multi('Welche zwei Funktionen erfüllen die verhornten Schuppen der Zauneidechse?', ['Sie schützen vor mechanischer Beanspruchung.', 'Sie dienen als Hauptorgan des Gasaustauschs.', 'Sie vermindern den Wasserverlust.', 'Sie halten die Körpertemperatur stets konstant.'], [0,2], 'Die verhornte Körperoberfläche schützt mechanisch und bremst die Verdunstung. Die Lunge übernimmt den Gasaustausch.'),
      choice('Warum löst sich bei einer wachsenden Zauneidechse alte Haut in Stücken?', ['Sie erzeugt eine zweite, dauerhaft offene Atemhaut.', 'Beim Häuten wird die alte äußere Hornschicht durch eine neue ersetzt.', 'Die Eidechse verliert dabei alle Hautschichten einschließlich der nachwachsenden Schicht.', 'Die Schuppen ziehen sich bei jedem Temperatursprung von selbst ab.'], 1, 'Unter der alten äußeren Hornschicht entsteht eine neue. Bei vielen Eidechsen löst sich die alte Schicht stückweise.'),
      choice('Bei einer Zauneidechse ist die Lunge innen stärker gefaltet als beim Kammmolch. Welcher Vorteil ergibt sich aus den Falten?', ['Die Falten ersetzen alle Blutgefäße.', 'Die Falten lassen Sauerstoff durch die Schuppen eintreten.', 'Die Oberfläche für den Gasaustausch ist bei gleichem Außenmaß größer.', 'In der gefalteten Lunge entfällt der Gasaustausch mit dem Blut.'], 2, 'Falten vergrößern die innere Oberfläche. Über die dort dünnen, gut durchbluteten Bereiche können Sauerstoff und Kohlendioxid ausgetauscht werden.'),
      order('Bringe die Entwicklung der Zauneidechse in die richtige Reihenfolge.', ['Das Jungtier schlüpft und ähnelt bereits einer kleinen Eidechse.', 'Das Weibchen legt die Eier in geeignetem Boden ab.', 'Ei- und Samenzelle vereinigen sich im Körper des Weibchens.', 'Der Embryo entwickelt sich im abgelegten Ei weiter.'], [2,1,3,0], 'Nach der inneren Befruchtung entwickelt sich der Embryo im Ei weiter. Beim Schlüpfen öffnet das Jungtier die Eihülle mit dem Eizahn.'),
      short('Wie heißt die Befruchtungsart, wenn sich Ei- und Samenzelle im Körper des Weibchens vereinigen?', ['innere befruchtung', 'innerliche befruchtung'], 'Bei innerer Befruchtung findet die Vereinigung der Geschlechtszellen vor der Eiablage im Körper statt.'),
      choice('Das Weibchen vergräbt die Eier an einem geeigneten Ort. Woher kommt dort hauptsächlich die Wärme für die Entwicklung?', ['Die Jungtiere heizen die Eier beim Schlüpfen von außen.', 'Aus der erwärmten Umgebung, vor allem dem Boden.', 'Die Schale bildet selbst ständig Wärme.', 'Das Weibchen hält alle Eier mit eigener Brutwärme auf einer festen Temperatur.'], 1, 'Bei Zauneidechsen liefert der Ablageplatz Wärme. Die Wahl des Platzes beeinflusst die Bedingungen im Gelege.'),
      choice('Ein Modell aus Papier passt glatt in eine Schachtel. Wie stellst du bei gleicher Schachtelgröße eine Lunge mit größerer innerer Oberfläche dar?', ['Ich ersetze das Papier durch ein kleineres Blatt.', 'Ich streiche das Papier an, ohne seine Fläche zu ändern.', 'Ich falte ein größeres Blatt und passe es in dieselbe Schachtel ein.', 'Ich entferne das Papier und lasse nur die Schachtel übrig.'], 2, 'Gefaltete Flächen bieten mehr Oberfläche auf begrenztem Raum. Das Papiermodell veranschaulicht dieses Prinzip.'),
      multi('Welche zwei Beobachtungen stützen die Annahme, dass ein Gelege von Zauneidechsen stammt?', ['Die Eier liegen geschützt in lockerem Boden.', 'Aus den Eiern schlüpfen Kaulquappen mit Kiemen.', 'Die Tiere durchlaufen in einem Teich eine freie Larvenphase.', 'Die geschlüpften Tiere ähneln bereits kleinen Eidechsen.'], [0,3], 'Zauneidechsen legen Eier an geeigneten Bodenplätzen. Jungtiere schlüpfen ohne freilebendes Kaulquappenstadium.'),
      choice('Warum müssen Zauneidechsen an Land für die Atmung keine ständig feuchte Außenhaut behalten?', ['Sie tauschen die Atemgase vor allem über die Lunge aus.', 'Sie brauchen nach dem Schlüpfen keinen Sauerstoff.', 'Sie atmen an Land hauptsächlich über die Hornschuppen.', 'Die Schuppen bilden aus Sonnenwärme Sauerstoff.'], 0, 'Die Oberfläche für den Gasaustausch liegt geschützt in den Lungen. Die Außenhaut kann vor Wasserverlust schützen.'),
    ],
  },
  {
    id: 'vergleich', title: 'Reptil oder Amphibium?', group: 'Reptilien',
    description: 'Merkmale vergleichen und Arten begründet zuordnen.',
    questions: [
      match('Ordne die Beobachtungen einem der beiden Tiere oder beiden zu.', ['Verhornte Schuppen', 'Feuchte, an der Atmung beteiligte Haut', 'Wechselwarm'], ['Zauneidechse', 'Beide', 'Erwachsener Kammmolch'], [0,2,1], 'Die Zauneidechse hat Hornschuppen. Der Kammmolch nutzt unter anderem Hautatmung. Beide sind wechselwarm.'),
      choice('Ein Tier hat vier Beine und einen langen Schwanz. Warum reicht das nicht für „Reptil“?', ['Nur Vögel können einen Schwanz haben.', 'Eidechsen haben nie vier Beine.', 'Auch ein Molch hat vier Beine und einen Schwanz. Haut und Entwicklung liefern zusätzliche Hinweise.', 'Eine Einordnung ist nur mit der genauen Körperlänge möglich.'], 2, 'Molche können Eidechsen in der Form ähneln. Eine Merkmalskombination ist zuverlässiger als ein einzelnes äußeres Merkmal.'),
      choice('Ein erwachsener Frosch kommt zum Luftholen an die Wasseroberfläche. Was passt dazu?', ['Er kann seine Lunge nutzen und zusätzlich über feuchte Haut Atemgase austauschen.', 'Er besitzt als erwachsenes Tier immer dieselben Kiemen wie die Kaulquappe.', 'Er muss wegen der Lungen ein Reptil sein.', 'Die Haut kann bei Amphibien grundsätzlich keine Atemgase austauschen.'], 0, 'Viele erwachsene Amphibien atmen mit Lungen und zusätzlich über die Haut. Amphibienlarven besitzen häufig Kiemen.'),
      multi('Welche zwei Merkmale sprechen bei einem unbekannten Tier am stärksten für ein Reptil?', ['Verhornte, trockene Schuppenhaut', 'Langgestreckter Körper als einziges Merkmal', 'Jungtiere ohne freie Wasserlarvenphase', 'Wechselwärme als einziges Merkmal'], [0,2], 'Schuppenhaut und direkte Entwicklung passen zusammen. Körperform und Wechselwärme allein trennen Reptilien und Amphibien nicht sicher.'),
      choice('Ein Tier besitzt glänzende, feuchte Haut und seine Larven haben äußere Kiemen. Welche Zuordnung ist plausibel?', ['Zauneidechse', 'Ringelnatter', 'Ein Kammmolch als Amphibium', 'Europäische Sumpfschildkröte'], 2, 'Kammmolchlarven haben äußere Kiemen. Auch die feuchte Haut des erwachsenen Tiers spricht für ein Amphibium.'),
      short('Eine Ringelnatter schwimmt, hat aber trockene Hornschuppen und atmet mit einer Lunge. Zu welcher Tiergruppe gehört sie?', ['reptilien', 'reptil', 'kriechtiere', 'kriechtier'], 'Die Ringelnatter ist ein Reptil. Schwimmen allein macht ein Tier nicht zu einem Amphibium.'),
      choice('Ein erwachsenes Tier jagt im Teich und ruht am Land. Welche Zusatzbeobachtung eignet sich zur Einordnung besser als sein Aufenthaltsort?', ['Ob es eher morgens oder abends zu sehen ist.', 'Ob es auf einem Stein oder daneben sitzt.', 'Ob es leichte Bewegungen ausführt.', 'Ob die Außenhaut verhornt und beschuppt oder feucht und durchlässig ist.'], 3, 'Viele Arten nutzen Wasser und Land. Die Körperbedeckung ist ein besseres Unterscheidungsmerkmal.'),
      match('Wer passt zu welcher Kombination?', ['Schildkröte', 'Kaulquappe', 'Erwachsener Kammmolch'], ['Das Larvenstadium eines Frosches, meist mit Kiemen', 'Feuchte Haut und zusätzliche Lungenatmung', 'Reptil, das auch beim Schwimmen Luft mit Lungen atmet'], [2,0,1], 'Wasserleben bedeutet nicht automatisch Kiemenatmung. Lebensstadium und Körperbau liefern die Erklärung.'),
      choice('Jemand sagt: „Der Molch ist bestimmt ein Reptil. Er hat Lungen und ist wechselwarm.“ Wie antwortest du?', ['Die beiden Merkmale reichen nicht. Erwachsene Amphibien können ebenfalls Lungen besitzen und sind wechselwarm.', 'Wechselwarm sind ausschließlich Reptilien.', 'Lungen besitzen ausschließlich Reptilien.', 'Mit vier Beinen kann ein Tier nie ein Amphibium sein.'], 0, 'Für die Zuordnung helfen weitere Merkmale, etwa feuchte Haut und eine Entwicklung mit Larvenstadium im Wasser beim Kammmolch.'),
    ],
  },
  {
    id: 'biene', title: 'Honigbiene & äußerer Bau', group: 'Wirbellose',
    description: 'Körperabschnitte, Sinnesorgane und den Vergleich mit Wirbeltieren.',
    questions: [
      choice('Flügel und Beine setzen am selben Körperabschnitt an. Welcher ist das?', ['Hinterleib', 'Kopf', 'Brust (Thorax)', 'Fühler'], 2, 'Die Brust trägt die sechs gegliederten Beine und bei der Honigbiene beide Flügelpaare.', bee),
      order('Ordne die Körperabschnitte vom Vorderende nach hinten.', ['Hinterleib', 'Kopf', 'Brust'], [1,2,0], 'Der Kopf trägt Sinnesorgane und Mundwerkzeuge. Dahinter liegen Brust und Hinterleib.'),
      match('Ordne den Sinnesorganen ihre Funktion zu.', ['Facettenaugen', 'Punktaugen', 'Fühler (Antennen)'], ['Helligkeit wahrnehmen', 'Seheindrücke aus vielen Einzelfacetten aufnehmen', 'Gerüche und Berührungsreize erfassen'], [1,0,2], 'Die großen seitlichen Facettenaugen bestehen aus vielen Einheiten. Die drei Punktaugen nehmen vor allem Helligkeit wahr. Die Fühler sind Riech- und Tastorgane.', bee),
      multi('Welche zwei Aussagen über die Körperanhänge der Honigbiene stimmen?', ['An der Brust sitzen drei Beinpaare.', 'Jeder Flügel zählt als zusätzliches Laufbein.', 'Es gibt zwei Flügelpaare, die im Flug zusammenwirken.', 'Alle Beine setzen am Hinterleib an.'], [0,2], 'Drei Beinpaare ergeben sechs Beine und zwei Flügelpaare vier Flügel. Beide sitzen an der Brust.'),
      short('Wie heißt das große seitliche Auge, das aus vielen kleinen Seheinheiten besteht?', ['facettenauge', 'facettenaugen', 'komplexauge', 'komplexaugen'], 'Das Facettenauge besteht aus vielen kleineren Seheinheiten.', bee),
      match('Welche Bauweise gehört zum typischen Beispiel?', ['Honigbiene', 'Zauneidechse', 'Beide'], ['Innenskelett mit Wirbelsäule', 'Gelenkig aufgebaute Beine', 'Chitin-Außenskelett'], [2,0,1], 'Die Biene besitzt ein Außenskelett, die Eidechse ein Innenskelett. Beide haben bewegliche Gelenke an ihren Beinen.'),
      choice('Auf einem Foto überlagern sich die Flügel einer Biene. Man erkennt scheinbar nur zwei. Welche Aussage passt?', ['Bienen wechseln im Flug regelmäßig von vier zu zwei Flügeln.', 'Es gibt zwei Flügelpaare. Überlagerung kann die Zahl im Seitenbild kleiner erscheinen lassen.', 'Das zweite Flügelpaar sitzt am Hinterleib und ist immer unsichtbar.', 'Flügel werden bei der Zählung als Beine erfasst.'], 1, 'Aus der Seitenansicht kann man sich überlagernde Flügel nicht immer einzeln erkennen. Beobachtung und Schlussfolgerung gehören getrennt berichtet.', bee),
      choice('Unter dem Binokular siehst du eine harte Außenhülle und sechs gegliederte Beine. Welche Folgerung passt?', ['Die Merkmale sprechen für ein Insekt mit Außenskelett.', 'Die Merkmale beweisen eine innen liegende Wirbelsäule.', 'Die Beine gehören wegen ihrer Gelenke zu einem Säugetier.', 'Eine harte Außenhülle zeigt, dass das Tier ein Reptil ist.'], 0, 'Außenskelett und drei Beinpaare passen zu einem Insekt. Gelenke kommen auch bei Gliedertieren vor.'),
      multi('Welche zwei Aussagen zeigen einen Unterschied zwischen der Biene und einem Hund?', ['Die Biene hat ein Chitin-Außenskelett, der Hund ein Innenskelett.', 'Nur der Hund besitzt bewegliche Beingelenke.', 'Die Biene hat große Facettenaugen, der Hund keine Facettenaugen.', 'Der Hund hat zwei Fühler und die Biene keine.'], [0,2], 'Skeletttyp und Augentyp unterscheiden diese Tiere. Gelenke findet man bei beiden.'),
    ],
  },
  {
    id: 'organe', title: 'Innere Organe der Insekten', group: 'Wirbellose',
    description: 'Den Weg von Luft und Nahrung erklären und Organe zuordnen.',
    questions: [
      order('Ordne den Weg des Sauerstoffs von außen bis zum Gewebe.', ['Fein verzweigte Luftröhrchen erreichen das Gewebe.', 'Die Luft gelangt durch Stigmen in den Körper.', 'Die Luft strömt in die Tracheen.'], [1,2,0], 'Stigmen sind Öffnungen. Tracheen verzweigen sich im Körper und leiten Luft nahe an die Zellen.'),
      match('Ordne die vier Organe ihrer Aufgabe zu.', ['Tracheen', 'Darm', 'Malpighische Gefäße', 'Röhrenherz'], ['Hämolymphe bewegen', 'Stoffwechselabfälle zur Ausscheidung in den Darm leiten', 'Luft zu den Geweben leiten', 'Nahrung verdauen und Nährstoffe aufnehmen'], [2,3,1,0], 'Tracheen, Darm, Malpighische Gefäße und Röhrenherz erfüllen unterschiedliche Aufgaben in Atmung, Verdauung, Ausscheidung und Kreislauf.'),
      choice('Im Schema liegt B in der Mitte und folgt dem Weg der Nahrung. Welches Organ passt zu B?', ['Röhrenherz', 'Darm', 'Tracheen', 'Nervenstrang'], 1, 'Der Darm gehört zum Verdauungssystem. Er verläuft im Körper ungefähr zwischen dem Rücken mit dem Röhrenherz und dem bauchseitigen Nervenstrang.', organs),
      short('Wie heißen die Atemöffnungen, die Luft in das Tracheensystem lassen?', ['stigmen', 'stigma', 'atemöffnungen', 'atemoeffnungen', 'spirakeln'], 'Stigmen sind die Öffnungen nach außen; Tracheen sind die inneren Luftröhren.'),
      multi('Welche zwei Aussagen über das Nervensystem der Insekten treffen zu?', ['Im Kopf liegt ein Gehirn.', 'Sie besitzen ein Rückenmark wie eine Eidechse.', 'Zum Strickleiternervensystem gehören bauchseitige Nervenstränge mit Nervenknoten.', 'Das Röhrenherz ersetzt das Nervensystem.'], [0,2], 'Insekten haben ein Gehirn und bauchseitige Nervenstränge mit Nervenknoten. Sie besitzen kein Rückenmark wie Wirbeltiere.'),
      match('Kreislauf, Ausscheidung und Fortpflanzung haben unterschiedliche Aufgaben. Was gehört zusammen?', ['Röhrenherz', 'Malpighische Gefäße', 'Fortpflanzungsorgane'], ['Bildung von Geschlechtszellen', 'Pumpt Hämolymphe in Richtung Kopf', 'Überführen Abfallstoffe aus der Hämolymphe in den Darm'], [1,2,0], 'Das Röhrenherz bewegt die Hämolymphe. Ausscheidungsgefäße und Fortpflanzungsorgane haben jeweils andere Funktionen.'),
      choice('Im Schema liegt A direkt unter dem Rücken. Welches Organ passt zu A?', ['Röhrenherz', 'Bauchseitiger Nervenstrang', 'Enddarm', 'Mundwerkzeug'], 0, 'Das Röhrenherz liegt rückenseitig. Der Nervenstrang liegt auf der Bauchseite.', organs),
      choice('Die Hämolymphe wird vom Röhrenherz bewegt. Welche Struktur bringt bei der Biene hauptsächlich Sauerstoff nahe an die Zellen?', ['Die Malpighischen Gefäße', 'Das Röhrenherz selbst', 'Die Tracheen und ihre feinen Verzweigungen', 'Das Strickleiternervensystem'], 2, 'Anders als beim typischen Wirbeltier gelangt der Sauerstoff bei Insekten überwiegend direkt über das System der Luftröhren zu den Geweben.'),
      choice('Ein Insekt nimmt Zuckerwasser auf. Welches Organ nimmt die gelösten Nährstoffe aus der Nahrung auf?', ['Röhrenherz', 'Darm', 'Stigmen', 'Bauchmark'], 1, 'Im Darm gelangen Nährstoffe durch die Darmwand in den Körper. Die Stigmen gehören zur Atmung.'),
    ],
  },
  {
    id: 'mundwerkzeuge', title: 'Mundwerkzeuge & Nahrung', group: 'Wirbellose',
    description: 'Form, Funktion und passende Nahrungsquelle verbinden.',
    questions: [
      match('Welche Mundwerkzeuge passen zu den vier Tieren?', ['Honigbiene', 'Schmetterling', 'Ameise', 'Weibliche Stechmücke'], ['Beißend-kauend', 'Stechend-saugend', 'Leckend-saugend', 'Langer Saugrüssel'], [2,3,0,1], 'Die Biene kann Nektar aufnehmen, der Schmetterling erreicht Nektar tief in Blüten, die Ameise greift und zerkleinert mit Mandibeln und die weibliche Stechmücke kann Haut durchstechen.'),
      choice('Ein Schmetterling erreicht Nektar tief in einer engen Blütenröhre. Welches Merkmal erklärt das?', ['Kräftige Beißkiefer zerkleinern den Nektar.', 'Ein langer ausrollbarer Saugrüssel reicht tief in die Blüte.', 'Stechborsten schneiden große feste Stücke aus der Blüte.', 'Der Nektar wird über die Beine aufgenommen.'], 1, 'Der Schmetterling rollt seinen Saugrüssel zum Fressen aus und erreicht dadurch tief liegende Flüssigkeit.'),
      short('Wie nennt man die paarigen Oberkiefer, mit denen eine Ameise greifen und beißen kann?', ['mandibeln', 'mandibel', 'oberkiefer'], 'Die Mandibeln sind die Oberkiefer. Sie können feste Nahrung bearbeiten und Gegenstände greifen.'),
      choice('Welche Zuordnung von Struktur und Aufgabe passt bei der Honigbiene?', ['Facettenaugen nehmen Nektar auf.', 'Stechborsten nehmen bei der Biene Blut auf.', 'Der leckend-saugende Rüssel nimmt Nektar auf, die Mandibeln können Material bearbeiten.', 'Die Fühler saugen Nektar und die Mundwerkzeuge sind nur zum Sehen da.'], 2, 'Die Biene nimmt Nektar mit ihren leckend-saugenden Mundwerkzeugen auf. Die Mandibeln helfen etwa beim Formen von Wachs.', bee),
      multi('Welche zwei Aussagen sind richtig, wenn man weibliche Stechmücken vieler Arten betrachtet?', ['Ihre Mundwerkzeuge können Haut durchstechen.', 'Sie besitzen dieselben beißenden Kiefer wie eine Ameise.', 'Sie können neben einer Blutmahlzeit auch zuckerhaltige Flüssigkeit wie Nektar nutzen.', 'Alle männlichen Stechmücken benötigen Blut.'], [0,2], 'Bei vielen Arten können Weibchen Blut aufnehmen, etwa für die Eibildung. Zucker aus Nektar liefert Energie; Männchen nehmen kein Blut auf.'),
      choice('Warum eignen sich kräftige Mandibeln eher für festes Futter als ein langer, dünner Saugrüssel?', ['Mandibeln bilden Nektar aus festen Nahrungsteilen.', 'Mandibeln sind längere Trinkrohre als ein Saugrüssel.', 'Ein Saugrüssel kann besonders gut harte Stücke abbeißen.', 'Mandibeln können feste Nahrung fassen und zerkleinern.'], 3, 'Kräftige Kiefer übertragen Kraft auf feste Nahrung. Ein Saugrüssel ist auf Flüssigkeit ausgerichtet.'),
      choice('Zwei Insekten saugen Flüssigkeit. Das erste rollt einen langen Rüssel aus. Das zweite durchsticht Haut. Was ist der entscheidende Unterschied?', ['Beim zweiten ist das Durchstechen Teil der Nahrungsaufnahme.', 'Beide müssen sich deshalb ausschließlich von Nektar ernähren.', 'Beim ersten ist Hautdurchstich zum Trinken nötig.', 'Beide besitzen ausschließlich beißend-kauende Mundwerkzeuge.'], 0, 'Saugen beschreibt die Flüssigkeitsaufnahme. Stechend-saugende Mundwerkzeuge können zusätzlich Gewebe durchdringen.'),
      match('Ordne jeder Beobachtung die passende Funktionsbeschreibung zu.', ['Ameise zerteilt Futterstück', 'Biene sammelt Nektar', 'Schmetterling nutzt tiefe Blütenröhre'], ['Leckend-saugende Aufnahme von Flüssigkeit', 'Greifen und Zerkleinern mit Mandibeln', 'Flüssigkeit mit einem langen Saugrüssel erreichen'], [1,0,2], 'Aus einer Beobachtung lässt sich auf die Funktion des Mundwerkzeugs schließen.'),
      choice('Beide Tiere sind Insekten, aber ihre Mundwerkzeuge sehen anders aus. Was erklärt den Unterschied am besten?', ['Der Grundbau des Insektenkörpers schließt unterschiedliche Werkzeuge aus.', 'Die Form ist an die jeweilige Art der Nahrungsaufnahme angepasst.', 'Mundwerkzeuge lassen sich allein aus der Zahl der Beine ableiten.', 'Der Unterschied entsteht nur, weil ein Insekt mehr Flügel hat.'], 1, 'Unterschiedliche Nahrung und unterschiedliche Wege, sie zu erreichen, begünstigen unterschiedliche Formen der Mundwerkzeuge.'),
    ],
  },
]

export const topicRounds = chapters.map(({questions, ...chapter}) => ({
  ...chapter,
  items: questions.slice(0, 6).map((question, index) => ({...question, id: chapter.id + '-' + index, topic: chapter.title})),
}))

export const mixedRounds = [
  ['Gemischt 1', 'Beobachtungen deuten und Merkmale begründen'],
  ['Gemischt 2', 'Tiergruppen vergleichen und Funktionen erklären'],
  ['Gemischt 3', 'Unterrichtswissen auf neue Situationen anwenden'],
].map(([title, description], index) => ({
  id: 'gemischt-' + (index + 1), title, description,
  items: chapters.map((_, position) => {
    const chapter = chapters[(position + index * 2) % chapters.length]
    return {...chapter.questions[6 + index], id: chapter.id + '-' + (6 + index), topic: chapter.title}
  }),
}))

export const biologyRounds = [...topicRounds, ...mixedRounds]
