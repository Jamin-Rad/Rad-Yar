import { supabaseAdmin } from '@/lib/supabase/server'

export const FATIMA_MHBA_BUCKET = 'fatima-mhba'
export const FATIMA_MHBA_FILES = new Set([
  'Text_01_Wirtschaften_2026.pdf',
  'Text_01_Loesungen_Kontrollfragen_2026.pdf',
  'Text_02_Vertraege_2026.pdf',
  'Text_02_Loesungen_Kontrollfragen_2026.pdf',
  'Text_04_Phasen_2026.pdf',
  'Text_04_Loesungen_Kontrollfragen_2026.pdf',
  'Text_05_Rechtsformen_2026.pdf',
  'Text_05_Loesungen_Kontrollfragen_2026.pdf',
  'Text_06_Ziele_2026.pdf',
  'Text_06_Loesungen_Kontrollfragen_2026.pdf',
  'Text_07_Logistik_2026.pdf',
  'Text_07_Loesungen_Kontrollfragen_2026.pdf',
  'Text_08_Produktion_2026.pdf',
  'Text_08_Loesungen_Kontrollfragen_2026.pdf',
  'Text_09_Marketing_2026.pdf',
  'Text_09_Loesungen_Kontrollfragen_2026.pdf',
  'Text_10_Investition_2026.pdf',
  'Text_10_Loesungen_Kontrollfragen_2026.pdf',
  'Text_11_Finanzierung_2026.pdf',
  'Text_11_Loesungen_Kontrollfragen_2026.pdf',

])

// Callers must verify the existing Fatima session before requesting material.
// The bucket is private: neither originals nor extracted pages enter public Git.
export async function downloadFatimaMhbaMaterial(file) {
  if (process.env.NODE_ENV === 'development') {
    const { readFile } = await import('node:fs/promises')
    const relative = FATIMA_MHBA_FILES.has(file) ? 'materials/' + file : file
    if (/^(?:materials-bilingual-v10[.]json|figures\/[\w.-]+[.]webp|materials\/[\w-]+[.]pdf)$/.test(relative)) {
      try {
        return new Blob([await readFile(process.cwd() + '/data/mhba/' + relative)])
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
    }
  }
  if (!supabaseAdmin) throw new Error('Private material storage is unavailable')
  const { data, error } = await supabaseAdmin.storage.from(FATIMA_MHBA_BUCKET).download(file)
  if (error) throw new Error('Private material could not be loaded')
  return data
}
