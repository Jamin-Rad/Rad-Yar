import {lesson9Practice} from './lesson9Practice.js';
import {lesson10Practice} from './lesson10Practice.js';
import {lesson11Practice} from './lesson11Practice.js';
import {lesson8Practice} from './lesson8Practice.js';
import {lesson7Practice} from './lesson7Practice.js';
import {lesson6Practice} from './lesson6Practice.js';
import {lesson4Practice} from './lesson4Practice.js';
import {lesson5Practice} from './lesson5Practice.js';
export const statementTranslations={
1:[
'نیازها اصولاً نامحدودند، اما کالاهای در دسترس محدودند.',
'Bedarf هر نیازی را مستقل از قدرت خرید توصیف می‌کند.',
'وقتی Bedarf در بازار تحقق پیدا کند، Nachfrage ایجاد می‌شود.',
'کمیابی فقط یعنی یک کالا اصلاً به‌صورت فیزیکی وجود نداشته باشد.',
'در اصل حداقل، هدف از پیش تعیین شده است.',
'در اصل حداکثر، منابع در دسترس از پیش تعیین شده‌اند.',
'خرید یک خودروی مشخص با کمترین قیمت ممکن، نمونهٔ اصل حداکثر است.',
'خرید بهترین خودروی ممکن با بودجه‌ای ثابت، نمونهٔ اصل حداکثر است.',
'اصل بهینه‌سازی به نسبت میان هزینه و بازده توجه می‌کند.',
'اصل اقتصادی فقط به پول مربوط است و هرگز زمان را در بر نمی‌گیرد.',
'مدیریت و اقتصاد بنگاه، تصمیم‌های اقتصادی بنگاه‌های منفرد را بررسی می‌کند.',
'علم اقتصاد هم اقتصاد خرد و هم اقتصاد کلان را در بر می‌گیرد.',
'اقتصاد خرد و مدیریت و اقتصاد بنگاه دو نام کاملاً یکسان‌اند.',
'مدیریت و اقتصاد عمومی بنگاه فقط بیمارستان‌ها را بررسی می‌کند.',
'مدیریت بیمارستان نمونه‌ای از مدیریت و اقتصاد تخصصی بنگاه است.',
'آدام اسمیت بنیان‌گذار اقتصاد کلاسیک شناخته می‌شود.',
'اسمیت رفاه را فقط به ذخیرهٔ طلای فرمانروا نسبت می‌دهد.',
'به نظر اسمیت، تقسیم کار می‌تواند بهره‌وری را افزایش دهد.',
'دست نامرئی به برنامه‌ریزی متمرکز دولتی تولید اشاره دارد.',
'در توضیح اسمیت از توسعهٔ اقتصادی، رقابت هیچ نقشی ندارد.',
'به نظر ریکاردو، تجارت حتی وقتی یک کشور هر دو کالا را ارزان‌تر تولید کند می‌تواند مفید باشد.',
'در مزیت نسبی فقط هزینهٔ مطلق تولید هر واحد تعیین‌کننده است.',
'هزینهٔ فرصت، چشم‌پوشی از بهترین گزینهٔ ازدست‌رفته را بیان می‌کند.',
'در مثال جزوه، پرتغال در شراب مزیت نسبی دارد.',
'در مثال جزوه، انگلستان در پارچه مزیت نسبی دارد.',
'تخصص‌یافتن بر اساس مزیت نسبی می‌تواند به هر دو شریک تجاری سود برساند.',
'پول در جزوه وسیلهٔ مبادله و پرداخت و نیز واحد محاسبه است.',
'واحد محاسبه اصولاً مقایسهٔ ارزش کالاهای مختلف را دشوار می‌کند.',
'پول جدا کردن خرید از فروش را ممکن می‌کند.',
'خانوارهای خصوصی معمولاً بیشتر برای نیاز دیگران تولید می‌کنند.',
'بنگاه‌ها کالا و خدمت را عمدتاً برای نیاز دیگران تولید می‌کنند.',
'واحدهای عمومی ممکن است از وظایف تعیین‌شده از راه سیاست تأثیر بگیرند.',
'مدل پورتر فقط به رقبای مستقیم موجود محدود می‌شود.',
'قدرت چانه‌زنی تأمین‌کنندگان از پنج نیروی پورتر است.',
'محصولات جایگزین و عرضه‌کنندگان تازه‌وارد در مدل پورتر یک نیروی رقابتی یکسان‌اند.',
'دارودرمانی در مقایسه با جراحی می‌تواند خدمتی جایگزین باشد.',
'هزینه‌های مبادله کاملاً با هزینه‌های مستقیم تولید یکسان‌اند.',
'نظارت بر قراردادها و اصلاح آن‌ها می‌تواند هزینهٔ مبادله ایجاد کند.',
'در تصمیم ساخت یا خرید، هم هزینهٔ تولید و هم هزینهٔ مبادله می‌توانند مهم باشند.',
'هنجارهای حرفه‌ای و مرزبندی بخش‌ها می‌توانند مانع نهادی ایجاد کنند.',
],
2:[
'اهلیت دارا شدن حق و اهلیت معامله دقیقاً یک توانایی را بیان می‌کنند.',
'اشخاص حقیقی، انسان‌ها هستند.',
'شرکت با مسئولیت محدود آلمان می‌تواند شخص حقوقی باشد.',
'کودکان زیر هفت سال اصولاً اهلیت کامل معامله دارند.',
'افراد نابالغ از هفت تا هجده سال اصولاً اهلیت محدود معامله دارند.',
'با کامل شدن هجده‌سالگی، اصولاً اهلیت کامل معامله وجود دارد.',
'هر معاملهٔ شخص دارای اهلیت محدود بدون هیچ استثنایی باطل است.',
'اعلام اراده می‌تواند از راه رفتار روشن انجام شود.',
'سکوت در هر حال به معنای پذیرش پیشنهاد قرارداد است.',
'اعلام ارادهٔ صریح می‌تواند شفاهی باشد.',
'تنظیم محضری و تصدیق عمومی بدون هیچ تفاوتی یک چیز هستند.',
'الزامات شکلی می‌توانند کارکرد اثبات و هشدار داشته باشند.',
'قرارداد اصولاً به اعلام‌های ارادهٔ منطبق بر هم نیاز دارد.',
'پیشنهاد و پذیرش اصولاً برای انعقاد قرارداد بی‌اهمیت‌اند.',
'انعقاد قرارداد و اعتبار قرارداد باید جداگانه بررسی شوند.',
'هر قرارداد ناامیدکننده از نظر اقتصادی را صرفاً به همین علت می‌توان مورد اعتراض قرار داد.',
'اشتباه صرف در انگیزه اصولاً حق اعتراض و ابطال نمی‌دهد.',
'افت ارزش سهامی که با انتظار رشد خریده شده، در جزوه اشتباه حقوقاً مهم در ویژگی اساسی شمرده می‌شود.',
'اشتباه در ویژگی حقوقاً اساسی ممکن است امکان اعتراض ایجاد کند.',
'نقص شکلی ممکن است باعث بطلان یک عمل حقوقی شود.',
'در معاملهٔ صوری، هر دو طرف می‌دانند که اعلام نباید معتبر باشد.',
'معاملهٔ صوری طبق بند ۱ مادهٔ ۱۱۷ قانون مدنی همیشه معتبر است.',
'اعتبار عمل حقوقی پنهان باید جداگانه بررسی شود.',
'در Holschuld، محل انجام و محل تحقق نتیجه اصولاً نزد متعهدند.',
'در Bringschuld، طلبکار باید تعهد را از محل متعهد تحویل بگیرد.',
'در Schickschuld، محل انجام و محل تحقق نتیجه ممکن است متفاوت باشند.',
'Firma در حقوق تجارت نام تاجر را بیان می‌کند.',
'اصل درست‌نمایی نام تجاری، اطلاعات آگاهانه گمراه‌کننده دربارهٔ بنگاه را مجاز می‌کند.',
'انحصار نام تجاری به قابل تمایز بودن آن از نام‌های تجاری موجود مربوط است.',
'تداوم نام تجاری ممکن است ادامهٔ استفاده از نام را هنگام تغییر مالک ممکن کند.',
'دفتر ثبت تجاری از جمله کارکرد انتشار و اثبات دارد.',
'اختیار تجاری معمول بدون اجازهٔ ویژه همیشه فروش ملک را هم در بر می‌گیرد.',
'نمایندهٔ دارای اختیار تجاری معمول برای گرفتن وام به اجازهٔ ویژه نیاز دارد.',
'دامنهٔ پروکورا اصولاً گسترده‌تر از اختیار تجاری معمول است.',
'پروکورا اصولاً تنها با ثبت در دفتر تجاری معتبر می‌شود.',
'نمایندهٔ دارای پروکورا هم برای فروش یا وثیقه‌گذاری ملک به اختیار ویژه نیاز دارد.',
'پتنت اصولاً فقط شکل ظاهری محصول را حمایت می‌کند.',
'علامت تجاری می‌تواند کالا یا خدمت یک عرضه‌کننده را مشخص کند.',
'طرح ثبت‌شده از شکل یک محصول حمایت می‌کند.',
'داده‌های سلامت در حفاظت از داده‌ها نیازمند حمایت ویژه‌اند.',
]};

