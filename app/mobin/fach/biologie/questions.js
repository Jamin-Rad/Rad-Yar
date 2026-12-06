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

const graph = {image: 'temperaturkurve.webp', width: 780, height: 490, caption: 'Temperaturkurven eines Sommertages · Beispieldaten', alt: 'Messzeiten 8, 10, 12, 14, 16, 18 Uhr. Luft: 14, 19, 26, 30, 27, 21 °C. Tier A: 17, 25, 32, 34, 32, 25 °C. Tier B: 38, 38, 39, 39, 38, 38 °C.'}
const lungs = {image: 'lungenvergleich.webp', width: 780, height: 412, caption: 'Zwei vereinfachte Lungenschnitte', alt: 'A und B haben ungefähr dieselbe äußere Form. Innen ist die Wand von A glatt. Bei B ragen mehrere Falten in die Hohlräume.'}
const skin = {image: 'hautvergleich.webp', width: 780, height: 355, caption: 'Zwei vergrößerte Hautoberflächen · Schema', alt: 'A zeigt regelmäßig angeordnete, sich überdeckende Plättchen. B zeigt eine unregelmäßig gefleckte Oberfläche mit Feuchtigkeitstropfen.'}
const beeBody = {image: 'bienenbau.webp', width: 780, height: 370, caption: 'Honigbiene von der Seite · Schema', alt: 'Die Biene schaut nach links. A zeigt auf den vorderen Abschnitt mit dem Auge, B auf den mittleren Abschnitt an den Beinen, C auf den gestreiften hinteren Abschnitt, D auf einen dünnen Fortsatz vorn am Kopf und E auf die flächigen Strukturen oberhalb des Körpers.'}
const mouthparts = {image: 'mundwerkzeuge.webp', width: 780, height: 360, caption: 'Vier Mundwerkzeuge · vereinfachte Modelle', alt: 'A ist ein langer, spiralig gerollter Rüssel. B zeigt zwei kräftige, nach innen gezähnte Kiefer. C ist ein Bündel langer, spitzer Teile. D ist eine längliche Zunge mit verbreitertem Ende und zwei kurzen seitlichen Kiefern.'}

