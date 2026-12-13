import Probe from './Probe'
import { hasMobinSession } from '@/lib/mobinAuth'
import { redirect } from 'next/navigation'
export const metadata = { title: 'Probe-KA · Latein · Mobin', robots: { index: false, follow: false } }

export default async function Page({ searchParams }) {
  if (!await hasMobinSession()) redirect('/mobin/login')
  const { termin } = await searchParams
  const december = termin !== '24-11'
  return <Probe key={december ? '15-12' : '24-11'} december={december} />
}
