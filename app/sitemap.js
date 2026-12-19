import { referenceSitemap } from '@/lib/referenceSeo'
import { canonicalSite, lessonPreviewPaths } from '@/lib/lessonPreviews'

export default function sitemap() {
  const lessons = ['/', ...lessonPreviewPaths()].map(path => ({ url: new URL(path, canonicalSite).href }))
  return [...lessons, ...referenceSitemap()]
}
