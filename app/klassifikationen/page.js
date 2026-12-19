import { subjects } from '@/data/classificationSubjects'
import { LanguageProvider } from '@/providers/LanguageProvider'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ClassificationAtlas from '@/components/ClassificationAtlas'
import { buildClassificationTopics } from '@/lib/classificationAtlas'
import { REF_DATA } from '@/data/referenzen'
import { referenceMetadata, pageLang } from '@/lib/referenceSeo'

const groups = buildClassificationTopics(REF_DATA.klassifikationen).map(({ id, name, items, sourceTopicId }) => ({
  id, name, items: items.map(item => ({
    id: item.id, name: item.name, description: item.kompakt, subject: subjects[item.id] || item.kompakt,
    path: '/referenzen/' + (sourceTopicId || id) + '/' + item.id,
  })),
}))

export async function generateMetadata({ searchParams }) {
  return referenceMetadata('/klassifikationen', pageLang(await searchParams))
}

export default async function Page({ searchParams }) {
  const query = await searchParams
  const lang = pageLang(query)
  return <LanguageProvider key={lang} initialLang={lang}>
    <Navbar/>
    <ClassificationAtlas groups={groups} initialGroup={query.group}/>
    <Footer/>
  </LanguageProvider>
}
