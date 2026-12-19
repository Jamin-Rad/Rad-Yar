import { LanguageProvider } from '@/providers/LanguageProvider'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ReferenceIndex from '@/components/ReferenceIndex'
import { REF_DATA } from '@/data/referenzen'
import { directories, referenceMetadata, pageLang } from '@/lib/referenceSeo'

const groups = REF_DATA.klassifikationen.map(({ id, name, items }) => ({
  id, name, items: items.map(item => ({
    name: item.name, description: item.kompakt, path: '/referenzen/' + id + '/' + item.id,
  })),
}))

export async function generateMetadata({ searchParams }) {
  return referenceMetadata('/klassifikationen', pageLang(await searchParams))
}

export default async function Page({ searchParams }) {
  const lang = pageLang(await searchParams)
  return <LanguageProvider key={lang} initialLang={lang}>
    <Navbar/>
    <main style={{ paddingTop: 64 }}>
      <ReferenceIndex searchable groups={groups} copy={directories['/klassifikationen']}/>
    </main>
    <Footer/>
  </LanguageProvider>
}
