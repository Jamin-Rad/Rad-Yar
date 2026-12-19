import { createHash } from 'node:crypto'
import { REF_DATA } from '../data/referenzen.js'

// Stable across translations, reordering and updates to reference values.
export const measurements = REF_DATA.messwerte.flatMap(region =>
  region.groups.flatMap(({ entries, ...group }) =>
    entries.map(entry => ({
      ...entry, group, region: region.id, area: region.name,
      id: createHash('sha256').update([region.id, group.name.de, entry.s.de].join('|')).digest('hex').slice(0, 14),
    }))
  )
)
