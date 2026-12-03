export const SCHULTER_PRO_PATH = '/msk/schulter-pro'

export const schulterProChapterTitles = {
  landmarks: 'Knochen und Landmarken',
  planes: 'Schichtplanung und MRT-Protokoll',
  cuff: 'Rotatorenmanschette',
  biceps: 'Lange Bizepssehne und Pulley',
  labrum: 'Labrum und Instabilität',
  trauma: 'Luxation und knöcherne Verletzungen',
  impingement: 'Subakromiales und internes Impingement',
  bursa: 'Subakromiale Bursitis',
  calcium: 'Kalkschulter (Tendinosis calcarea)',
  arthrose: 'Glenohumerale Arthrose',
  'ac-joint': 'Akromioklavikulargelenk',
  capsulitis: 'Adhäsive Kapsulitis',
  cases: 'Bildfälle',
  report: 'Befundwerkstatt',
}

const groups = [
  ['Orientierung im Bild', ['landmarks', 'planes']],
  ['Sehnen, Labrum und Trauma', ['cuff', 'biceps', 'labrum', 'trauma']],
  ['Schmerz und Bewegungseinschränkung', ['impingement', 'bursa', 'calcium', 'arthrose', 'ac-joint', 'capsulitis']],
  ['Anwenden und befunden', ['cases', 'report']],
]

export const schulterProTopicId = id => id === 'landmarks' ? 'schulter-pro' : 'schulter-pro-' + id

export const schulterProTopics = groups.flatMap(([group, ids]) => ids.map(id => ({
  id: schulterProTopicId(id),
  course: 'schulter-pro',
  group: [group],
  title: { de: schulterProChapterTitles[id] },
  link: SCHULTER_PRO_PATH + '?lang=de#' + id,
  ready: true,
})))
