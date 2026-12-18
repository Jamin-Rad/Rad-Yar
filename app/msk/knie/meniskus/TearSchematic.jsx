import styles from './content.module.css'

const COPY = {
  de: { open: 'Bild in voller Größe öffnen', note: 'Mit KI erstellt', alt: 'MRI-ähnliche Lehrrekonstruktion und gezeichnete Darstellung' },
  en: { open: 'Open full-size image', note: 'Created with AI', alt: 'MRI-like educational reconstruction and painted illustration' },
  fa: { open: 'نمایش تصویر در اندازهٔ اصلی', note: 'ساخته‌شده با هوش مصنوعی', alt: 'بازسازی آموزشی شبیه MRI همراه با نقاشی' },
}

export default function TearSchematic({ item, lang }) {
  const copy = COPY[lang] || COPY.de
  const title = item.label[lang] || item.label.de
  const version = item.id === 'flap' ? 'v5' : 'v1'
  const src = `/meniskus/tear-${item.id}-mri-drawing-${version}.png`
  return <figure className={styles.tearSchematic} data-tear-illustration={item.id}>
    <a href={src} data-no-zoom target="_blank" rel="noopener noreferrer" aria-label={`${title} · ${copy.open}`}>
      <img src={src} width={item.id === 'horizontal' ? 1254 : 1536} height={item.id === 'horizontal' ? 1254 : 1024} loading="lazy" alt={`${title} · ${copy.alt}`} />
    </a>
    <figcaption>{copy.note}</figcaption>
  </figure>
}
