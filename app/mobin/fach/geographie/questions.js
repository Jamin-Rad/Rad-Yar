import {advancedRows} from './advancedQuestions'

const topics = [
  {
    title: 'Europa als Kontinent', pages: '196–197',
    note: 'Orientiere dich an Meeren, Gebirgen und der vereinbarten Grenze zu Asien.',
    rows: [
      ['Welcher Ozean liegt westlich von Europa?', 'Atlantik', 'Pazifik', 'Indischer Ozean', 'Südlicher Ozean', 'Europas Westküste liegt am Atlantik.'],
      ['Welches Meer liegt zwischen Südeuropa und Nordafrika?', 'Mittelmeer', 'Ostsee', 'Nordsee', 'Kaspisches Meer', 'Das Mittelmeer trennt große Teile Südeuropas von Nordafrika.'],
      ['Welches Gebirge gehört zur üblichen Ostgrenze Europas?', 'Ural', 'Alpen', 'Pyrenäen', 'Karpaten', 'Der Ural gehört zur vereinbarten Grenze zwischen Europa und Asien.'],
      ['Warum verwendet man die Bezeichnung Eurasien?', 'Europa und Asien bilden eine zusammenhängende Landmasse.', 'Europa liegt vollständig auf Inseln.', 'Europa und Asien sind durch einen Ozean getrennt.', 'Alle Staaten beider Erdteile haben dieselbe Währung.', 'Eurasien bezeichnet die gemeinsame Landmasse der beiden Erdteile.'],
      ['Warum ist Europas Ostgrenze weniger eindeutig als die Westgrenze?', 'Im Osten geht die Landmasse in Asien über.', 'Im Westen liegt eine durchgehende Gebirgskette.', 'Im Osten gibt es keine Staaten.', 'Im Westen verläuft die Grenze am Äquator.', 'Der Atlantik bildet im Westen eine natürliche Grenze. Im Osten braucht man eine vereinbarte Grenzlinie.'],
      ['Welche Küstenfolge passt zu Europa von Westen über Norden nach Süden?', 'Atlantik · Nordpolarmeer · Mittelmeer', 'Pazifik · Atlantik · Ostsee', 'Mittelmeer · Ostsee · Nordpolarmeer', 'Indischer Ozean · Nordsee · Atlantik', 'Der Atlantik liegt westlich, das Nordpolarmeer nördlich und das Mittelmeer südlich von Europa.'],
      ['Welche Beschreibung passt zu einer Reise von Lissabon zum Ural?', 'Vom Atlantik in Richtung Osten zur Grenze nach Asien', 'Vom Mittelmeer nach Norden zum Polarkreis', 'Von Osteuropa in Richtung Westen nach Portugal', 'Von einer Insel im Atlantik nach Nordafrika', 'Lissabon liegt in Portugal am Atlantik. Der Ural liegt weit im Osten.'],
      ['Welches Gewässer liegt an der üblichen Grenzlinie zwischen Europa und Asien?', 'Kaspisches Meer', 'Nordsee', 'Ärmelkanal', 'Ostsee', 'Die Grenzlinie folgt unter anderem dem Uralgebirge und dem Uralfluss bis zum Kaspischen Meer.'],
      ['Warum kann ein Staat sowohl in Europa als auch in Asien liegen?', 'Sein Staatsgebiet kann die vereinbarte Kontinentalgrenze überschreiten.', 'Staatsgrenzen verlaufen immer durch Meere.', 'Kontinentalgrenzen ändern sich mit dem Wetter.', 'Alle Länder am Mittelmeer gehören zu beiden Erdteilen.', 'Ein Staat wie Russland erstreckt sich über die vereinbarte Grenze hinweg.'],
    ],
  },
  {
    title: 'Europas Landschaften', pages: '198–199',
    note: 'Erkenne Tiefland, Mittelgebirge, Hochgebirge und Küsten an ihren Merkmalen.',
    rows: [
      ['Welche Beschreibung passt zu einem Tiefland?', 'Weite Flächen mit geringen Höhenunterschieden', 'Hohe, schroffe Gipfel und Gletscher', 'Eine durchgehend steile Felswand', 'Ein schmales Tal zwischen Hochgipfeln', 'Tiefländer liegen niedrig und sind häufig flach bis sanft wellig.'],
      ['Zu welcher Landschaftsform gehören die Alpen?', 'Hochgebirge', 'Tiefland', 'Mittelgebirge', 'Küstenlandschaft', 'Die Alpen haben hohe Gipfel, viel Relief und in hohen Lagen Gletscher.'],
      ['Was ist typisch für viele Mittelgebirge?', 'Abgerundete Bergkuppen und eingeschnittene Täler', 'Durchgehender Sandstrand', 'Eine fast ebene Marsch', 'Gletscher bis in die Talsohle', 'Viele Mittelgebirge zeigen abgerundete Höhen und gegliederte Täler.'],
      ['Wodurch unterscheidet sich eine Steilküste von einer Flachküste?', 'Das Land fällt am Meer steil ab.', 'Sie liegt immer weiter nördlich.', 'Das Wasser enthält weniger Salz.', 'Die Wellen erreichen das Ufer nie.', 'Bei einer Steilküste trennt ein steiler Hang oder ein Kliff Land und Meer.'],
      ['Eine Region liegt überwiegend unter 200 m und zeigt weite Ackerflächen. Welche Landschaftsform passt am besten?', 'Tiefland', 'Hochgebirge', 'Steilküste', 'Gletschergebiet', 'Niedrige Lage und wenig Relief sprechen hier für ein Tiefland.'],
      ['Eine Straße muss zwischen steilen Hängen einen Pass überqueren. Wodurch wird der Bau erschwert?', 'Durch große Höhenunterschiede und steile Hänge', 'Durch geringe Hangneigung', 'Durch die Gezeiten an der Nordsee', 'Durch fehlende Höhenunterschiede', 'Große Höhenunterschiede verlangen häufig Kehren, Brücken oder Tunnel.'],
      ['Welche Merkmalskombination weist am stärksten auf ein Hochgebirge hin?', 'Schroffe Gipfel, steile Täler und Eis in hohen Lagen', 'Sanfte Kuppen, niedrige Höhe und breite Täler', 'Marschen, Sandbänke und Deiche', 'Hügelland mit gleichmäßig flachen Hängen', 'Entscheidend ist die Kombination aus großer Höhe und stark ausgeprägtem Relief.'],
      ['Wie kann Brandung eine Felsenküste verändern?', 'Sie trägt Gestein am Fuß des Kliffs ab.', 'Sie hebt den gesamten Kontinent gleichmäßig an.', 'Sie macht den Fels unabhängig vom Gestein härter.', 'Sie bildet unmittelbar einen Gletscher.', 'Wellen können das Kliff unterhöhlen. Gestein kann nachbrechen und die Küstenlinie zurückweichen.'],
      ['Was zeigt eine Karte mit Höhenfarben hauptsächlich?', 'Die Höhe des Geländes über dem Meeresspiegel', 'Den Niederschlag in jedem Monat', 'Die Bevölkerungsdichte', 'Die Grenze zwischen Sprachen', 'Die Legende übersetzt die Farben in Höhenstufen.'],
    ],
  },
  {
    title: 'Vielfalt und Einheit', pages: '200–201',
    note: 'Unterscheide den Kontinent Europa von der Europäischen Union.',
    rows: [
      ['Was ist die Europäische Union (EU)?', 'Ein Zusammenschluss von Staaten', 'Eine Landschaft im Süden Europas', 'Ein einzelner Staat', 'Die Bezeichnung für den Erdteil Europa', 'EU und Europa bezeichnen unterschiedliche Dinge: einen Staatenverbund und einen Erdteil.'],
      ['Welches Beispiel zeigt kulturelle Vielfalt in Europa?', 'Unterschiedliche Sprachen und regionale Traditionen', 'Eine einzige Sprache in allen Regionen', 'Eine überall gleiche Landschaft', 'Ein überall gleiches Klima', 'Sprachen und Traditionen zeigen, wie vielfältig Regionen und Gesellschaften sind.'],
      ['Wofür steht der Euro?', 'Eine gemeinsame Währung vieler EU-Staaten', 'Eine Sprache für ganz Europa', 'Eine Gebirgskette am Rand Europas', 'Eine Bezeichnung für alle Hauptstädte', 'Der Euro wird von vielen EU-Staaten gemeinsam als Währung verwendet.'],
      ['Welches Land liegt in Europa und gehört nicht zur EU?', 'Norwegen', 'Deutschland', 'Frankreich', 'Polen', 'Norwegen liegt in Nordeuropa und ist kein EU-Mitglied.'],
      ['Wie kann Zusammenarbeit trotz verschiedener Sprachen gelingen?', 'Staaten vereinbaren gemeinsame Regeln für bestimmte Bereiche.', 'Alle Regionen geben ihre Sprachen auf.', 'Alle Länder werden zu einer einzigen Stadt.', 'Jedes Land hat automatisch dieselben Traditionen.', 'Gemeinsame Regeln und Absprachen ermöglichen Zusammenarbeit über Grenzen hinweg.'],
      ['Was wäre auf einer politischen Karte typischerweise leichter zu erkennen als auf einer Klimakarte?', 'Staatsgrenzen und Hauptstädte', 'Die wärmsten Monate', 'Die Menge des Jahresniederschlags', 'Die natürliche Vegetation', 'Politische Karten zeigen Staaten und Städte. Klimakarten zeigen Klimamerkmale.'],
      ['Warum kann eine Karte der EU andere Grenzen zeigen als eine Karte Europas?', 'Die EU umfasst ihre Mitgliedstaaten. Europa wird geografisch abgegrenzt.', 'Die EU zeigt nur Höhenstufen.', 'Der Erdteil besteht ausschließlich aus der Eurozone.', 'Beide Karten zeigen grundsätzlich dieselben Grenzen.', 'Die Mitgliedschaft und die Lage auf dem Kontinent sind verschiedene Kriterien.'],
      ['Welches Beispiel zeigt Einheit und Vielfalt zugleich?', 'Staaten arbeiten zusammen und behalten unterschiedliche Amtssprachen.', 'Alle Menschen sprechen nur eine Sprache.', 'Jede Region betreibt Landwirtschaft auf dieselbe Weise.', 'Die Temperatur ist in jedem Land gleich.', 'Politische Zusammenarbeit ist mit sprachlicher Vielfalt vereinbar.'],
      ['Wie prüfst du, ob eine eingefärbte Fläche in einer Europakarte ein EU-Land bezeichnet?', 'Ich lese die Legende und prüfe das Thema der Karte.', 'Ich gehe davon aus, dass jede Farbe EU bedeutet.', 'Ich zähle die eingezeichneten Flüsse.', 'Ich suche den höchsten Berg in der Fläche.', 'Erst die Legende zeigt, welche Aussage eine Farbe hat.'],
    ],
  },
  {
    title: 'Orientierung und Kartenarbeit', pages: '202–203',
    note: 'Übe Lagebeziehungen, Hauptstädte, Legende und Maßstab.',
    rows: [
      ['Welche Hauptstadt gehört zu Spanien?', 'Madrid', 'Lissabon', 'Rom', 'Warschau', 'Madrid ist die Hauptstadt Spaniens. Lissabon gehört zu Portugal.'],
      ['Welches Land liegt unmittelbar östlich von Deutschland?', 'Polen', 'Frankreich', 'Belgien', 'Niederlande', 'Polen grenzt im Osten an Deutschland.'],
      ['Welche Halbinsel umfasst Spanien und Portugal?', 'Iberische Halbinsel', 'Skandinavische Halbinsel', 'Balkanhalbinsel', 'Apenninenhalbinsel', 'Spanien und Portugal liegen auf der Iberischen Halbinsel im Südwesten Europas.'],
      ['Welche Himmelsrichtung liegt auf einer nach Norden ausgerichteten Karte rechts?', 'Osten', 'Westen', 'Norden', 'Süden', 'Wenn Norden oben liegt, befindet sich Osten rechts.'],
      ['Auf einer Karte entsprechen 2 cm genau 100 km. Zwei Orte liegen 6 cm auseinander. Wie groß ist ihre Luftlinienentfernung?', '300 km', '50 km', '200 km', '600 km', 'Ein Zentimeter entspricht 50 km. 6 × 50 km ergeben 300 km.'],
      ['Ein Ort liegt oberhalb und links der Kartenmitte. Der Nordpfeil zeigt nach oben. Wo liegt der Ort vom Mittelpunkt aus?', 'Nordwestlich', 'Nordöstlich', 'Südwestlich', 'Südöstlich', 'Oben bedeutet Norden und links Westen. Zusammen ergibt das Nordwesten.'],
      ['Welche Stadt liegt in Italien und welche in Frankreich?', 'Rom · Paris', 'Paris · Rom', 'Madrid · Paris', 'Rom · Lissabon', 'Rom ist Italiens Hauptstadt und Paris ist Frankreichs Hauptstadt.'],
      ['Der Maßstab beträgt 1 : 5 000 000. Welche Entfernung entsprechen 4 cm?', '200 km', '20 km', '50 km', '2 000 km', '5 000 000 cm sind 50 km. Vier Zentimeter stehen also für 200 km.'],
      ['Welche Reihenfolge passt ungefähr von Westen nach Osten?', 'Portugal · Deutschland · Polen', 'Polen · Deutschland · Portugal', 'Deutschland · Portugal · Polen', 'Deutschland · Polen · Portugal', 'Portugal liegt weiter westlich als Deutschland. Polen liegt östlich von Deutschland.'],
    ],
  },
  {
    title: 'Taiga und Klima im Norden', pages: '206–207',
    note: 'Verbinde kalte Winter und kurze Sommer mit der Verbreitung des Nadelwaldes.',
    rows: [
      ['Wie heißt der große boreale Nadelwaldgürtel?', 'Taiga', 'Tundra', 'Steppe', 'Regenwald', 'Die Taiga ist der Nadelwaldgürtel der kalten gemäßigten Breiten.'],
      ['Welche Baumgruppe ist in der Taiga typisch?', 'Nadelbäume wie Kiefer und Fichte', 'Palmen und Mangroven', 'Immergrüne Olivenbäume', 'Pappeln und Platanen als einzige Bäume', 'Kälteverträgliche Nadelbäume prägen große Teile der Taiga.'],
      ['Was bedeutet Vegetationszeit?', 'Zeitraum im Jahr, in dem Pflanzen wachsen können', 'Zeit, in der alle Wälder gefällt werden', 'Anzahl der Regentage im Januar', 'Zeitraum zwischen zwei Schneefällen', 'Pflanzen brauchen unter anderem ausreichend Wärme zum Wachsen.'],
      ['Wo liegt die Tundra in Bezug auf die Taiga in Nordeuropa?', 'Weiter nördlich', 'Weiter südlich', 'Nur an der Mittelmeerküste', 'Ausschließlich in Tiefländern Mitteleuropas', 'Weiter im Norden wird es für geschlossene Wälder zu kalt. Dort folgt die Tundra.'],
      ['Weshalb helfen schmale Nadeln mit Wachsschicht im Winter?', 'Sie begrenzen Wasserverlust bei gefrorenem Boden.', 'Sie verhindern, dass Sonnenlicht die Oberfläche erreicht.', 'Sie erzeugen Wärme für den gefrorenen Boden.', 'Sie speichern den gesamten Jahresniederschlag.', 'Bei Frost nehmen Wurzeln wenig Wasser auf. Eine geringe Verdunstung schützt den Baum.'],
      ['Warum wachsen in der Tundra kaum Bäume?', 'Die warme Zeit ist zu kurz und die Temperaturen sind oft zu niedrig.', 'Es gibt dort das ganze Jahr kein Licht.', 'Die Böden liegen überall unter dem Meeresspiegel.', 'Dort ist es das ganze Jahr besonders heiß.', 'Kälte und eine kurze Vegetationszeit begrenzen das Wachstum. Moose, Flechten und Zwergsträucher sind typisch.'],
      ['Ein Ort hat lange Frostwinter und nur eine kurze warme Phase. Welche Eigenschaft passt zu seiner Vegetationszeit?', 'Sie ist kürzer als an einem Ort mit langem, mildem Frühjahr und Herbst.', 'Sie dauert immer zwölf Monate.', 'Sie hängt nur von der Lage am Fluss ab.', 'Sie verlängert sich mit jedem Frosttag.', 'Eine kürzere warme Phase verkürzt die mögliche Wachstumszeit.'],
      ['Eine Fichte hat eine schlanke, kegelförmige Krone. Welche Erklärung passt?', 'Schnee rutscht eher ab und belastet die Äste weniger.', 'Die Krone sammelt mehr Schnee auf waagerechten Ästen.', 'Die Form verhindert Niederschlag.', 'Die Krone macht den Boden frostfrei.', 'Die geneigte Krone erleichtert das Abrutschen von Schnee.'],
      ['Welche Beobachtung passt beim Übergang vom Nadelwald zur Tundra?', 'Die Bäume werden seltener und niedriger.', 'Der geschlossene Wald wird immer höher.', 'Die Vegetationszeit wird nach Norden länger.', 'Die Zahl der Palmen steigt.', 'Auf dem Weg zur Baumgrenze nimmt das Baumwachstum unter kälteren Bedingungen ab.'],
    ],
  },
  {
    title: 'Holzwirtschaft und Nachhaltigkeit', pages: '208–209',
    note: 'Verfolge den Weg vom Wald zum Produkt und beurteile die Nutzung.',
    rows: [
      ['Was stellt ein Sägewerk aus Baumstämmen her?', 'Bretter und Balken', 'Steinsalz und Zement', 'Milch und Käse', 'Eisen und Stahl', 'Ein Sägewerk schneidet Stämme unter anderem zu Brettern und Balken.'],
      ['Welcher Stoff dient zur Papierherstellung?', 'Zellstoff aus Holzfasern', 'Kochsalz aus Meerwasser', 'Kalk aus Steinbrüchen', 'Eisen aus Erz', 'Zellstoff besteht vor allem aus Fasern, die etwa aus Holz gewonnen werden.'],
      ['Was bedeutet nachhaltige Holznutzung für den Holzvorrat?', 'Langfristig wird höchstens so viel Holz genutzt, wie nachwächst.', 'Jedes Jahr werden alle Bäume derselben Fläche gefällt.', 'Es zählt nur, wie schnell das Holz verkauft wird.', 'Nach einer Ernte braucht der Wald keine Verjüngung.', 'Der Nachwuchs muss die Entnahme langfristig ausgleichen. Auch Boden und Arten gehören zum Waldschutz.'],
      ['Warum ist ein Hafen in der Nähe eines Holzwerks nützlich?', 'Große Mengen Holzprodukte können per Schiff transportiert werden.', 'Im Hafen wächst Holz schneller.', 'Meerwasser ersetzt die Holzfasern.', 'Die Lage am Wasser macht den Wald unabhängig vom Klima.', 'Ein Hafen erleichtert den Transport großer Mengen zu anderen Standorten.'],
      ['Welche Reihenfolge zeigt den Weg zum Papier richtig?', 'Holzernte · Zellstoffherstellung · Papierproduktion', 'Papierproduktion · Zellstoffherstellung · Holzernte', 'Zellstoffherstellung · Holzernte · Papierproduktion', 'Holzernte · Papierproduktion · Zellstoffherstellung', 'Zuerst wird Holz geerntet, anschließend werden Fasern aufbereitet und zu Papier verarbeitet.'],
      ['Warum schont eine bodenschonende Ernte den Wald?', 'Weniger Verdichtung schützt Bodenporen und Wurzeln.', 'Verdichteter Boden lässt mehr Luft herein.', 'Tiefe Fahrspuren verbessern den Standort immer.', 'Boden spielt für junge Bäume keine Rolle.', 'Ein wenig verdichteter Boden lässt Wasser und Luft besser zu den Wurzeln gelangen.'],
      ['Ein Wald wächst pro Jahr um 900 m³. Es werden dauerhaft 1 200 m³ pro Jahr entnommen. Was passiert mit dem Holzvorrat unter diesen Annahmen?', 'Er sinkt um 300 m³ pro Jahr.', 'Er steigt um 300 m³ pro Jahr.', 'Er bleibt gleich.', 'Er steigt um 2 100 m³ pro Jahr.', 'Zuwachs minus Entnahme: 900 − 1 200 = −300 m³.'],
      ['Welche Maßnahme unterstützt mehrere Ziele nachhaltiger Waldwirtschaft?', 'Nachwuchs sichern und empfindliche Waldflächen schützen', 'Gleichmäßig alle alten und jungen Bäume entfernen', 'Holzernte planen, ohne den Zuwachs zu betrachten', 'Waldwege in jeder nassen Fläche verbreitern', 'Verjüngung sichert den Holzvorrat. Schutzflächen erhalten Lebensräume und empfindliche Böden.'],
      ['Warum kann man Sägespäne und Holzreste weiterverwenden?', 'Sie können Rohstoff für Platten oder Energiegewinnung sein.', 'Sie wachsen im Werk zu neuen Stämmen.', 'Sie bestehen aus Metall und werden eingeschmolzen.', 'Sie machen alle Transporte überflüssig.', 'Aus Restholz können etwa Platten entstehen. Geeignete Reste lassen sich energetisch nutzen.'],
    ],
  },
  {
    title: 'Laubwald und Klimadiagramme', pages: '210–211',
    note: 'Erkläre den Laubfall und vergleiche Seeklima und Kontinentalklima.',
    rows: [
      ['Wozu dient der Laubabwurf im Herbst?', 'Der Baum verringert seinen Wasserverlust im Winter.', 'Der Baum nimmt dadurch im Winter mehr Wasser auf.', 'Die Wurzeln verlieren ihre Funktion.', 'Der Sommer beginnt früher.', 'Wenn der Boden gefroren ist, nehmen Wurzeln weniger Wasser auf. Ohne Blätter verdunstet weniger Wasser.'],
      ['Welche Baumart ist ein Laubbaum?', 'Buche', 'Fichte', 'Kiefer', 'Tanne', 'Buchen tragen breite Blätter. Fichten, Kiefern und Tannen tragen Nadeln.'],
      ['Was zeigen die blauen Balken in einem üblichen Klimadiagramm?', 'Monatlichen Niederschlag in Millimetern', 'Die Temperatur in Grad Celsius', 'Die Höhe des Ortes', 'Die Zahl der Baumarten', 'Balken zeigen den monatlichen Niederschlag. Die Temperatur wird als Kurve dargestellt.'],
      ['Warum sind die Winter an vielen atlantischen Küsten milder als im Landesinneren?', 'Das Meer kühlt langsamer ab und gibt gespeicherte Wärme ab.', 'Land speichert mehr Wärme als ein Ozean.', 'Küsten liegen immer näher am Äquator.', 'Der Wind verhindert jede Abkühlung.', 'Wasser erwärmt und kühlt sich langsamer als Land. Das dämpft Temperaturschwankungen.'],
      ['Welche Temperaturspanne weist eher auf Seeklima hin, wenn beide Orte etwa auf gleicher Breite und Höhe liegen?', 'Januar 5 °C, Juli 17 °C', 'Januar −8 °C, Juli 23 °C', 'Januar −12 °C, Juli 24 °C', 'Januar −16 °C, Juli 22 °C', 'Die erste Spanne beträgt nur 12 °C. Geringe jährliche Unterschiede passen zum ausgleichenden Einfluss des Meeres.'],
      ['Januar ist der kälteste und Juli der wärmste Monat. Wie groß ist die jährliche Temperaturspanne an Station B?', '25 °C', '17 °C', '21 °C', '−25 °C', 'Die Spanne ist der größte minus der kleinste Wert: 21 − (−4) = 25.'],
      ['Zwei Orte liegen ungefähr auf gleicher Breite und Höhe. A hat 12 °C, B 28 °C Jahresschwankung. Wo ist der Meereseinfluss eher stärker?', 'Bei A', 'Bei B', 'Bei beiden gleich', 'Nur bei dem Ort mit mehr Einwohnern', 'Die geringere Temperaturschwankung spricht bei A für einen stärkeren Meereseinfluss.'],
      ['Vergleiche an Station A den Juli mit dem Juni. Wie ändern sich Temperatur und Niederschlag?', 'Im Juli ist es wärmer und der Niederschlag ist geringer.', 'Im Juli ist es kälter und der Niederschlag ist höher.', 'Im Juli steigen Temperatur und Niederschlag.', 'Im Juli sinken Temperatur und Niederschlag.', 'Die Temperatur steigt von 15 auf 17 °C. Der Niederschlag sinkt von 70 auf 62 mm.'],
      ['Welche Kette erklärt die Gefahr der Frosttrocknis bei Laubbäumen?', 'Boden friert · Wurzeln nehmen wenig Wasser auf · Blätter können weiter Wasser abgeben', 'Boden friert · mehr Wasser gelangt in die Wurzeln · alle Blätter wachsen weiter', 'Boden taut · die Wurzeln hören auf zu arbeiten · die Verdunstung fällt aus', 'Es regnet · die Blätter verdunsten nie Wasser · die Krone friert durch', 'Bei Frost kann der Wasserverlust der Blätter größer sein als die Wasseraufnahme der Wurzeln.'],
    ],
  },
  {
    title: 'Landwirtschaft und Böden', pages: '212–213',
    note: 'Erkläre die Standortwahl und wie Fruchtfolge und Düngung den Boden beeinflussen.',
    rows: [
      ['Welche Kombination begünstigt den Ackerbau?', 'Fruchtbarer Boden, genug Niederschlag und flaches Gelände', 'Starkes Gefälle, dünner Boden und kurzer Sommer', 'Oft gefrorener Boden und wenig Wärme', 'Steile Felswände mit kaum Boden', 'Pflanzen brauchen Wasser und Nährstoffe. Flache Flächen sind leichter zu bearbeiten.'],
      ['Was ist Schwarzerde?', 'Ein besonders humusreicher, häufig sehr fruchtbarer Boden', 'Ein aus Lava gebildeter Gesteinsblock ohne Humus', 'Ein Boden, der immer mit Wasser bedeckt ist', 'Eine andere Bezeichnung für Meersand', 'Schwarzerde hat meist einen mächtigen dunklen Oberboden, der reich an Humus ist.'],
      ['Was bedeutet Fruchtfolge?', 'Auf einem Feld werden nacheinander unterschiedliche Kulturen angebaut.', 'Jahr für Jahr wächst dieselbe Kultur auf einem Feld.', 'Alle Pflanzen werden jeden Tag neu gesetzt.', 'Ackerland wird dauerhaft in Bauland umgewandelt.', 'Die Abfolge verschiedener Kulturen hilft, einseitigen Nährstoffentzug und manche Krankheiten zu begrenzen.'],
      ['Was ist ein Ziel der Gründüngung?', 'Pflanzen bedecken und verbessern den Boden.', 'Der offene Boden bleibt dauerhaft unbepflanzt.', 'Alle Bodentiere werden entfernt.', 'Man erhöht die Hangneigung.', 'Gründüngungspflanzen bedecken den Boden. Ihre Pflanzenmasse kann zur Humusbildung beitragen.'],
      ['Warum gibt es in kühlen, feuchten Mittelgebirgslagen oft Grünland?', 'Gras gedeiht dort, wo Ackerbau durch Klima oder Hanglage erschwert ist.', 'Gräser wachsen nur auf steilem Fels.', 'Viehhaltung ist nur oberhalb der Waldgrenze möglich.', 'Ackerbau ist in allen Mittelgebirgen verboten.', 'Weiden und Wiesen eignen sich für Lagen, in denen Getreideanbau schwieriger ist.'],
      ['Ein Betrieb hat auf einem Feld jahrelang dieselbe Kultur angebaut. Warum kann ein Wechsel helfen?', 'Andere Kulturen nutzen den Boden anders und unterbrechen manche Schädlingszyklen.', 'Ein Wechsel macht jede Düngung grundsätzlich überflüssig.', 'Ein Wechsel verhindert jeden Niederschlag.', 'Ein Wechsel schafft automatisch ebenes Land.', 'Unterschiedliche Kulturen haben verschiedene Ansprüche. Der Wechsel begrenzt einige typische Probleme des Daueranbaus.'],
      ['Welcher Standort eignet sich bei ähnlichem Klima eher für Getreide?', 'Ebene mit tiefgründigem, fruchtbarem Boden', 'Steiler Hang mit flachgründigem, steinigem Boden', 'Ganzjährig nasser Uferstreifen', 'Gebiet mit offenem Fels ohne Boden', 'Tiefgründiger Boden bietet Platz für Wurzeln und speichert Wasser. Die Ebene lässt sich leicht bearbeiten.'],
      ['Warum wird Dünger möglichst an den Bedarf der Pflanzen angepasst?', 'Überzählige Nährstoffe können ins Grundwasser oder in Gewässer gelangen.', 'Zu viel Dünger wird vollständig von jeder Pflanze aufgenommen.', 'Dünger ersetzt immer fehlendes Licht.', 'Die Menge beeinflusst nur die Farbe der Maschinen.', 'Eine bedarfsgerechte Menge hilft, Nährstoffverluste und Gewässerbelastung zu verringern.'],
      ['Wie kann eine Zwischenfrucht den Boden nach der Ernte vor Erosion schützen?', 'Blätter bedecken den Boden und Wurzeln halten ihn fest.', 'Sie lässt Regen ungebremst auf nackten Boden treffen.', 'Sie ersetzt alle Bodenporen durch Steine.', 'Sie erhöht die Windgeschwindigkeit am Boden.', 'Bodenbedeckung und Wurzeln verringern das Abtragen durch Wasser und Wind.'],
    ],
  },
]

