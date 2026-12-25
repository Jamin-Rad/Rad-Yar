import { currentUser } from '@clerk/nextjs/server'
import { restrictionFor } from '@/lib/lessonRestriction'
import LearningAccessPanel from './LearningAccessPanel'

// Layouts can be reused across navigations. Authorize the data on each page
// request before passing any assessment content to a client component.
export default async function PracticeAccess({ pathname, select, children }) {
  const user = await currentUser()
  const restriction = restrictionFor(user, pathname)
  if (restriction) return <LearningAccessPanel pathname={pathname} {...restriction}/>
  const data = select(user)
  if (data.locked) {
    return <LearningAccessPanel pathname={data.locked} {...restrictionFor(user, data.locked, true)}/>
  }
  return children(data, user.id)
}
