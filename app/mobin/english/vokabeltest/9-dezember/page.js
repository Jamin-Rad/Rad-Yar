import { redirect } from 'next/navigation'
import { hasMobinSession } from '@/lib/mobinAuth'
import NovemberClient from '../18-november/NovemberClient'

export const metadata = {
  title: 'Vokabeltest 9. Dezember · Station 3 · Mobin',
  robots: { index: false, follow: false },
}

export default async function DecemberVocabularyPage() {
  if (!(await hasMobinSession())) redirect('/mobin/login?next=/mobin/english/vokabeltest/9-dezember')
  return <NovemberClient station3 />
}
