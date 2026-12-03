export const shoulderProId = 'schulter-pro'
export const shoulderProTitle = { de: 'Schulter Pro', en: 'Shoulder Pro', fa: 'شانه پرو' }

export const shoulderProCardTopic = {
  id: shoulderProId,
  title: shoulderProTitle,
  subtitle: { de: 'Bildzeichen, Fallentscheidungen und Befundung', en: 'Imaging signs, case decisions and reporting', fa: 'نشانه‌های تصویری، استدلال بالینی و گزارش' },
  chapter: shoulderProTitle.de,
  area: 'Bewegungsapparat',
  icon: 'MR',
  iconImage: '/fach/msk.png',
  color: '#075e58',
  href: '/flashcards/schulter-pro',
}

const goals = [
  ['schichtplanung', 'Bildgebung planen', 'Plan the examination', 'طراحی مطالعه'],
  ['durchmesser', 'Manschettenrisse beschreiben', 'Describe cuff tears', 'توصیف پارگی کاف'],
  ['pulley', 'Bizepssehne und Pulley verfolgen', 'Trace the biceps and pulley', 'دنبال‌کردن بایسپس و قرقره'],
  ['alpsa', 'Instabilitätsmuster erkennen', 'Identify instability patterns', 'تشخیص الگوی ناپایداری'],
  ['kapsel', 'Schmerz und Steife einordnen', 'Interpret pain and stiffness', 'تفسیر درد و خشکی'],
  ['befund', 'Befunde nachvollziehbar berichten', 'Compose a supported impression', 'تنظیم گزارش مستدل'],
]

export const shoulderProCoverage = {
  route: '/msk/schulter-pro',
  topicId: shoulderProId,
  cardTopicId: shoulderProId,
  learningGoals: goals.map(([id, de, en, fa]) => ({
    id,
    text: { de, en, fa },
    questionIds: [`${shoulderProId}-de-${id}`],
    cardIds: [`${shoulderProId}-karte-${id}`],
  })),
}
