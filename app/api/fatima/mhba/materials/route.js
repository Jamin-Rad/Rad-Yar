import { hasFatimaSession } from '@/lib/fatimaPasswordAuth'
import { downloadFatimaMhbaMaterial } from '@/lib/fatimaMhbaMaterials'
import { validateFatimaMhbaMaterials } from '@/lib/fatimaMhbaSchema'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (!(await hasFatimaSession())) {
    return Response.json({ error: 'Not allowed for Fatima' }, { status: 403 })
  }
  try {
    let content
    try {
      const current = await downloadFatimaMhbaMaterial('materials-bilingual-v10.json')
      content = validateFatimaMhbaMaterials(JSON.parse(await current.text()), true)
    } catch {
      // Keep module one available while the new private bundle is being staged.
      const previous = await downloadFatimaMhbaMaterial('materials-bilingual-v9.json')
      content = validateFatimaMhbaMaterials(JSON.parse(await previous.text()))
    }
    return new Response(JSON.stringify(content), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    })
  } catch {
    return Response.json({ error: 'دریافت جزوه‌ها ممکن نشد.' }, { status: 503 })
  }
}
