import Footer from '@/components/Footer'
import ProstateCancerLesson from './ProstateCancerLesson'

export const metadata = {
  title: 'Prostatakarzinom · MRT & PI-RADS v2.1 | RadYar',
  description: 'Strukturierte radiologische Lektion: Prostata-MRT, PI-RADS v2.1, EPE/SVI, PSMA-PET, Befundung und Falltraining. Deutsch, English, فارسی.',
  alternates: { canonical: '/becken-m/prostata/prostatakarzinom' },
}

export default function ProstateCancerPage() {
  return <><ProstateCancerLesson /><Footer /></>
}
