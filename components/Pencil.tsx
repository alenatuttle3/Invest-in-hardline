'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/* Hand-drawn underline, the same stroke hardlineapp.com and the seed deck use.
   Draws in left to right the first time it scrolls into view. Clay on light
   grounds, Mint Hi on dark. Use it on one phrase per section at most. */
export default function Pencil({
  children,
  tone = 'clay',
}: {
  children: ReactNode
  tone?: 'clay' | 'mint'
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <span
      ref={ref}
      className={`hl-pencil ${tone === 'mint' ? 'hl-pencil-mint' : ''} ${seen ? 'hl-pencil-on' : ''}`}
    >
      {children}
    </span>
  )
}
