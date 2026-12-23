import { tx } from '../data/referenzen'
import { assessmentColumns, assessments } from '../data/breastAssessment'

const palette = ['#a9bddb', '#6cdccc', '#6cdccc', '#ffcd77', '#ffad75', '#ff9573', '#ff857e', '#ff829e', '#c3abff']
const tones = ['#86dfdb', '#acc8ff', '#ffd08c', '#f99fa7', '#d2b2ff']
const language = (lang, de, en, fa) => ({ de, en, fa })[lang]

function breastRisk({ code, risk }, lang) {
  if (!risk) return code === '0' ? language(lang, 'Noch offen', 'Not assessed', 'نامشخص')
    : language(lang, 'Gesichert', 'Confirmed', 'تأییدشده')
  const [low, high] = risk
  if (!high) return '≈ 0 %'
  if (low === 95) return '≥ 95 %'
  return '> ' + low + language(lang, ' bis ', ' to ', ' تا ') + (high === 95 ? '< ' : '≤ ') + high + ' %'
}

export function classificationTable(item, table, lang) {
  const local = field => tx(field, lang)
  if (item.id === 'bi-rads') {
    return {
      cols: assessmentColumns.map(local), widths: [23, 8, 18, 16, 35],
      rows: assessments.map((row, i) => ({
        values: [row.action.map(local).join('\n'), row.code, local(row.assessment), breastRisk(row, lang), local(row.finding)],
        risk: row.risk, riskIndex: 3, color: palette[i],
      })),
    }
  }
  if (item.groupedRows && table === item) {
    return {
      cols: [local(item.cols[0]), language(lang,'Subtyp','Subtype','زیرگروه'), ...item.cols.slice(1).map(local)],
      widths: [20, 12, 38, 30],
      rows: item.groupedRows.flatMap((group, i) => group.items.map(sub => ({
        values: [[group.type, group.location].map(local).filter(Boolean).join('\n'), local(sub.code),
          [sub.finding, sub.note].map(local).filter(Boolean).join('\n'), local(sub.therapy)],
        color: tones[i % tones.length],
      }))),
    }
  }
  const cols = table.cols.map(local)
  const rows = table.rows.map(row => row.map(local))
  // Match by category, never by position, when combining management with imaging criteria.
  if (item.id === 'bosniak' && table === item) {
    const overview = new Map(item.einfach.rows.map(r => [local(r[0]), r.map(local)]))
    const estimates = { I: [0,0], II: [0,2], IIF: [5,5], III: [50,50], IV: [90,90] }
    return {
      cols: [local(item.einfach.cols[2]), cols[0], local(item.einfach.cols[1]), cols[1]],
      widths: [23, 13, 19, 45],
      rows: rows.map(([code, finding], i) => {
        const [, risk, management] = overview.get(code)
        return { values: [management, code, risk, finding], risk: estimates[code], riskIndex: 2, color: palette[[1,2,3,5,7][i]] }
      }),
    }
  }
  const actionFirst = ['lung-rads', 'ti-rads'].includes(item.id) && table === item
  const order = cells => actionFirst ? [cells[2], cells[0], cells[1]] : cells
  const widths = { 2: [26,74], 3: [22,38,40], 4: [19,27,27,27], 5: [14,21,22,22,21] }
  return {
    cols: order(cols), widths: actionFirst ? [38,24,38] : widths[cols.length],
    rows: rows.map((cells, i) => ({
      values: order(cells), color: tones[i % tones.length],
      ...(item.id === 'ti-rads' && cells[0].startsWith('TR5') ? { riskIndex: 2, risk: [20,100], extra: '> 20 %' } : {}),
    })),
  }
}

// Only adjacent rows with identical labels share a heading.
export function groupRows(rows) {
  const groups = []
  for (const row of rows) {
    if (groups.at(-1)?.[0].values[0] !== row.values[0]) groups.push([])
    groups.at(-1).push(row)
  }
  return groups
}
