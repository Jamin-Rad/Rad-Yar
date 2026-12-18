// Body hue and reflected metal hue. Keep the original chapter families recognizable.
const finishes = {
  '/abdomen/peritoneum/peritonealkarzinose': [210, 41],
  '/msk/schulter/instabilitaet': [155, 181],
  '/thorax/fleischner-kriterien': [196, 29],
  '/gehirn/infektionen/herpes-enzephalitis': [332, 18],
  '/msk/tumoren/aneurysmal-bone-cyst': [226, 318],
  '/thorax/bronchialkarzinom-bildgebung': [166, 48],
  '/msk/knie/meniskus': [186, 39],
  '/mamma/bildgebung/mammographie/grundlagen': [19, 32],
  '/mamma/bildgebung/mammographie/verkalkungen': [43, 48],
  '/mamma/bildgebung/mrt/basics': [337, 355],
  '/mamma/bildgebung/mrt/besondere-mammakarzinome': [274, 302],
  '/mamma/bildgebung/mrt/kaiser-score': [172, 157],
  '/mamma/bildgebung/mrt/laesionscharakterisierung': [211, 199],
}

// Stable across languages, hash navigation, and additions to the curriculum.
// Limit saturation and lightness independently of hue to keep text readable.
export function lessonPalette(path) {
  const key = String(path).split(/[?#]/)[0].replace(/\/+$/, '')
  let seed = 2166136261
  for (const char of key) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0
  const metals = [13, 26, 40, 52, 83, 145, 169, 188, 206, 225, 251, 276, 308, 334, 353]
  const [hue, reflection] = finishes[key] || [
    metals[seed % metals.length] + (seed >>> 8) % 17 - 8,
    metals[(seed >>> 16) % metals.length] + (seed >>> 24) % 13 - 6,
  ]
  const saturation = 24 + (seed >>> 12) % 19
  return {
    '--alloy': `hsl(${hue} ${saturation}% ${24 + seed % 5}%)`,
    '--patina': `hsl(${hue} ${saturation - 7}% ${46 + seed % 9}%)`,
    '--polished': `hsl(${hue} ${saturation + 9}% ${77 + seed % 7}%)`,
    '--bronze': `hsl(${reflection} ${saturation}% 26%)`,
    '--reflection': `hsl(${reflection} ${saturation + 15}% ${78 + seed % 8}%)`,
  }
}