const climateSamples = {
  '7-6': {title: 'Station B', rows: [['Januar', '−4 °C', '30 mm'], ['April', '7 °C', '40 mm'], ['Juli', '21 °C', '76 mm'], ['Oktober', '8 °C', '49 mm']]},
  '7-8': {title: 'Station A', rows: [['Mai', '12 °C', '61 mm'], ['Juni', '15 °C', '70 mm'], ['Juli', '17 °C', '62 mm'], ['August', '17 °C', '72 mm']]},
}

function question(row, topicIndex, rowIndex) {
  const [prompt, answer, ...rest] = row
  const explanation = rest.pop()
  const options = [answer, ...rest]
  const shift = (topicIndex * 3 + rowIndex) % options.length
  const id = `${topicIndex + 1}-${rowIndex + 1}`
  return {
    id,
    title: topics[topicIndex].title,
    pages: topics[topicIndex].pages,
    prompt, answer, explanation,
    climate: climateSamples[id],
    options: [...options.slice(shift), ...options.slice(0, shift)],
  }
}

function mixed(rowIndex, offset) {
  return topics.map((_, index) => {
    const topicIndex = (index + offset) % topics.length
    const row = rowIndex < 9 ? topics[topicIndex].rows[rowIndex] : advancedRows[topicIndex][rowIndex - 9]
    return question(row, topicIndex, rowIndex)
  })
}

