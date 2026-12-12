import Typography from '@mui/material/Typography'
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

export function Page({ title, children }: { title: string; children: ReactNode }) {
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    document.title = `${title} — Pet Shop`
    main.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [title])
  return (
    <main ref={main} className="container page page-enter" id="main-content" tabIndex={-1}>
      <Typography component="h1" variant="h4" sx={{ mb: 3, fontWeight: 700, overflowWrap: 'anywhere' }}>
        {title}
      </Typography>
      {children}
    </main>
  )
}
