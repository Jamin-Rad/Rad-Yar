'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import LearningAccessPanel from '../LearningAccessPanel'
import GuestAccessDialog from '../GuestAccessDialog'
import ReaderTools from '../caa-reader/ReaderTools'
import { copy } from '../caa-reader/copy'

export default function RestrictedControls({ restriction, lang, children, firstId }) {
  const path = usePathname()
  const [prompt, setPrompt] = useState(null)
  const request = (feature, id) => setPrompt({ feature: restriction.draft ? 'draft' : feature, id })
  const tools = <ReaderTools t={copy[lang] || copy.de} mode="single" enabled={false} locked
    setEnabled={() => request('marks')}
    changeView={mode => {
      if (mode === 'single') window.location.hash = firstId
      else request(mode === 'all' ? 'chapter' : 'marks')
    }} />
  const dialog = prompt && <GuestAccessDialog lang={lang} path={path} prompt={prompt} onDismiss={() => setPrompt(null)}>
    {restriction.kind !== 'sign_in' && <LearningAccessPanel {...restriction} pathname={path} embedded />}
  </GuestAccessDialog>
  return children({ request, tools, dialog, draft: restriction.draft })
}
