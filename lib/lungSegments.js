const palette = ['#49b6c3','#888ccc','#b5d5ef','#fa849f','#f49375','#d78eb8','#eac16e','#a6cf7c','#6edac3','#32bb80']
const lex = (de,en,fa) => ({ de,en,fa })
const row = (side,code,lobe,color,de,en,fa) => ({ id: side+code, side, code: 'S'+code, lobe, color: palette[color], name: lex(de,en,fa) })
export const lobes = {
  upper: lex('Oberlappen','Upper lobe','لوب فوقانی'),
  middle: lex('Mittellappen','Middle lobe','لوب میانی'),
  lingula: lex('Lingula (Oberlappen)','Lingula (upper lobe)','لینگولا (لوب فوقانی)'),
  lower: lex('Unterlappen','Lower lobe','لوب تحتانی'),
}
export const segments = [
  row('R','1','upper',0,'Apikal','Apical','رأسی'),
  row('R','2','upper',1,'Posterior','Posterior','خلفی'),
  row('R','3','upper',2,'Anterior','Anterior','قدامی'),
  row('R','4','middle',3,'Lateral','Lateral','جانبی'),
  row('R','5','middle',4,'Medial','Medial','داخلی'),
  row('R','6','lower',5,'Superior','Superior','فوقانی'),
  row('R','7','lower',6,'Mediobasal','Medial basal','قاعده‌ای داخلی'),
  row('R','8','lower',7,'Anterobasal','Anterior basal','قاعده‌ای قدامی'),
  row('R','9','lower',8,'Laterobasal','Lateral basal','قاعده‌ای جانبی'),
  row('R','10','lower',9,'Posterobasal','Posterior basal','قاعده‌ای خلفی'),
  row('L','1+2','upper',0,'Apikoposterior','Apicoposterior','رأسی–خلفی'),
  row('L','3','upper',2,'Anterior','Anterior','قدامی'),
  row('L','4','lingula',3,'Lingula superior','Superior lingular','لینگولای فوقانی'),
  row('L','5','lingula',4,'Lingula inferior','Inferior lingular','لینگولای تحتانی'),
  row('L','6','lower',5,'Superior','Superior','فوقانی'),
  row('L','7+8','lower',7,'Anteromediobasal','Anteromedial basal','قاعده‌ای قدامی–داخلی'),
  row('L','9','lower',8,'Laterobasal','Lateral basal','قاعده‌ای جانبی'),
  row('L','10','lower',9,'Posterobasal','Posterior basal','قاعده‌ای خلفی'),
]
export const segmentById = Object.fromEntries(segments.map(s => [s.id,s]))
