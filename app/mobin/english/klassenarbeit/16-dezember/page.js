import { redirect } from 'next/navigation'
import { hasMobinSession } from '@/lib/mobinAuth'
import NovemberClient from '../../vokabeltest/18-november/NovemberClient'

export const metadata = { title: 'Klassenarbeit 2 · 16. Dezember · Mobin', robots: { index: false, follow: false } }

export default async function ClassworkPage() {
  if (!(await hasMobinSession())) redirect('/mobin/login?next=/mobin/english/klassenarbeit/16-dezember')
  return <NovemberClient classwork />
}
