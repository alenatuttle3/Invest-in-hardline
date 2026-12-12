'use client'

import { useEffect, useRef, useState } from 'react'

/* Every workflow starts and ends in a conversation (seed deck, problem slide).
   Random sample of 2,948 screened call transcripts across seven contractor
   accounts, Oct 10 to Dec 9, 2026. Topics overlap, so they don't sum to 59%. */

const HEADING = 'Every workflow starts and ends in a conversation.'
const SAMPLE = 'Random sample of 3,000 calls analyzed.'

const TOPICS: [string, number][] = [
  ['Schedule / sequencing', 43.6],
  ['Cost / commercial', 19.9],
  ['RFIs / technical clarification', 16.8],
  ['Labor / trade coordination', 16.1],
  ['Inspections / quality', 15.1],
  ['Site logistics / equipment', 14.5],
  ['Procurement / submittals', 13.6],
  ['Change orders / scope changes', 6.4],
  ['Safety', 2.3],
]
const MAX = 50

const WHY = [
  { value: '59%', title: 'Real-time field visibility', body: 'of calls carry decision context' },
  { value: '$150K', title: 'Fewer costly misses', body: 'in rework from one undocumented call' },
  { value: '2 hrs', title: 'Documentation that does itself', body: 'of daily paperwork taken off the field' },
]

export default function DecisionData() {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOn(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true)
          io.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section className="hl-dark bg-deep-field">
      <div className="mx-auto w-full max-w-[1120px] px-6 py-20 md:py-28">
        <p className="section-label mb-4">The problem</p>
        <h2 className="hl-h2 max-w-3xl">{HEADING}</h2>

        <div ref={ref} className="mt-12 grid gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <div>
            <p className="hl-mono text-[88px] font-normal leading-none tracking-[-0.03em] text-clay-light md:text-[112px]">
              59%
            </p>
            <p className="mt-4 max-w-sm text-[21px] leading-snug text-paper">
              of calls contained decision-related context: approvals, pricing, clarifications and open dependencies.
            </p>
            <p className="mt-4 text-[15px] uppercase tracking-[0.1em] text-[color:var(--paper-60)]">{SAMPLE}</p>
          </div>

          <ul className="flex flex-col gap-3" aria-label="Share of calls by topic">
            {TOPICS.map(([label, pct], i) => (
              <li key={label} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[220px_1fr_56px]">
                <span className="text-[15px] leading-snug text-[color:var(--paper-80)]">{label}</span>
                <span className="hl-mono text-right text-[15px] font-semibold text-paper sm:order-last">{pct}%</span>
                <span className="col-span-2 h-3 overflow-hidden rounded-[2px] bg-forest sm:col-span-1">
                  <span
                    className="block h-full rounded-[2px] bg-clay-light transition-[width] duration-[900ms] ease-out motion-reduce:transition-none"
                    style={{ width: on ? `${(pct / MAX) * 100}%` : '0%', transitionDelay: `${i * 70}ms` }}
                  />
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden rounded-[4px] border border-[color:var(--rule-dark)] bg-[color:var(--rule-dark)] sm:grid-cols-3">
          {WHY.map(w => (
            <div key={w.title} className="bg-deep-field p-7">
              <p className="text-[15px] font-semibold uppercase tracking-[0.1em] text-mint-400">{w.title}</p>
              <p className="hl-mono mt-4 text-[44px] leading-none text-paper">{w.value}</p>
              <p className="mt-2 text-[17px] leading-snug text-[color:var(--paper-70)]">{w.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
