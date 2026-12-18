import { BrainFigure, VesselFigure, TimelineFigure, WMHComparison } from '@/components/CAALearningTools'
import { ConceptFigure } from '@/components/CAAContentExplorers'
import CAAWhiteMatterMRI from '@/components/CAAWhiteMatterMRI'
import { CAA_RADIOPAEDIA_CASES } from '@/data/caaRadiopaedia'
import { CT } from '@/data/caaCT'
import { CAA_INTERACTION_COPY } from '@/data/caaInteractions'

// Resolve only the lesson's own assets. Never store markup, images or external URLs.
export default function Visual({ name, lang }) {
  const [type, value, frame] = name.split(':')
  const stage = Number(value)
  if (type === 'brain') return <BrainFigure pattern={value} lang={lang} />
  if (type === 'concept' && ['age','sex','amyloid','down','seizure','cognition','headache'].includes(value))
    return <ConceptFigure kind={value} lang={lang} />
  if (type === 'vessel' && CAA_INTERACTION_COPY.vesselStages[stage]) return <VesselFigure stage={stage} lang={lang} />
  if (type === 'tfne' && CAA_INTERACTION_COPY.tfneStages[stage]) return <TimelineFigure stage={stage} lang={lang} />
  if (type === 'comparison' && value === 'wmh') return <WMHComparison lang={lang} />
  if (type === 'wm' && ['wmh','pvs'].includes(value)) return <CAAWhiteMatterMRI marker={value} lang={lang} />
  if (type === 'case') {
    const item = CAA_RADIOPAEDIA_CASES.find(c => c.id === stage)
    const src = item?.frames[Number(frame)]
    if (src) return <figure><img src={src} alt={item.title[lang]} loading="lazy" />
      <figcaption><a href={item.url} target="_blank" rel="noreferrer">{item.credit}</a></figcaption></figure>
  }
  if (type === 'ct' && CT.images[stage]) {
    const item = CT.images[stage]
    const n = String(item.figure).padStart(3,'0')
    return <figure><img src={'/educational/caa-ct/g'+n+'.jpg'} alt={item.title[lang]} loading="lazy" />
      <figcaption><a href={'https://pmc.ncbi.nlm.nih.gov/articles/PMC11592298/#biomolecules-14-01459-f'+n} target="_blank" rel="noreferrer">Jensen-Kondering et al. · Fig. {item.figure} · CC BY 4.0</a></figcaption></figure>
  }
  return null
}
