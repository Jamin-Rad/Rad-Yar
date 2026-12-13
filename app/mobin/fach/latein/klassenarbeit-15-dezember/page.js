import { redirect } from 'next/navigation'
import { hasMobinSession } from '@/lib/mobinAuth'
import Probe from '../probe-ka/Probe'

export const metadata = { title: 'Klassenarbeit · 15. Dezember · Latein · Mobin', robots: { index: false, follow: false } }

export default async function DecemberLatinPage() {
  if (!await hasMobinSession()) redirect('/mobin/login')
  return <Probe december />
}
