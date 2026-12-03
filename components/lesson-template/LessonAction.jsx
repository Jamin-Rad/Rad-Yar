import Link from 'next/link'

export function Icon({ name }) {
  const paths = {
    check: 'M4 12.5l5 5L20 6.5',
    arrow: 'M5 12h14 M14 7l5 5-5 5',
    down: 'M12 5v14 M7 14l5 5 5-5',
    external: 'M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6',
    chevron: 'M7 9l5 5 5-5',
    close: 'M6 6l12 12 M18 6L6 18',
  }
  const actionIcons = {
    summary: <><path d="M12 2l1.5 5.1L19 9l-5.5 1.9L12 16l-1.5-5.1L5 9l5.5-1.9z"/><path d="m18.5 15 .8 2.7 2.7.8-2.7.8-.8 2.7-.8-2.7-2.7-.8 2.7-.8z"/></>,
    quiz: <><rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M7.2 9.1a2 2 0 1 1 2.8 1.8c-.9.4-1.4.9-1.4 1.8"/><circle cx="8.6" cy="16" r=".55" fill="currentColor" stroke="none"/><path d="M13.5 8.5h3.5M13.5 12h3.5M13.5 15.5h2.5"/></>,
    cards: <><rect x="7" y="5" width="13" height="15" rx="2"/><path d="M7 18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/><path d="M10 9h7M10 13h5"/></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{actionIcons[name] || <path d={paths[name]} />}</svg>
}

export function Action({ action, className, icon }) {
  if (!action) return null
  const content = <><Icon name={icon} /><span>{action.label}</span>{action.trailingIcon ? <Icon name={action.trailingIcon} /> : null}</>
  if (action.documentNavigation) return <a className={className} href={action.href}>{content}</a>
  if (action.href) return <Link className={className} href={action.href}>{content}</Link>
  return <button type="button" className={className} onClick={action.onClick} aria-disabled={action.disabled || undefined} disabled={action.nativeDisabled}>{content}</button>
}