const pictureQuestions = {
  temperatur: [
    choice('Lies die Kurve von Tier A ab. In welchem Zeitabschnitt steigt seine Körpertemperatur am stärksten?', ['8–10 Uhr', '10–12 Uhr', '12–14 Uhr', '14–16 Uhr'], 0, 'Zwischen 8 und 10 Uhr steigt die Temperatur von 17 °C auf 25 °C, also um 8 °C. Die nächsten Anstiege betragen 7 °C und 2 °C.', graph),
    multi('Welche zwei Aussagen über den Zeitraum von 14 bis 18 Uhr lassen sich aus der Grafik ablesen?', ['Tier A kühlt um mehr als 5 °C ab.', 'Tier B kühlt genau so stark ab wie die Luft.', 'Tier A erreicht um 18 Uhr dieselbe Temperatur wie die Luft.', 'Tier B bleibt zwischen 38 °C und 39 °C.'], [0,3], 'Tier A fällt von 34 auf 25 °C, also um 9 °C. Die Luft erreicht am Ende 21 °C. Tier B bewegt sich im ganzen Zeitraum zwischen 38 °C und 39 °C.', graph),
  ],
  bewegung: [
    choice('Verfolge in der Zeichnung eines der Hinterbeine bis zum Rumpf. Welche Markierung zeigt auf den Knochenbereich, an dem es ansetzt?', ['A', 'D', 'C', 'B'], 1, 'D markiert das Becken. Dort setzen die Hinterbeine seitlich von der Wirbelsäule an.', skeleton),
    choice('Ein Schüler hält die Struktur bei C für einen Teil des Hinterbeins. Welches sichtbare Detail spricht dagegen?', ['C liegt vor dem Schädel.', 'C führt direkt zu den Zehen des Hinterbeins.', 'Bei C wiederholen sich seitliche Bögen entlang der Wirbelsäule.', 'Bei C endet die Wirbelsäule in der Schwanzspitze.'], 2, 'An der Markierung C sind mehrere ähnlich geformte Rippenbögen zu sehen. Die Hinterbeine setzen weiter hinten am Becken an.', skeleton),
  ],
  'haut-atmung-entwicklung': [
    choice('Vergleiche A und B. Welche Beobachtung erklärt, warum das Innere von B eine größere Oberfläche bietet?', ['Der äußere Umriss von B ist doppelt so groß.', 'B hat einen breiteren Eingang als A.', 'Bei B ragen Wandfalten in den Hohlraum, bei A ist die Wand glatter.', 'A hat zwei Lungenhälften und B nur eine.'], 2, 'Die Falten verlängern die innere Wand. Bei ähnlich großem Außenumriss entsteht so mehr Oberfläche für den Gasaustausch.', lungs),
    choice('Eine Eidechse wird von trockener Luft umgeben. Welche der gezeigten Hautoberflächen passt zu ihr, und warum?', ['B, weil die Tropfen zeigen, dass über die Haut vor allem Sauerstoff aufgenommen wird.', 'A, weil die überlappenden Hornschuppen Wasserverlust bremsen.', 'A, weil die Schuppen aktiv Wasser aus der Luft pumpen.', 'B, weil eine ständig feuchte Haut die Verdunstung verhindert.'], 1, 'Die Plättchen bei A stellen Hornschuppen dar. Sie bilden eine schützende Außenschicht, die den Wasserverlust verringert.', skin),
  ],
  vergleich: [
    choice('Beide Hautproben stammen von langschwänzigen Wirbeltieren. Welche Einordnung wird durch das Bild gestützt?', ['A passt zur Zauneidechse, B zum erwachsenen Kammmolch.', 'A passt zum Kammmolch, B zur Zauneidechse.', 'A und B müssen Reptilien sein, weil beide Tiere einen Schwanz haben.', 'A und B müssen Amphibien sein, weil beide Tiere Wirbeltiere sind.'], 0, 'A zeigt eine regelmäßig beschuppte Oberfläche. B zeigt eine feuchte, nicht mit Hornschuppen bedeckte Oberfläche. Diese Merkmale stützen die Zuordnung.', skin),
    multi('Welche zwei Aussagen sind Bildbeobachtungen, die du direkt aus den Hautproben A und B entnehmen kannst?', ['Bei A sind nebeneinander angeordnete, einander überdeckende Plättchen sichtbar.', 'Tier B ist wechselwarm.', 'Bei B ist die Oberfläche feucht dargestellt.', 'Die Jungtiere von A schlüpfen an Land.'], [0,2], 'Die Hautstruktur und die Feuchtigkeit sind im Bild zu erkennen. Über Körpertemperatur und Eiablage bräuchtest du weitere Daten.', skin),
  ],
  biene: [
    match('Beschrifte im Bild die drei Hauptabschnitte des Bienenkörpers.', ['A', 'B', 'C'], ['Brust (Thorax)', 'Hinterleib', 'Kopf'], [2,0,1], 'Das Auge liegt am Kopf (A). Die Beine setzen an der Brust (B) an. Der gestreifte Abschnitt dahinter ist der Hinterleib (C).', beeBody),
    choice('Welche Markierung zeigt auf das Organpaar, das die Biene zum Riechen und Tasten nutzt?', ['A', 'C', 'D', 'E'], 2, 'D zeigt auf einen der beiden Fühler am Kopf. An ihnen sitzen unter anderem Tast- und Geruchssinneszellen.', beeBody),
  ],
  organe: [
    match('Ordne den drei markierten Strukturen im Bild ihre Aufgabe zu.', ['A', 'B', 'C'], ['Reize weiterleiten und Bewegungen steuern', 'Hämolymphe in Richtung Kopf bewegen', 'Nahrung verdauen und Nährstoffe aufnehmen'], [1,2,0], 'Oben liegt das Röhrenherz (A). In der Mitte verläuft der Darm (B). Der bauchseitige Nervenstrang (C) gehört zum Nervensystem.', organs),
    short('Welches längliche Organ ist im Bild mit C markiert? Gib den Fachbegriff für die gezeichnete Struktur oder das zugehörige Nervensystem an.', ['nervenstrang', 'bauchmark', 'bauchseitiger nervenstrang', 'bauchseitige nervenstränge', 'strickleiternervensystem', 'strickleiter-nervensystem'], 'Unten im Bild liegt der bauchseitige Nervenstrang des Strickleiternervensystems. Die Verdauung und der Kreislauf sind in anderen Bahnen dargestellt.', organs),
  ],
  mundwerkzeuge: [
    match('Nutze die Form im Bild und ordne jedes Werkzeug seinem Tier zu.', ['A', 'B', 'C', 'D'], ['Honigbiene', 'Weibliche Stechmücke', 'Schmetterling', 'Ameise'], [2,3,1,0], 'A ist ein aufrollbarer Saugrüssel, B zeigt zwei Beißkiefer, C zeigt spitze Stechorgane und D die leckend-saugende Zunge mit seitlichen Kiefern.', mouthparts),
    choice('Ein Tier muss einen festen Nahrungsteil packen und zerkleinern. Welche markierte Struktur eignet sich dafür besonders gut?', ['A, weil die Spirale harte Stellen durchsticht.', 'B, weil die gezähnten Kiefer gegeneinander zupacken können.', 'C, weil das dünne Stechwerkzeug wie zwei Beißkiefer funktioniert.', 'D, weil die verbreiterte Zungenspitze harte Nahrung mahlt.'], 1, 'Das Paar kräftiger, gezähnter Mandibeln bei B kann festes Material greifen und bearbeiten.', mouthparts),
  ],
  'gemischt-1': [
    choice('Welches Bilddetail zeigt beim Bienenmodell, dass der markierte Flügel E nicht zum Hinterleib gehört?', ['Die Flügelwurzel liegt bei B, zwischen dem Kopf und dem gestreiften Teil.', 'E liegt auf dem längsten sichtbaren Abschnitt C.', 'E und D liegen auf demselben schmalen Fortsatz.', 'E liegt am Vorderende vor dem Auge.'], 0, 'Verfolge die Flügelfläche bis zu ihrer Wurzel. Sie setzt am mittleren Körperabschnitt B an, der Brust.', beeBody),
    choice('Tier A und die Luft verlaufen in der Grafik ähnlich. Welches konkrete Detail widerlegt, dass Körpertemperatur und Lufttemperatur dabei immer gleich sind?', ['Sie erreichen beide ihren höchsten Wert um 14 Uhr.', 'Die Kurve von Tier B verläuft fast waagerecht.', 'Um 12 Uhr hat Tier A 32 °C, während die Luft 26 °C hat.', 'Die Luft ist um 8 Uhr kälter als um 18 Uhr.'], 2, 'Die beiden Werte liegen um 12 Uhr um 6 °C auseinander. Äußerer Wärmeeinfluss kann die Temperatur mitbestimmen, ohne dass beide genau gleich sind.', graph),
  ],
  'gemischt-2': [
    choice('Eine der Lungen stammt von einer Zauneidechse, die andere von einem Kammmolch. Welche Zuordnung ist anhand der Innenstruktur plausibel?', ['B passt zur Zauneidechse, weil die Innenwand stärker gegliedert ist.', 'A passt zur Zauneidechse, weil beide Hälften innen glatt dargestellt sind.', 'B passt zum Kammmolch, weil seine Haut keine Gase austauschen kann.', 'Keine Zuordnung ist möglich, weil die Innenwände gleich aussehen.'], 0, 'Im Unterrichtsvergleich hat die Zauneidechse die stärker gegliederte Lunge B. Beim Kammmolch trägt zusätzlich die feuchte Haut zum Gasaustausch bei.', lungs),
    choice('Ein Pfeil im Schema soll den Weg der Hämolymphe im Röhrenherz zeigen. Wo und in welche Richtung muss er verlaufen?', ['Bei B nach rechts, zum Hinterleib.', 'Bei C nach links, zum Kopf.', 'Bei A nach rechts, zum Hinterleib.', 'Bei A nach links, zum Kopf.'], 3, 'A zeigt das oben liegende Röhrenherz. Der Kopf liegt links, und im Röhrenherz wird die Hämolymphe in Richtung Kopf gepumpt.', organs),
  ],
  'gemischt-3': [
    choice('Bei einer engen Blütenröhre soll das Tier Flüssigkeit aufnehmen, ohne die Blüte anzustechen. Welches der gezeigten Werkzeuge kann das durch Ausrollen erreichen?', ['D', 'C', 'A', 'B'], 2, 'Die Spirale A ist ein aufgerollter Saugrüssel. Ausgerollt reicht er in eine tiefe Blütenröhre. Das Stechwerkzeug C ist anders gebaut.', mouthparts),
    multi('Welche zwei Bildbelege sprechen dafür, dass hier ein Wirbeltier mit einem Innenskelett dargestellt ist?', ['Bei A ist ein knöcherner Schädel zu erkennen.', 'Bei C ist ein Chitinpanzer eingezeichnet.', 'Bei B beginnt eine gegliederte Knochenachse, die sich zum Schwanz fortsetzt.', 'An D sind zwei Flügelpaare eingezeichnet.'], [0,2], 'A markiert den Schädel und B die Wirbelsäule mit den einzelnen Wirbeln. Zusammen sind sie ein klarer Hinweis auf ein Wirbeltier.', skeleton),
  ],
}

