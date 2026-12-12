'use client'

import { useEffect, useRef, useState } from 'react'

/* The data: the problem story wasn't an isolated incident.
   Random sample of 2,948 screened call transcripts across seven contractor
   accounts, Oct 10 to Dec 9, 2026. Topics overlap, so they don't sum to 59%.

   Hero: "6 in every 10 calls", told by ten phone calls of which six light up
   in mint, one after another. The topic breakdown reveals on scroll below. */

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

// Which of the ten calls carry decision context, scattered so it reads as a
// sample, not a block.
const LIT = [true, false, true, true, false, true, true, false, true, false]
// Order the six light up in.
const LIGHT_ORDER = LIT.map((l, i) => (l ? i : -1)).filter(i => i >= 0)
const FIRST = 400 // ms before the first call lights
const STEP = 320 // ms between calls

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

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  )
}

// A short waveform under each call: the conversation itself.
const WAVE = [5, 9, 14, 8, 12, 6, 10, 4]

function Call({ active, delay }: { active: boolean; delay: number }) {
  return (
    <div
      className="flex flex-col items-center gap-3 rounded-[6px] border px-2 pb-4 pt-5 transition-[background-color,border-color,box-shadow,color] duration-700 ease-out motion-reduce:transition-none"
      style={{
        transitionDelay: `${delay}ms`,
        backgroundColor: active ? 'rgba(89,175,140,0.14)' : 'rgba(245,244,241,0.03)',
        borderColor: active ? 'rgba(111,196,159,0.75)' : 'rgba(245,244,241,0.12)',
        boxShadow: active ? '0 0 28px rgba(89,175,140,0.35)' : '0 0 0 rgba(0,0,0,0)',
        color: active ? '#6FC49F' : 'rgba(245,244,241,0.28)',
      }}
    >
      <PhoneIcon className="h-6 w-6 md:h-7 md:w-7" />
      <div className="flex h-4 items-center gap-[3px]">
        {WAVE.map((h, k) => (
          <span
            key={k}
            className={`w-[2px] rounded-full bg-current ${active ? 'dd-wave' : ''}`}
            style={{ height: `${h}px`, animationDelay: `${delay + k * 90}ms` }}
          />
        ))}
      </div>
    </div>
  )
}

export default function DecisionData() {
  const [heroRef, heroOn] = useReveal<HTMLDivElement>(0.45)
  const [chartRef, chartOn] = useReveal<HTMLDivElement>(0.25)

  // Six lit calls switch on one after another; the big number counts with them.
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!heroOn) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(6)
      return
    }
    const timers = LIGHT_ORDER.map((_, k) => window.setTimeout(() => setCount(k + 1), FIRST + k * STEP))
    return () => timers.forEach(clearTimeout)
  }, [heroOn])

  return (
    <section className="hl-dark bg-deep-field">
      <style>{`
        @keyframes dd-wave { 0%, 100% { transform: scaleY(0.45) } 50% { transform: scaleY(1) } }
        .dd-wave { animation: dd-wave 1.1s ease-in-out infinite; transform-origin: center; }
        @media (prefers-reduced-motion: reduce) { .dd-wave { animation: none } }
      `}</style>

      <div className="mx-auto w-full max-w-[1120px] px-6 py-20 md:py-28">
        <p className="section-label mb-4">{EYEBROW}</p>
        <h2 className="hl-h2 max-w-3xl">{HEADING}</h2>
        <p className="mt-5 max-w-2xl text-[19px] leading-relaxed text-[color:var(--paper-80)]">{LEAD}</p>

        {/* Hero: 6 in every 10 calls */}
        <div ref={heroRef} className="mt-14 md:mt-20">
          <p className="text-[48px] font-normal leading-[1.05] tracking-[-0.03em] text-paper md:text-[80px]">
            <span className="hl-mono inline-block min-w-[0.65em] text-mint-400" aria-hidden="true">
              {count}
            </span>
            <span className="sr-only">6</span> in every 10 calls
          </p>
          <p className="mt-5 max-w-xl text-[19px] leading-snug text-[color:var(--paper-80)] md:text-[21px]">
            {HERO_BODY}
          </p>

          <div
            className="mt-10 grid grid-cols-5 gap-3 md:grid-cols-10 md:gap-4"
            role="img"
            aria-label="Ten phone calls, six of them highlighted: six in every ten calls carried decision context."
          >
            {LIT.map((lit, i) => (
              <Call key={i} active={lit && count > LIGHT_ORDER.indexOf(i)} delay={0} />
            ))}
          </div>
        </div>

        {/* Breakdown: reveals as the investor scrolls on */}
        <div
          ref={chartRef}
          className="mt-20 transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none md:mt-28"
          style={{ opacity: chartOn ? 1 : 0, transform: chartOn ? 'none' : 'translateY(24px)' }}
        >
          <h3 className="text-[26px] font-normal leading-snug tracking-[-0.02em] text-paper md:text-[32px]">
            {CHART_HEADING}
          </h3>

          <div className="mt-8 max-w-[860px]">
            <div className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-[color:var(--rule-dark)] pb-3 text-[15px] uppercase tracking-[0.1em] text-[color:var(--paper-60)] sm:grid-cols-[260px_1fr_110px]">
              <span>Conversation topic</span>
              <span className="whitespace-nowrap text-right sm:order-last">% of calls</span>
              <span className="hidden sm:block" />
            </div>
            <ul className="mt-4 flex flex-col gap-3" aria-label="Share of calls by topic">
              {TOPICS.map(([label, pct], i) => (
                <li
                  key={label}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[260px_1fr_110px]"
                >
                  <span className="text-[15px] leading-snug text-[color:var(--paper-80)]">{label}</span>
                  <span className="hl-mono text-right text-[15px] font-semibold text-paper sm:order-last">{pct}%</span>
                  <span className="col-span-2 h-3 overflow-hidden rounded-[2px] bg-forest sm:col-span-1">
                    <span
                      className="block h-full rounded-[2px] bg-clay-light transition-[width] duration-[900ms] ease-out motion-reduce:transition-none"
                      style={{ width: chartOn ? `${(pct / MAX) * 100}%` : '0%', transitionDelay: `${300 + i * 70}ms` }}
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
