'use client'

import { useEffect, useRef, useState } from 'react'

/* The data: the problem story wasn't an isolated incident.
   Random sample of 2,948 screened call transcripts across seven contractor
   accounts, Oct 10 to Dec 9, 2026. Topics overlap, so they don't sum to 59%.

   A card with "6 in every 10 calls" on the left, the topic breakdown on the
   right. */

const EYEBROW = 'The data'
const HEADING = "That wasn't an isolated incident."
const LEAD =
  'We analyzed a random sample of nearly 3,000 phone calls on Hardline across seven construction companies.'
const HERO_BODY =
  'contained information needed to move a project forward. Approvals, pricing, scope changes and dependencies.'

const CHART_HEADING = 'What the field is actually talking about'
const FOOTNOTE =
  'Based on 2,948 phone calls. Individual calls may contain multiple topics. 59% contained decision-related context.'

const TOPICS: [string, number][] = [
  ['Schedule & sequencing', 43.6],
  ['Cost & pricing', 19.9],
  ['RFIs & technical clarifications', 16.8],
  ['Labor & trade coordination', 16.1],
  ['Inspections & quality', 15.1],
  ['Site logistics & equipment', 14.5],
  ['Procurement & submittals', 13.6],
  ['Change orders & scope changes', 6.4],
  ['Safety', 2.3],
]
const MAX = 50

function useReveal<T extends Element>(threshold: number) {
  const ref = useRef<T>(null)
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
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, on] as const
}

export default function DecisionData() {
  const [chartRef, chartOn] = useReveal<HTMLDivElement>(0.25)

  return (
    <section className="hl-dark bg-deep-field">
      <div className="mx-auto w-full max-w-[1120px] px-6 py-20 md:py-28">
        <p className="section-label mb-4">{EYEBROW}</p>
        <h2 className="hl-h2 max-w-3xl">{HEADING}</h2>
        <p className="mt-5 max-w-2xl text-[19px] leading-relaxed text-[color:var(--paper-80)]">{LEAD}</p>

        <div ref={chartRef} className="mt-12 grid gap-10 md:mt-16 md:grid-cols-[0.75fr_1.25fr] md:gap-14">
          {/* Left: the headline number, as a card */}
          <div className="self-start rounded-[4px] border border-[color:var(--rule-dark)] p-8">
            <p className="text-[44px] font-normal leading-[1.05] tracking-[-0.03em] text-paper md:text-[52px]">
              <span className="text-mint-400">6</span> in every 10 calls
            </p>
            <p className="mt-5 text-[19px] leading-snug text-[color:var(--paper-80)]">{HERO_BODY}</p>
          </div>

          {/* Right: the topic breakdown, bars grow in on scroll */}
          <div>
            <h3 className="text-[22px] font-normal leading-snug tracking-[-0.02em] text-paper md:text-[26px]">
              {CHART_HEADING}
            </h3>
            <div className="mt-6 grid grid-cols-[1fr_auto] gap-x-4 border-b border-[color:var(--rule-dark)] pb-3 text-[15px] uppercase tracking-[0.1em] text-[color:var(--paper-60)]">
              <span>Conversation topic</span>
              <span className="whitespace-nowrap text-right">% of calls</span>
            </div>
            <ul className="mt-4 flex flex-col gap-3" aria-label="Share of calls by topic">
              {TOPICS.map(([label, pct], i) => (
                <li
                  key={label}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[250px_1fr_64px]"
                >
                  <span className="text-[15px] leading-snug text-[color:var(--paper-80)]">{label}</span>
                  <span className="hl-mono text-right text-[15px] font-semibold text-paper sm:order-last">{pct}%</span>
                  <span className="col-span-2 h-3 overflow-hidden rounded-[2px] bg-forest sm:col-span-1">
                    <span
                      className="block h-full rounded-[2px] bg-clay-light transition-[width] duration-[900ms] ease-out motion-reduce:transition-none"
                      style={{ width: chartOn ? `${(pct / MAX) * 100}%` : '0%', transitionDelay: `${i * 70}ms` }}
                    />
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[15px] leading-relaxed text-[color:var(--paper-60)]">{FOOTNOTE}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
