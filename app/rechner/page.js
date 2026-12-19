import { LanguageProvider } from '@/providers/LanguageProvider'
import RechnerClient from '@/components/rechner/RechnerClient'
import ReferenceIndex from '@/components/ReferenceIndex'
import { GROUPS, TOOLS } from '@/components/rechner/catalog'
import { directories, referenceMetadata, pageLang } from '@/lib/referenceSeo'

const groups = GROUPS.map(({ id, name }) => ({
  id, name, items: TOOLS.filter(tool => tool.group === id).map(tool => ({
    name: tool.name, description: tool.description, path: tool.href || '/rechner/' + tool.id,
  })),
}))

export async function generateMetadata({ searchParams }) {
  return referenceMetadata('/rechner', pageLang(await searchParams))
}

export default async function RechnerPage({ searchParams }) {
  const lang = pageLang(await searchParams)
  return <LanguageProvider key={lang} initialLang={lang}>
    <RechnerClient>
      <ReferenceIndex groups={groups} copy={directories['/rechner']}/>
    </RechnerClient>
  </LanguageProvider>
}
