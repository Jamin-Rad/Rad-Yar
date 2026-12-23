'use client'

import { useRef, useState } from 'react'
import { readingLines } from './LessonReading'
import styles from './InteractiveTeachingGroups.module.css'

const identity = value => value

export function TeachingGroup({ id, title, tone, children, className = '' }) {
  return <section className={`${styles.group} ${tone === 'secondary' ? styles.secondary : ''} ${className}`} data-lesson-print-teaching-group aria-labelledby={`${id}-heading`}>
    <header className={styles.groupHeader}><span aria-hidden="true" /><h3 id={`${id}-heading`}>{title}</h3></header>
    {children}
  </section>
}

export function TeachingGroups({ children, direction = 'ltr' }) {
  return <div className={styles.lesson} data-lesson-print-teaching-groups dir={direction}>{children}</div>
}

function InteractiveTeachingGroup({ group, resolve, direction, renderVisual, renderExtra }) {
  const [selected, setSelected] = useState(0)
  const tabRefs = useRef([])
  const prefix = `teaching-${group.id}`

  const handleKeyDown = (event, current) => {
    let next
    if (event.key === 'ArrowDown') next = (current + 1) % group.items.length
    else if (event.key === 'ArrowUp') next = (current - 1 + group.items.length) % group.items.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = group.items.length - 1
    else return

    event.preventDefault()
    setSelected(next)
    tabRefs.current[next]?.focus()
  }

  return <TeachingGroup id={prefix} title={resolve(group.title)} tone={group.tone}>
    {group.intro ? <p className={styles.intro}>{readingLines(resolve(group.intro))}</p> : null}
    <div className={`${styles.explorer} ${group.categoryInTabs ? styles.labelledTabs : ''} ${group.visualPlacement === 'inline' ? styles.inlineDiagramExplorer : ''}`} dir="ltr">
      <div className={styles.tabs} role="tablist" aria-orientation="vertical" aria-label={resolve(group.title)} dir={direction}>
        {group.items.map((item, index) => <button
          key={item.id}
          ref={node => { tabRefs.current[index] = node }}
          type="button"
          role="tab"
          id={`${prefix}-${item.id}-tab`}
          aria-controls={`${prefix}-${item.id}-panel`}
          aria-selected={selected === index}
          tabIndex={selected === index ? 0 : -1}
          onClick={() => setSelected(index)}
          onKeyDown={event => handleKeyDown(event, index)}
        ><span>{resolve(item.label)}{group.categoryInTabs ? <small className={styles.tabSubtitle}>{resolve(item.category)}</small> : null}</span><i aria-hidden="true">→</i></button>)}
      </div>
      <div className={styles.panels} data-lesson-print-teaching-panels dir={direction}>
        {group.items.map((item, index) => {
          const visual = renderVisual?.(item, group)
          return <div
            key={item.id}
            className={`${styles.panel} ${visual && group.visualPlacement !== 'inline' ? styles.panelWithVisual : ''}`}
            data-lesson-print-teaching-panel
            id={`${prefix}-${item.id}-panel`}
            role="tabpanel"
            aria-labelledby={`${prefix}-${item.id}-tab`}
            tabIndex={0}
            hidden={selected !== index}
          >
            <div className={styles.panelCopy}>
              <div className={group.categoryInTabs || group.hidePanelTitle ? styles.printHeading : undefined}>
                <span className={styles.category}>{resolve(item.category)}</span>
                <h4>{resolve(item.label)}</h4>
              </div>
              {item.question ? <p className={styles.focusQuestion}>{resolve(item.question)}</p> : null}
              {item.text ? <p data-reading-answer={item.question ? '' : undefined}>{readingLines(resolve(item.text))}</p> : null}
              {visual && group.visualPlacement === 'inline' ? <div className={styles.inlineVisual}>{visual}</div> : null}
              {item.details ? <dl className={styles.detailList}>{item.details.map(detail => <div key={detail.id}><dt>{resolve(detail.label)}</dt><dd>{readingLines(resolve(detail.text))}</dd></div>)}</dl> : null}
              {renderExtra?.(item, group)}
            </div>
            {visual && group.visualPlacement !== 'inline' ? <div className={styles.panelVisual}>{visual}</div> : null}
          </div>
        })}
      </div>
    </div>
    {group.note ? <p className={styles.note}><strong>{resolve(group.noteTitle)}</strong>{resolve(group.note)}</p> : null}
  </TeachingGroup>
}

export default function InteractiveTeachingGroups({ groups, resolve = identity, direction = 'ltr', renderVisual, renderExtra }) {
  return <TeachingGroups direction={direction}>
    {groups.map(group => <InteractiveTeachingGroup key={group.id} group={group} resolve={resolve} direction={direction} renderVisual={renderVisual} renderExtra={renderExtra} />)}
  </TeachingGroups>
}
