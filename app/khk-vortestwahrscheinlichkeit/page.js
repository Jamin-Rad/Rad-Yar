import Calculator from './Calculator'
import Guide from '@/components/rechner/Guide'
import { LanguageProvider } from '@/providers/LanguageProvider'
import { pageLang, referenceMetadata } from '@/lib/referenceSeo'

export async function generateMetadata({ searchParams }) {
  return referenceMetadata('/khk-vortestwahrscheinlichkeit', pageLang(await searchParams))
}

export default async function Page({ searchParams }) {
  const lang = pageLang(await searchParams)
  return <LanguageProvider key={lang} initialLang={lang}>
    <Guide id="khk-vortestwahrscheinlichkeit"><Calculator/></Guide>
  </LanguageProvider>
}
