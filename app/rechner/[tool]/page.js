import { notFound, redirect } from 'next/navigation'
import RechnerClient from '@/components/rechner/RechnerClient'
import { TOOLS, toolHref } from '@/components/rechner/catalog'
import { LanguageProvider } from '@/providers/LanguageProvider'
import { pageLang, referenceMetadata } from '@/lib/referenceSeo'

export async function generateMetadata({ params, searchParams }) {
  const { tool } = await params
  return referenceMetadata('/rechner/' + tool, pageLang(await searchParams))
}

export default async function CalculatorPage({ params, searchParams }) {
  const { tool: id } = await params
  const tool = TOOLS.find(item => item.id === id)
  if (!tool) notFound()
  const lang = pageLang(await searchParams)
  if (tool.href) redirect(toolHref(tool, lang))
  return <LanguageProvider key={lang} initialLang={lang}>
    <RechnerClient toolId={id}/>
  </LanguageProvider>
}
