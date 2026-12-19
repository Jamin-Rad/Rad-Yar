import { pageLang, referenceMetadata } from '@/lib/referenceSeo'
import { notFound } from 'next/navigation'
import { LanguageProvider } from '@/providers/LanguageProvider'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import KlassDetailPage from '@/components/KlassDetailPage'
import { REF_DATA } from '@/data/referenzen'

export async function generateMetadata({ params, searchParams }) {
  const { topicId, itemId } = await params
  return referenceMetadata(`/referenzen/${topicId}/${itemId}`, pageLang(await searchParams))
}

export default async function Page({ params, searchParams }) {
  const lang = pageLang(await searchParams)
  const { topicId, itemId } = await params
  if (topicId === 'anatomie') notFound()
  const topic = REF_DATA.klassifikationen.find(t => t.id === topicId)
  const item = topic?.items.find(i => i.id === itemId)
  if (!item) notFound()

  return (
    <LanguageProvider key={lang} initialLang={lang}>
      <Navbar />
      <KlassDetailPage topic={topic} item={item} section={topicId === 'anatomie' ? 'anatomie' : 'klassifikationen'} />
      <Footer />
    </LanguageProvider>
  )
}
