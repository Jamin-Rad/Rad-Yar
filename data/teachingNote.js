// Some lesson consumers use the original plain-language description (without headings).
export function teachingNote(rows) {
  const text = Object.fromEntries(Object.entries(rows).map(([lang, entries]) => [
    lang, entries.map(([, explanation]) => explanation).join(' '),
  ]))
  return { text, rows }
}
