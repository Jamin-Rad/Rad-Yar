import { measurements } from '@/lib/measurements'
import { LanguageProvider } from '@/providers/LanguageProvider'
import { pageLang } from '@/lib/referenceSeo'
import MeasurementDesk from '@/components/MeasurementDesk'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export const metadata = { title: 'Größen & Messwerte | RadYar', description: 'Radiologische Orientierungswerte, Messpunkte und Hinweise nach Körperregion.' }

export default async function Page({ searchParams }) {
  const params = await searchParams
  const lang = pageLang(params)
  return <LanguageProvider key={lang} initialLang={lang}>
    <Navbar/>
    <MeasurementDesk items={measurements} initial={params.item}/>
    <Footer/>
  </LanguageProvider>
}
