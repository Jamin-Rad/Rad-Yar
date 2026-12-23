// Use the very same sRGB values for the plate, WebGL materials and CT overlays.
// The lingula belongs to the left upper lobe. Only the right lung has a middle lobe.
const upper = ['#52b9f4','#738ce7','#9cdefb','#98adff','#427dd6']
const middle = ['#ffc152','#fc8555']
const lower = ['#43c7a6','#a5d762','#7bd394','#86e6ce','#28a67e']
export const lobeColors = { upper:upper[0], middle:middle[0], lower:lower[0] }
const palette = [...upper.slice(0,3),...middle,...lower]
const lex = (de,en,fa) => ({ de,en,fa })
const row = (side,code,lobe,color,de,en,fa) => ({ id: side+code, side, code: 'S'+code, lobe, color:lobe==='lingula'?upper[color]:palette[color], name: lex(de,en,fa) })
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

// CT class values 0 and 1 are reserved for background and central airways.
export const atlasPalette = Object.fromEntries(segments.map((segment,i)=>[i+2,{
  ...segment, rgb:segment.color.slice(1).match(/../g).map(c=>parseInt(c,16))
}]))

// Left apicoposterior and anteromedial basal subdivisions share CT masks.
export function atlasId(left,segment){
  if(!left)return segment+1
  if(segment<=2)return 12
  if(segment<=6)return segment+10
  return segment<=8?17:segment+9
}
