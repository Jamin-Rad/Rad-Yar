const documentName = /[\p{L}\p{N}_-]+\.pdf\b/iu
const pdfUrl = /\.pdf(?:[?#]|$)/i
const pdfNote = /\bPDF\b/i

export function isLessonPdfLink(href) {
  return typeof href === 'string' && pdfUrl.test(href)
}

export function isLessonPdfSource(title, tag) {
  return (typeof title === 'string' && documentName.test(title))
    || (typeof tag === 'string' && (documentName.test(tag) || /^\s*PDF\b/i.test(tag)))
}

export function removeLessonPdfSourceText(value) {
  if (typeof value !== 'string' || !pdfNote.test(value)) return value

  // Source notes can combine a document citation with an independent citation
  // or an explanation. Keep the independent parts.
  return value
    .split(/(?<=[.!?؟])\s+(?=[\p{Lu}\u0600-\u06ff])|\s*[;؛]\s*/u)
    .filter(part => !pdfNote.test(part))
    .filter(part => !/^\s*(?:(?:printed|physical)\s+(?:pages?|pp?\.)|(?:gedruckte|physische)\s+|Druckseite|(?:صفحهٔ?|چاپی)\s+[0-9۰-۹]|[ps]\.\s*[0-9۰-۹])/iu.test(part))
    .join(' ')
    .trim()
}
