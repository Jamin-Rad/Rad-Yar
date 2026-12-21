import Link from 'next/link'
import { LanguageProvider } from '@/providers/LanguageProvider'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import LungSegmentAtlas from '@/components/LungSegmentAtlas'
import s from './page.module.css'

const copy = {
  de: ['Befundrelevante Anatomie','Lungensegmente','Bronchopulmonale Anatomie · 3D, synthetisches CT und PA-Projektion'],
  en: ['Quick Anatomy','Lung segments','Bronchopulmonary anatomy · 3D, synthetic CT and PA projection'],
  fa: ['آناتومی سریع','سگمنت‌های ریه','آناتومی برونکوپولمونال · سه‌بعدی، سی‌تی مصنوعی و نمای PA'],
}
const language = (params) => ['fa','en','de'].includes(params.lang)?params.lang:'de'
export async function generateMetadata({ searchParams }) {
  const lang = language(await searchParams), t=copy[lang]
  return { title:t[1]+' | RadYar',description:t[2],robots:{index:false,follow:true} }
}
export default async function Page({ searchParams }) {
  const lang=language(await searchParams), t=copy[lang]
  return <LanguageProvider key={lang} initialLang={lang}>
    <Navbar/>
    <main className={s.page} dir={lang==='fa'?'rtl':'ltr'}>
      <div className={s.wrap}>
        <Link href={'/?ref=anatomie&lang='+lang}>{t[0]}</Link>
        <h1>{t[1]}</h1>
        <LungSegmentAtlas lang={lang}/>
      </div>
    </main>
    <Footer/>
  </LanguageProvider>
}
