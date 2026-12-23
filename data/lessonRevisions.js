import index from './lessonRevisionIndex.json'

export const lessonRevisions = Object.fromEntries(
  Object.entries(index).map(([route, entry]) => [route, entry.date])
)