export const initialRounds = [
  ...topics.map((topic, index) => ({
    id: `topic-${index + 1}`, type: 'topic', title: topic.title,
    meta: `S. ${topic.pages}`, description: topic.note,
    items: topic.rows.slice(0, 4).map((row, rowIndex) => question(row, index, rowIndex)),
  })),
  ...[4, 5].map((row, i) => ({
    id: `mixed-${i + 1}`, type: 'mixed', title: `Gemischte Runde ${i + 1}`,
    description: 'Eine Aufgabe pro Thema mit direkter Rückmeldung.',
    items: mixed(row, i * 3),
  })),
  ...[6, 7, 8].map((row, i) => ({
    id: `exam-${i + 1}`, type: 'exam', title: `Probe-Klassenarbeit ${i + 1}`,
    description: 'Alle acht Themen. Die Lösungen erscheinen nach der Abgabe.',
    items: mixed(row, i * 2),
  })),
]

export const geographyRounds = initialRounds.map((round, index) => {
  const topic = round.type === 'topic'
  const added = topic
    ? advancedRows[index].slice(0, 4).map((row, i) => question(row, index, 9 + i))
    : mixed(index - 4 + 9, (index + 1) % topics.length)
  return {
    ...round,
    id: round.id + '-plus',
    description: round.type === 'mixed' ? 'Zwei Aufgaben pro Thema mit direkter Rückmeldung.' : round.description,
    items: [...round.items, ...added],
  }
})

export const geographyRoundById = Object.fromEntries([...initialRounds, ...geographyRounds].map(round => [round.id, round]))