export const explanationsDe={
1:[
'Die Knappheit der Mittel gegenüber den Bedürfnissen macht wirtschaftliches Handeln notwendig.',
'Bedarf sind Bedürfnisse, die durch Kaufkraft gedeckt sind.',
'Marktwirksamer Bedarf wird als Nachfrage bezeichnet.',
'Knappheit bezeichnet ein Verhältnis zu den Bedürfnissen und bedeutet nicht völlige Abwesenheit.',
'Das Ziel ist festgelegt; der Mitteleinsatz wird minimiert.',
'Die Mittel sind festgelegt; das Ergebnis wird maximiert.',
'Ein festgelegtes Ziel mit möglichst geringem Aufwand entspricht dem Minimalprinzip.',
'Ein festes Budget und ein möglichst gutes Ergebnis entsprechen dem Maximalprinzip.',
'Das Extremumprinzip optimiert das Verhältnis von Aufwand und Ertrag.',
'Auch Zeit, Material und Arbeitskraft sind wirtschaftliche Ressourcen.',
'Die BWL analysiert Entscheidungen und Prozesse einzelner Betriebe.',
'Mikroökonomie und Makroökonomie sind Teilbereiche der VWL.',
'Mikroökonomie gehört zur VWL und ist nicht mit BWL gleichzusetzen.',
'Die allgemeine BWL untersucht branchenübergreifende betriebliche Fragen.',
'Die Krankenhausbetriebslehre wendet betriebswirtschaftliche Fragen auf eine bestimmte Branche an.',
'Der Lehrtext bezeichnet Adam Smith als Begründer der klassischen Ökonomie.',
'Die Orientierung am fürstlichen Goldvorrat gehört zum Merkantilismus; Smith betont Produktivkräfte.',
'Spezialisierung durch Arbeitsteilung kann die Produktivität erhöhen.',
'Die unsichtbare Hand beschreibt dezentrale Koordination, keine zentrale Produktionsplanung.',
'Wettbewerb ist ein wesentlicher Bestandteil von Smiths Erklärung.',
'Komparative Vorteile hängen von unterschiedlichen Opportunitätskosten ab.',
'Entscheidend sind relative Kosten bzw. Opportunitätskosten, nicht nur absolute Stückkosten.',
'Die Produktion eines Gutes geht mit dem Verzicht auf eine alternative Verwendung der Ressourcen einher.',
'Portugal hat im Beispiel die niedrigeren Opportunitätskosten für Wein.',
'England hat im Beispiel die niedrigeren Opportunitätskosten für Tuch.',
'Unter den Modellannahmen können beide Länder durch Spezialisierung und Handel gewinnen.',
'Der Lehrtext hebt diese beiden Geldfunktionen hervor.',
'Eine gemeinsame Recheneinheit erleichtert den Wertvergleich.',
'Der Verkäufer muss nicht mehr genau das Gut benötigen, das der Käufer anbietet.',
'Haushalte dienen überwiegend dem Eigenbedarf; Fremdbedarfsdeckung kennzeichnet Betriebe.',
'Die Produktion für fremden Bedarf unterscheidet Betriebe von privaten Haushalten.',
'Öffentliche Aufgaben und politische Pläne prägen öffentliche Betriebe.',
'Das Modell umfasst neben bestehenden Wettbewerbern vier weitere Kräfte.',
'Lieferantenmacht ist eine der fünf Wettbewerbskräfte.',
'Substitute und neue Anbieter sind zwei unterschiedliche Kräfte.',
'Eine medikamentöse Therapie kann eine Operation ersetzen.',
'Produktionskosten unterscheiden sich von Such-, Vertrags-, Kontroll- und Koordinationskosten.',
'Kontrolle und Anpassung gehören zu den Kosten einer Austauschbeziehung.',
'Bei Eigenleistung oder Fremdbezug sind beide Kostenarten zu berücksichtigen.',
'Berufsbezogene Regeln und sektorale Grenzen können die Zusammenarbeit erschweren.',
],
2:[
'Rechtsfähigkeit bedeutet, Rechte und Pflichten haben zu können; Geschäftsfähigkeit betrifft wirksame eigene Rechtsgeschäfte.',
'Eine natürliche Person ist ein Mensch.',
'Die GmbH ist eine juristische Person des Privatrechts.',
'Kinder unter sieben Jahren sind grundsätzlich geschäftsunfähig.',
'In dieser Altersgruppe besteht grundsätzlich beschränkte Geschäftsfähigkeit; Zustimmung und Ausnahmen sind zu prüfen.',
'Die volle Geschäftsfähigkeit beginnt grundsätzlich mit Vollendung des achtzehnten Lebensjahres.',
'Es sind unter anderem schwebende Unwirksamkeit und lediglich rechtlich vorteilhafte Geschäfte zu unterscheiden.',
'Schlüssiges Verhalten kann eine Willenserklärung darstellen.',
'Schweigen ist grundsätzlich keine Zustimmung; Ausnahmen müssen gesondert geprüft werden.',
'Ausdrücklich bedeutet nicht zwingend schriftlich.',
'Beurkundung erfasst auch den Inhalt; Beglaubigung bestätigt grundsätzlich die Echtheit der Unterschrift.',
'Formvorschriften dienen unter anderem dem Beweis und dem Schutz vor Übereilung.',
'Angebot und Annahme müssen in den wesentlichen Punkten übereinstimmen.',
'Angebot und Annahme sind die Grundlage des Vertragsschlusses.',
'Ein Vertrag kann zustande gekommen sein, obwohl ein Wirksamkeitsmangel besteht.',
'Wirtschaftliche Enttäuschung ist für sich allein kein gesetzlicher Anfechtungsgrund.',
'Eine falsche Erwartung über die Zukunft ist grundsätzlich ein unbeachtlicher Motivirrtum.',
'Der Lehrtext ordnet die enttäuschte Kurserwartung als Motivirrtum ein.',
'Das Material des Rings ist im Beispiel eine wesentliche Eigenschaft.',
'Die Missachtung einer gesetzlich erforderlichen Form kann zur Nichtigkeit führen.',
'Die Beteiligten sind sich über die fehlende Geltung der Erklärung einig.',
'§ 117 Abs. 1 BGB bestimmt die Nichtigkeit des Scheingeschäfts.',
'Das verdeckte Geschäft unterliegt seinen eigenen Wirksamkeitsvoraussetzungen.',
'Der Schuldner hält die Leistung an seinem Ort bereit; der Gläubiger holt sie ab.',
'Bei der Bringschuld muss der Schuldner am Ort des Gläubigers leisten.',
'Bei der Schickschuld liegt die Leistungshandlung beim Schuldner, der Erfolg beim Gläubiger.',
'Die Firma ist der kaufmännische Name und nicht das Unternehmen selbst.',
'Firmenwahrheit verbietet irreführende Angaben.',
'Die Firma muss sich von den maßgeblichen bereits bestehenden Firmen unterscheiden.',
'Unter den gesetzlichen Voraussetzungen ist die Fortführung des Namens möglich.',
'Publikation und Beweis sind zwei Funktionen des Handelsregisters.',
'Für Grundstücksveräußerung oder -belastung ist eine besondere Ermächtigung erforderlich.',
'Die gewöhnliche Handlungsvollmacht umfasst eine Darlehensaufnahme nicht automatisch.',
'Die Prokura hat einen weitergehenden gesetzlich bestimmten Umfang.',
'Die Prokura wirkt grundsätzlich bereits mit ihrer Erteilung; die Eintragung ist deklaratorisch.',
'Auch die Prokura benötigt hierfür eine besondere Grundstücksbefugnis.',
'Die äußere Gestaltung wird durch Design geschützt; Patente betreffen technische Erfindungen.',
'Marken dienen der Kennzeichnung und Unterscheidung von Waren oder Dienstleistungen.',
'Der Designschutz betrifft die äußere Gestaltung des Erzeugnisses.',
'Die Verarbeitung von Gesundheitsdaten erfordert besonderen Datenschutz.',
]};

statementTranslations[5]=lesson5Practice.map(q=>q.fa);
explanationsDe[5]=lesson5Practice.map(q=>q.whyDe);

statementTranslations[4]=lesson4Practice.map(q=>q.fa);
explanationsDe[4]=lesson4Practice.map(q=>q.whyDe);

statementTranslations[6]=lesson6Practice.map(q=>q.fa);
explanationsDe[6]=lesson6Practice.map(q=>q.whyDe);

statementTranslations[7]=lesson7Practice.map(p=>p.fa);
explanationsDe[7]=lesson7Practice.map(p=>p.whyDe);

statementTranslations[8]=lesson8Practice.map(p=>p.fa);
explanationsDe[8]=lesson8Practice.map(p=>p.whyDe);

statementTranslations[9]=lesson9Practice.map(p=>p.fa);
explanationsDe[9]=lesson9Practice.map(p=>p.whyDe);

statementTranslations[10]=lesson10Practice.map(p=>p.fa);
statementTranslations[11]=lesson11Practice.map(p=>p.fa);
explanationsDe[10]=lesson10Practice.map(p=>p.whyDe);
explanationsDe[11]=lesson11Practice.map(p=>p.whyDe);
