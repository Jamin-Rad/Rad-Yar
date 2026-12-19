// These routes enforce chapter permissions in their own server page. All
// other protected routes keep the course-level access check.
const routes = new Set([
  '/gehirn/vaskulaer/caa',
  '/mamma/bildgebung/mammographie/verkalkungen',
  '/msk/knie/meniskus',
  '/thorax/kardio/arvc',
  '/thorax/kardio/myokardinfarkt-differentialdiagnosen',
])

export function hasChapterPermissions(path) {
  return routes.has(path?.replace(/\/+$/, ''))
}
