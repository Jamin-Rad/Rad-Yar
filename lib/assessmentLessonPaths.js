import { CURRICULUM } from '../data/curriculum'

const contrastSections = {
  'km-jod-typen': 'roentgen#arten',
  'km-jod-reaktionen': 'roentgen#reaktionen',
  'km-gastrointestinal': 'roentgen#gastrointestinal',
  'km-schilddruese': 'roentgen#schilddruese',
  'km-gadolinium': 'mrt#gadolinium',
  'km-gadolinium-retention-nsf': 'mrt#retention',
  'km-buscopan': 'mrt#buscopan',
  'km-niereninsuffizienz': 'nierenfunktion',
  'km-schwangerschaft-stillzeit': 'schwangerschaft',
}

export function lessonPaths() {
  const lessons = CURRICULUM.flatMap(subject => subject.kapitel.flatMap(chapter =>
    chapter.themen.flatMap(topic => [topic, ...(topic.sub || [])])))
  const paths = new Map()
  for (const lesson of lessons) {
    if (!lesson.link) continue
    const flashcardId = lesson.flashcardLink?.split('?')[0].match(/^\/flashcards\/([^/]+)$/)?.[1]
    const query = new URLSearchParams(lesson.mcqLink?.split('?')[1])
    for (const id of [lesson.id, flashcardId, ...(query.get('themen') || '').split(',')]) {
      if (id && !paths.has(id)) paths.set(id, lesson.link)
    }
  }
  for (const [id, section] of Object.entries(contrastSections)) {
    paths.set(id, `/technik/kontrastmittel/${section}`)
  }
  return paths
}
