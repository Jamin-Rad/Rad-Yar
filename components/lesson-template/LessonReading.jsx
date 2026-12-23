import { cloneElement, Fragment, isValidElement } from 'react'

// Preserve the original characters, including line breaks, for saved highlights.
// Only use breaks chosen by the author. Full stops also occur in doses and abbreviations.
export function readingLines(text) {
  if (typeof text !== 'string' || !text.trim().includes('\n')) return text
  const lines = text.match(/(?:^|\n+)[^\n]+|\n+$/g)
  return lines.map((line, i) => <span key={i} data-reading-line="">{line}</span>)
}

const containers = new Set([Fragment, 'div', 'section', 'article', 'aside', 'details', 'ul', 'ol', 'li', 'dl'])
const copy = new Set(['p', 'dd', 'li'])

// Do not cross component boundaries or touch controls, tables, captions and code.
export function formatReading(node) {
  if (Array.isArray(node)) {
    const next = node.map((item, index) => {
      const updated = formatReading(item)
      // Cloning a static JSX sibling loses React's static-children flag.
      return updated !== item && isValidElement(updated) && updated.key == null
        ? cloneElement(updated, { key: 'reading-' + index })
        : updated
    })
    return next.some((item, i) => item !== node[i]) ? next : node
  }
  if (!isValidElement(node)) return node
  const { type, props } = node
  if (props.role && props.role !== 'tabpanel') return node
  const text = props.children
  // Legacy shells use Children.map, which wraps even a single string in an array.
  const value = Array.isArray(text) && text.length === 1 ? text[0] : text
  if (copy.has(type) && typeof value === 'string') {
    const lines = readingLines(value)
    return lines === value ? node : cloneElement(node, { children: lines })
  }
  if (!containers.has(type)) return node
  const children = formatReading(text)
  if (children === text) return node
  return cloneElement(node, { children })
}
