const notes = [
  {
    id: 'skonto', page: 19, question: '11.5', title: 'چرا ۲۰ روز و نه ۳۰ روز؟',
    de: 'Die ersten zehn Tage sind in beiden Varianten verfügbar. Nur die weiteren 20 Tage kosten den Skontoabzug. Die 36 % sind die Näherung des Skripts mit 360 Tagen.',
    fa: 'در هر دو حالت تا روز دهم فرصت دارید. تنها مزیتِ از دست دادن تخفیف، ۲۰ روز مهلت بیشتر است. نرخ ۳۶ درصدی جزوه تقریبی است و با سال ۳۶۰ روزه محاسبه شده است.'
  },
  {
    id: 'leverage', page: 36, question: '11.7', title: 'درصد و واحد درصد چه فرقی دارند؟',
    de: 'Im Beispiel steigt die Rendite von 11,25 % auf 17,50 %. Das sind 6,25 Prozentpunkte oder relativ rund 55,6 %. In Aufgabe 11.7 steigt sie dagegen von 12 % auf 12,2 %.',
    fa: 'در مثال صفحهٔ ۳۶، اختلاف دو نرخ ۶٫۲۵ واحد درصد است. اگر این اختلاف را بر بازده اولیه تقسیم کنیم، رشد نسبی حدود ۵۵٫۶ درصد می‌شود. در سؤال ۱۱.۷، اعداد متفاوت‌اند و فاصلهٔ ۱۲ تا ۱۲٫۲ درصد فقط ۰٫۲ واحد درصد است.'
  },
  {
    id: 'coverage', page: 39, title: 'جدول زیمنس چه می‌گوید؟',
    de: 'Tabelle 11.15 nennt für A Werte von 0,56 bis 0,67. Damit deckt das Eigenkapital rechnerisch mehr als die Hälfte des Anlagevermögens. Die Aussage im Begleittext über eine überwiegende Fremdfinanzierung folgt daraus nicht.',
    fa: 'متن آلمانی می‌گوید بیشتر دارایی‌های ثابت با بدهی تأمین شده‌اند. اما طبق جدول، سرمایهٔ مالکان به‌تنهایی معادل ۵۶ تا ۶۷ درصد دارایی‌های ثابت است. این ارقام پایین‌تر از معیار ۸۰ درصدی جزوه‌اند، ولی از نصف بیشترند.'
  },
  {
    id: 'cashflows', page: 43, question: '11.9', title: 'علامت خرید و فروش دارایی',
    de: 'Die Beschreibung in Tabelle 11.17 kehrt die Reihenfolge um. Für die Addition wie in Tabelle 11.19 und Aufgabe 11.9 gilt: Einzahlungen aus Verkäufen minus Auszahlungen für Käufe.',
    fa: 'در عبارت جدول ۱۱.۱۷ ترتیب تفریق برعکس آمده است. برای جمع جریان‌ها طبق جدول ۱۱.۱۹ و پاسخ سؤال ۱۱.۹، پول فروش دارایی را مثبت و پول خرید را منفی بگیرید. در سؤال ۱۱.۹ خرید دارایی ۱۰ واحد پول از شرکت خارج کرده است.'
  }
];
export const lesson11PageNotes = page => notes.filter(note => note.page === page);
export const lesson11QuestionNotes = id => notes.filter(note => note.question === id);
