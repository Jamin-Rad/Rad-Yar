const label = (de, en, fa) => ({ de, en, fa })
const zone = (id, name, x, y) => ({ id, name, x, y })
const organ = (id, zone, de, en, fa) => ({ id, zone, name: label(de, en, fa) })

export const anatomyZones = [
  zone('head', label('Kopf', 'Head', 'سر'), 49, 8),
  zone('neck', label('Hals', 'Neck', 'گردن'), 49, 17),
  zone('chest', label('Brustkorb', 'Chest', 'قفسهٔ سینه'), 52, 26),
  zone('abdomen', label('Bauch', 'Abdomen', 'شکم'), 48, 39),
  zone('pelvis', label('Becken', 'Pelvis', 'لگن'), 48, 49),
  zone('spine', label('Wirbelsäule', 'Spine', 'ستون فقرات'), 43, 31),
  zone('shoulder', label('Schulter', 'Shoulder', 'شانه'), 68, 23),
  zone('hip', label('Hüfte', 'Hip', 'مفصل ران'), 62, 52),
  zone('knee', label('Knie', 'Knee', 'زانو'), 58, 68),
  zone('ankle', label('Sprunggelenk & Fuß', 'Ankle & foot', 'مچ پا و پا'), 59, 90),
  zone('general', label('Übergreifend', 'General', 'عمومی')),
]

export const anatomyOrgans = [
  organ('brain', 'head', 'Gehirn', 'Brain', 'مغز'),
  organ('eye', 'head', 'Orbita & Sehnerv', 'Orbit & optic nerve', 'کاسهٔ چشم و عصب بینایی'),
  organ('pituitary', 'head', 'Hypophyse', 'Pituitary', 'هیپوفیز'),
  organ('ear', 'head', 'Innerer Gehörgang', 'Internal auditory canal', 'مجرای شنوایی داخلی'),
  organ('thyroid', 'neck', 'Schilddrüse', 'Thyroid', 'تیروئید'),
  organ('neck-nodes', 'neck', 'Halslymphknoten', 'Cervical lymph nodes', 'غدد لنفاوی گردن'),
  organ('lung', 'chest', 'Lunge', 'Lung', 'ریه'),
  organ('airway', 'chest', 'Atemwege', 'Airways', 'راه‌های هوایی'),
  organ('heart', 'chest', 'Herz', 'Heart', 'قلب'),
  organ('breast', 'chest', 'Brustdrüse', 'Breast', 'پستان'),
  organ('thoracic-vessels', 'chest', 'Thoraxgefäße & Aorta', 'Thoracic vessels & aorta', 'عروق قفسهٔ سینه و آئورت'),
  organ('mediastinum', 'chest', 'Mediastinum', 'Mediastinum', 'مدیاستن'),
  organ('liver', 'abdomen', 'Leber', 'Liver', 'کبد'),
  organ('spleen', 'abdomen', 'Milz', 'Spleen', 'طحال'),
  organ('pancreas', 'abdomen', 'Pankreas', 'Pancreas', 'پانکراس'),
  organ('gallbladder', 'abdomen', 'Gallenblase & Gallenwege', 'Gallbladder & bile ducts', 'کیسه و مجاری صفراوی'),
  organ('stomach', 'abdomen', 'Magen', 'Stomach', 'معده'),
  organ('bowel', 'abdomen', 'Darm & Appendix', 'Bowel & appendix', 'روده و آپاندیس'),
  organ('kidney', 'abdomen', 'Niere & Harnleiter', 'Kidney & ureter', 'کلیه و حالب'),
  organ('adrenal', 'abdomen', 'Nebenniere', 'Adrenal gland', 'فوق‌کلیه'),
  organ('abdominal-vessels', 'abdomen', 'Bauchgefäße', 'Abdominal vessels', 'عروق شکم'),
  organ('prostate', 'pelvis', 'Prostata & Samenblasen', 'Prostate & seminal vesicles', 'پروستات و کیسه‌های منی'),
  organ('gyn', 'pelvis', 'Uterus & Ovarien', 'Uterus & ovaries', 'رحم و تخمدان‌ها'),
  organ('bladder', 'pelvis', 'Harnblase', 'Bladder', 'مثانه'),
  organ('rectum', 'pelvis', 'Rektum', 'Rectum', 'رکتوم'),
  organ('spine', 'spine', 'Wirbelsäule', 'Spine', 'ستون فقرات'),
  organ('shoulder', 'shoulder', 'Schulter', 'Shoulder', 'شانه'),
  organ('hip', 'hip', 'Hüfte & proximaler Femur', 'Hip & proximal femur', 'مفصل ران و ابتدای استخوان ران'),
  organ('knee', 'knee', 'Knie', 'Knee', 'زانو'),
  organ('ankle', 'ankle', 'Sprunggelenk & Fuß', 'Ankle & foot', 'مچ پا و پا'),
  organ('bones', 'general', 'Knochen & Wachstumsfugen', 'Bones & growth plates', 'استخوان و صفحات رشد'),
  organ('oncology', 'general', 'Onkologie & Lymphome', 'Oncology & lymphoma', 'انکولوژی و لنفوم'),
  organ('ct-density', 'general', 'CT-Dichtewerte', 'CT attenuation values', 'مقادیر دانسیته در سی‌تی'),
]

