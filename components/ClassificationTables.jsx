import { tx } from '@/data/referenzen'
import { classificationTable, groupRows } from '@/lib/classificationTables'
import s from './ClassificationTables.module.css'

function RiskBar({ range }) {
  const [low, high] = range
  return <span aria-hidden="true" dir="ltr" className={s.track}>
    <span className={low === high ? s.dot : undefined} style={{ left: low + '%', width: low === high ? undefined : (high - low) + '%' }} />
  </span>
}

function GroupTitle({ value }) {
  const [title, ...description] = value.split('\n')
  return <><strong>{title}</strong>{description.length > 0 && <span>{description.join('\n')}</span>}</>
}

function ReferenceTable({ item, table, lang, title }) {
  const { cols, widths, rows } = classificationTable(item, table, lang)
  const groups = groupRows(rows)
  const risk = rows.some(row => row.risk)
  return <section className={s.block}>
    {title && <h2>{title}</h2>}
    <table aria-label={title || tx(item.name, lang)} className={s.matrix}>
      <colgroup>{cols.map((_, i) => <col key={i} style={{ width: widths?.[i] + '%' }} />)}</colgroup>
      <thead><tr>{cols.map((col,i) => <th key={i} scope="col">{col}</th>)}</tr></thead>
      {groups.map((group, gi) => <tbody key={gi} style={{ '--group': group[0].color }}>
        {group.map(({ values, color, riskIndex, risk, extra }, ri) =>
          <tr key={ri} style={{ '--tone': color }}>
            {ri === 0 && <th className={s.group} scope="rowgroup" rowSpan={group.length}>
              <GroupTitle value={values[0]} />
            </th>}
            {values.slice(1).map((text, ci) => <td data-field={cols[ci+1]}
              className={ci === 0 && item.id === 'bi-rads' ? s.code : undefined} key={ci}>
              {riskIndex === ci+1 ? <>
                {extra && <div>{text}</div>}
                <b className={s.risk}><bdi dir={/[0-9]/.test(extra || text) ? 'ltr' : 'auto'}>{extra || text}</bdi></b>
                {risk && <RiskBar range={risk}/>}
              </> : <bdi>{text}</bdi>}
            </td>)}
          </tr>)}
      </tbody>)}
    </table>
    {risk && <p className={s.legend}>{{
      de: 'Malignitätsrisiko auf einer Skala von 0 bis 100 %. Balken markieren Bereiche, Punkte Schätzwerte.',
      en: 'Malignancy risk on a scale from 0 to 100%. Bars indicate ranges and dots indicate estimates.',
      fa: 'احتمال بدخیمی روی مقیاس صفر تا صد درصد. نوار نشان‌دهندهٔ بازه و نقطه نشان‌دهندهٔ مقدار تقریبی است.',
    }[lang]}</p>}
  </section>
}

export default function ClassificationTables({ item, lang, copy }) {
  const full = item.tables || [item]
  return <>
    <div id="vollstaendig">
      {full.map((table, i) => <ReferenceTable key={i} item={item} table={table} lang={lang}
        title={tx(table.title || item.sectionTitles?.classification, lang)} />)}
    </div>
    {item.einfach && item.id !== 'bosniak' && <div id="einfach">
      <ReferenceTable item={item} table={item.einfach} lang={lang} title={copy.einfachUebersicht} />
    </div>}
  </>
}
