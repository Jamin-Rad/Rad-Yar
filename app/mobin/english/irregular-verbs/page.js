import { redirect } from 'next/navigation'
import { hasMobinSession } from '@/lib/mobinAuth'
import NovemberClient from '../vokabeltest/18-november/NovemberClient'

export const metadata = {
  title: 'Unregelmäßige Verben · English · Mobin',
  robots: { index: false, follow: false },
}

export default async function IrregularVerbsPage() {
  if (!(await hasMobinSession())) redirect('/mobin/login?next=/mobin/english/irregular-verbs')
  return <NovemberClient irregular />
}