const classification = {
  heart: ['cad-rads'], brain: ['boston-v2','fazekas','aspects','pc-aspects','mcdonald','fisher','mta-score'],
  lung: ['lung-rads','co-rads','fleischner'], 'thoracic-vessels': ['stanford-debakey'],
  thyroid: ['ti-rads'], breast: ['bi-rads','mamma-mrt-dichte'], liver: ['li-rads','couinaud','aast-ois'],
  spleen: ['aast-ois'], kidney: ['bosniak','nierenverletzung','harnstau-grad','aast-ois'],
  pancreas: ['balthazar'], bowel: ['cdd'], prostate: ['pi-rads'],
  spine: ['anderson-dalonzo','modic','pfirrmann','genant'], knee: ['kellgren-lawrence'],
  hip: ['garden','vancouver'], bones: ['salter-harris'], oncology: ['recist','tnm','deauville','lugano'],
}

const measurementGroups = {
  'Ventrikel':'brain', 'Sehnerv & Orbita':'eye', 'Hypophyse':'pituitary',
  'Innerer Gehörgang (IAC)':'ear', 'Schilddrüse':'thyroid', 'Halslymphknoten':'neck-nodes',
  'Pulmonalgefäße & V. cava':'thoracic-vessels', 'Atemwege':'airway', 'Aorta thorakalis':'thoracic-vessels',
  'Vorhöfe':'heart', 'Ventrikelweite (Volumen) & Septum':'heart', 'Perikard':'heart',
  'Leber':'liver', 'Milz':'spleen', 'Pankreas':'pancreas', 'Gallenblase & Gallenwege':'gallbladder',
  'Niere & Ureter':'kidney', 'Nebenniere':'adrenal', 'Uterus & Ovar (Frau)':'gyn',
  'Prostata & Samenblasen (Mann)':'prostate', 'Aorta & Iliakal':'abdominal-vessels',
  'HWS (Halswirbelsäule)':'spine', 'BWS (Brustwirbelsäule)':'spine', 'LWS (Lendenwirbelsäule)':'spine',
  'Schulter':'shoulder', 'Knie & Patella':'knee', 'Unterschenkel & Fuß':'ankle',
}
const measurementEntries = {
  'Thymus (Querdurchmesser)':'mediastinum', 'Herz-Thorax-Quotient (Röntgen)':'heart',
  'Lungenrundherd – Verlaufsschwelle':'lung', 'Pfortader':'abdominal-vessels',
  'V. cava inferior (Querdurchmesser)':'abdominal-vessels', 'Appendix':'bowel',
  'Harnblasenwand (bei guter Füllung)':'bladder', 'Rektumwand (Dicke)':'rectum',
  'A. poplitea':'knee', 'Milzarterienaneurysma':'abdominal-vessels',
}

export function classificationMatchesOrgan(item, id) {
  return classification[id]?.includes(item.id) ?? false
}

export function measurementOrgan(item) {
  const name = item.s?.de ?? item.s
  if (item.region === 'hu-werte') return 'ct-density'
  return measurementEntries[name] ?? measurementGroups[item.group.name.de]
}