const withPictureQuestions = round => ({
  ...round,
  originalLength: round.items.length,
  items: [...round.items, ...pictureQuestions[round.id].map((question, index) => ({
    ...question, id: round.id + '-bild-' + (index + 1), topic: question.topic ?? round.title,
  }))],
})

export const topicRounds = chapters.map(({questions, ...chapter}) => withPictureQuestions({
  ...chapter,
  items: questions.slice(0, 6).map((question, index) => ({...question, id: chapter.id + '-' + index, topic: chapter.title})),
}))

export const mixedRounds = [
  ['Gemischt 1', 'Beobachtungen deuten und Merkmale begründen'],
  ['Gemischt 2', 'Tiergruppen vergleichen und Funktionen erklären'],
  ['Gemischt 3', 'Unterrichtswissen auf neue Situationen anwenden'],
].map(([title, description], index) => withPictureQuestions({
  id: 'gemischt-' + (index + 1), title, description,
  items: chapters.map((_, position) => {
    const chapter = chapters[(position + index * 2) % chapters.length]
    return {...chapter.questions[6 + index], id: chapter.id + '-' + (6 + index), topic: chapter.title}
  }),
}))

export const biologyRounds = [...topicRounds, ...mixedRounds]

export const miniTests = [
  ['Kurven lesen und Merkmale begründen', [
    choice('Zwischen 10 und 14 Uhr nimmt die Lufttemperatur zu. Welche Differenz zeigt Tier A im selben Zeitraum?', ['5 °C', '9 °C', '11 °C', '14 °C'], 1, 'Tier A erwärmt sich von 25 auf 34 °C. 34 − 25 ergibt 9 °C. Der Luftwert steigt im selben Zeitraum um 11 °C.', graph),
    choice('Das rechte Hinterbein einer Zauneidechse bewegt sich nach vorne. Welches Bein bildet mit ihm beim diagonalen Schritt ein Paar?', ['Das linke Vorderbein', 'Das rechte Vorderbein', 'Das linke Hinterbein', 'Das rechte Hinterbein bewegt sich immer allein.'], 0, 'Ein diagonales Beinpaar liegt auf unterschiedlichen Körperseiten und an unterschiedlichen Enden des Rumpfes.'),
    choice('Was zeigen die beiden Lungenschnitte über den Zusammenhang zwischen Form und Funktion?', ['A hat mehr Austauschfläche, weil der Hohlraum offener wirkt.', 'Bei ähnlich großem Außenumriss müssen die Innenflächen gleich groß sein.', 'B hat durch die Falten mehr Innenfläche, an der der Gasaustausch stattfinden kann.', 'Die Falten von B verringern die Kontaktfläche zur Luft.'], 2, 'Die Falten bei B vergrößern die innere Oberfläche. So steht bei ähnlichem Außenumriss mehr Fläche für den Gasaustausch zur Verfügung.', lungs),
    choice('Ein unbekanntes Tier atmet mit Lungen und ist wechselwarm. Welcher zusätzliche Befund stützt die Zuordnung zu den Amphibien am stärksten?', ['Es sucht gelegentlich warmen Untergrund auf.', 'Es kann schwimmen und hat eine Wirbelsäule.', 'Vier Beine und ein langer Schwanz sind sichtbar.', 'Seine Larven leben im Wasser und tragen äußere Kiemen.'], 3, 'Die Kiemenlarven sind der aussagekräftige Hinweis. Lungen und Wechselwärme kommen auch bei Reptilien vor.'),
    choice('Ein Insekt hat einen festen Panzer und gegliederte Beine. Was kann gleichzeitig auf einen Hund zutreffen?', ['Ein Chitinpanzer trägt den Körper von außen.', 'Die Beine sind durch bewegliche Gelenke unterteilt.', 'Die großen seitlichen Augen bestehen aus vielen Facetten.', 'Die Beinmuskeln sind an einer festen Außenhülle befestigt.'], 1, 'Bewegliche Beingelenke gibt es bei beiden. Beim Hund stützt ein Innenskelett den Körper.'),
  ]],
  ['Vom Körperbau zur Funktion', [
    choice('Welche Markierung zeigt auf den Körperabschnitt, an dem sowohl Flügel als auch Laufbeine ansetzen?', ['A', 'C', 'B', 'D'], 2, 'B ist der Thorax. Hier setzen die drei Beinpaare und beide Flügelpaare an.', beeBody),
    choice('Ein Versuch zeigt, dass sich eine Ameise nach Kontakt mit einem Futterstück sofort abwendet. Welche Organe eignen sich besonders, um am Kopf zugleich Tast- und Geruchsreize aufzunehmen?', ['Facettenaugen', 'Punktaugen', 'Mandibeln', 'Fühler'], 3, 'Fühler tragen unter anderem Sinneszellen für Geruch und Berührung.'),
    choice('In der feuchten Morgendämmerung kehrt ein Molch aus dem Wasser an Land zurück. Weshalb bleibt seine feuchte Haut für die Atmung nützlich?', ['Über die Haut können weiterhin Atemgase ausgetauscht werden.', 'Feuchte Haut verhindert jeden Wasserverlust.', 'Die Haut ersetzt bei allen erwachsenen Molchen die Lunge vollständig.', 'Die Feuchtigkeit verwandelt die Haut an Land in Hornschuppen.'], 0, 'Beim Molch kann zusätzlich zur Lungenatmung Gasaustausch über die feuchte Haut stattfinden.'),
    choice('Ein Schmetterling und eine Ameise treffen auf einen tief liegenden Nektartropfen. Warum hat der Schmetterling in dieser Situation einen Vorteil?', ['Seine kräftigen Kiefer können die Blütenröhre zerkleinern.', 'Sein ausrollbarer Saugrüssel erreicht Flüssigkeit am Grund der Blütenröhre.', 'Seine Mundwerkzeuge können die Blütenwand wie Stechborsten durchbohren.', 'Seine Mundwerkzeuge bilden aus festen Pflanzenteilen Nektar.'], 1, 'Die Länge und Form des Saugrüssels ermöglichen die Flüssigkeitsaufnahme tief in der Blüte.'),
    choice('Eine Eidechse kann zwischen warmem Stein, dichter Vegetation und einem kühlen Spalt wählen. Warum ist dieses Angebot für sie besonders günstig?', ['Der Spalt sorgt stets für die höchste Körpertemperatur.', 'Die Eidechse muss jeden Ort gleich lange nutzen.', 'Sie kann durch Ortswechsel sowohl Wärme aufnehmen als auch Überhitzung vermeiden.', 'Die Vielfalt verhindert, dass sich ihre Körpertemperatur überhaupt ändert.'], 2, 'Die Eidechse nutzt unterschiedlich warme Orte, um ihre Körpertemperatur durch Verhalten zu beeinflussen.'),
  ]],
  ['Atmung, Kreislauf und Entwicklung', [
    choice('In der Zeichnung sollen zwei Funktionen beschriftet werden. Welche Kombination für A und C passt?', ['A leitet Reize weiter, C befördert Hämolymphe.', 'A bewegt Hämolymphe, C leitet Reize weiter.', 'A verdaut Nahrung, C nimmt Sauerstoff aus der Luft auf.', 'A scheidet Stoffwechselabfälle aus, C verdaut Nahrung.'], 1, 'A ist das rückenseitige Röhrenherz. C markiert den bauchseitigen Nervenstrang.', organs),
    choice('Welche Reihenfolge beschreibt den Weg der Atemluft bei einer Honigbiene?', ['Tracheen → Röhrenherz → Stigmen', 'Stigmen → Hämolymphe → Tracheen', 'Stigmen → Tracheen → feine Verzweigungen am Gewebe', 'Mund → Darm → Tracheen'], 2, 'Die Luft gelangt durch Stigmen in die Tracheen und über immer feinere Verzweigungen in die Nähe der Zellen.'),
    choice('Stoffwechselabfälle befinden sich in der Hämolymphe eines Insekts. Welche Struktur gibt sie zur Ausscheidung in den Darm ab?', ['Malpighische Gefäße', 'Tracheen', 'Bauchmark', 'Röhrenherz'], 0, 'Die Malpighischen Gefäße übernehmen einen Teil der Ausscheidung, indem sie Abfallstoffe aus der Hämolymphe in den Darm leiten.'),
    choice('In einem Gelege entwickeln sich Zauneidechsen. Welche Aussage trennt Befruchtung und Entwicklung richtig?', ['Die Befruchtung erfolgt im Boden, die Entwicklung im Ei.', 'Die Befruchtung erfolgt im Ei nach dem Schlüpfen.', 'Der Embryo entwickelt sich ausschließlich im Körper des Weibchens.', 'Die Befruchtung findet im Weibchen statt. Nach der Ablage entwickelt sich der Embryo im Ei weiter.'], 3, 'Innere Befruchtung und weitere Entwicklung im abgelegten Ei sind unterschiedliche Schritte.'),
    choice('Die Hornschuppen einer Zauneidechse bremsen Wasserverlust. Welche Struktur ermöglicht trotz dieser Schutzschicht einen wirksamen Gasaustausch?', ['Die geschützte Innenfläche der Lunge', 'Die Hornschicht selbst', 'Die Hautfalten zwischen den Schuppen', 'Die geschlossene Eihülle'], 0, 'Die Lungen besitzen eine gut durchblutete innere Austauschfläche. Die Hornschuppen erfüllen eine Schutzfunktion.'),
  ]],
  ['Beobachtungen prüfen und Wissen anwenden', [
    choice('Welche Schlussfolgerung war allein aus der gezeichneten Hautprobe B möglich?', ['Das Tier legt seine Eier im Wasser ab.', 'In der Entwicklung treten Kiemen auf.', 'Die Oberfläche ist feucht dargestellt und zeigt keine regelmäßigen Hornschuppen.', 'Die Körpertemperatur lag beim Zeichnen unter 20 °C.'], 2, 'Die Abbildung gibt Hinweise auf Feuchtigkeit und Oberflächenstruktur. Temperatur und Entwicklung wären gesondert zu untersuchen.', skin),
    choice('Ein Modell stellt einen Schmetterling mit dem Werkzeug B dar. Welche Korrektur passt für einen erwachsenen Falter, der tief aus einer Blüte trinkt?', ['Werkzeug C, da es Flüssigkeit nur durch Einstechen erreicht.', 'Werkzeug A, da sich der lange Rüssel ausrollen lässt.', 'Werkzeug D, da die beiden kurzen Kiefer die Blüte festhalten.', 'B beibehalten, weil festes Packen für die Nektaraufnahme entscheidend ist.'], 1, 'A stellt den aufrollbaren Saugrüssel dar. B sind gegeneinander arbeitende, gezähnte Kiefer.', mouthparts),
    choice('Wo kann ein Beobachter im Skelettschema nachsehen, ob der Schwanz eine Fortsetzung der Wirbelsäule ist?', ['Von A entlang der vorderen Beinknochen', 'Von C entlang der Bögen um den Rumpf', 'Vom Außenrand bei D entlang des Hinterbeins', 'Von B entlang der mittleren Knochenachse nach hinten'], 3, 'B markiert die zentrale Knochenachse. Ihr Verlauf lässt sich über die Beckenregion hinaus bis in den Schwanz verfolgen.', skeleton),
    choice('Ein Kind behauptet, Tier A müsse gleichwarm sein, weil es um 16 Uhr wärmer als die Luft ist. Was ist der stärkste Einwand aus den Daten?', ['A verändert seine Körpertemperatur deutlich zwischen Morgen und Mittag. Wärme vom Sonnenplatz erklärt, warum sie trotzdem von der Lufttemperatur abweicht.', 'A wird während des ganzen Tages immer wärmer.', 'Zur gleichen Uhrzeit hat B eine höhere Temperatur, deshalb sind beide gleichwarm.', 'Wechselwarme Tiere sind zu jeder Zeit kälter als die Luft.'], 0, 'Entscheidend ist der Verlauf. Die Körpertemperatur von A steigt und fällt deutlich, obwohl sie nicht genau mit der Lufttemperatur übereinstimmt.', graph),
    choice('Unter dem Binokular sind am Kopf einer Biene zwei große seitliche Augen und drei kleine Punktaugen zu erkennen. Welche Deutung passt?', ['Die fünf Augen sind alle gleich aufgebaut.', 'Die drei Punktaugen bilden zusammen ein weiteres Facettenauge.', 'Die großen Augen bestehen aus vielen Facetten. Die Punktaugen erfassen vor allem Helligkeit.', 'Die kleinen Punktaugen sind die Hauptorgane für Geruch.'], 2, 'Die Honigbiene besitzt zwei Facettenaugen und drei Punktaugen. Diese Augen unterscheiden sich in Bau und Aufgabe.'),
  ]],
].map(([description, questions], index) => {
  const id = 'mini-test-' + (index + 1)
  return {id, exam: true, title: 'Mini-Test ' + (index + 1), description,
    items: questions.map((question, i) => ({...question, id: id + '-' + (i + 1)}))}
})

export const allBiologyRounds = [...biologyRounds, ...miniTests]
