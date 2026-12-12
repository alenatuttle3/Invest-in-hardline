'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import NewsletterSignup from '@/components/investors/NewsletterSignup'
import VoiceQuestionnaire, { type VoiceAnswers } from '@/components/investors/VoiceQuestionnaire'
import { ACCESS_KEY, type InvestorFormData } from '@/lib/qualify'
import ScrollAnimator from '@/components/ScrollAnimator'
import VideoPlayer from '@/components/investors/story/VideoPlayer'
import HowItWorks from '@/components/investors/story/HowItWorks'
import MoatFlywheel from '@/components/investors/story/MoatFlywheel'
import TeamPhoto from '@/components/investors/story/TeamPhoto'
import Ecosystem from '@/components/investors/story/Ecosystem'
import MoatStats from '@/components/investors/story/MoatStats'
import Autonomy from '@/components/investors/story/Autonomy'
import DecisionData from '@/components/investors/story/DecisionData'
import Traction from '@/components/investors/story/Traction'
import MoatTeaser from '@/components/investors/story/MoatTeaser'

// Set by the /investors/book route before it redirects here, so the booking
// pop-up opens over the (dimmed) story rather than a blank page.
const OPEN_BOOKING_KEY = 'openBooking'

// --- Copy (kept as constants so JSX text stays free of unescaped entities) ---
const MARKER = 'Stage 2 of 3 · The Story'
const READ_TIME = '~4 min'

const VIDEO_EYEBROW = 'The origin'
const VIDEO_HEADING = 'One phone call. A two inch scope change. $150,000 gone.'
const VIDEO_LINE =
  'The field runs on physical presence, visual judgment, and 70 phone calls a day. Not one of those conversations has ever been captured.'

// The bridge — carries the reader from the problem (the video) into the
// solution (the how-it-works scene that follows).
const BRIDGE_LEAD = "For decades, the source of truth on every jobsite was one person's head. "
const BRIDGE_EM = 'Hardline is the first system that remembers.'

const TRACTION_LEAD =
  "It lands the second the user turns Hardline on: phone calls don't need adoption — they already happen."

const TRACTION_STATS = [
  {
    takeaway: ['Scalable', 'growth strategy'],
    value: '~$60',
    label: 'Cost per qualified lead',
    sub: 'Blended CPQL of $59 against a $237 B2B SaaS average, because our ICP finds us first.',
  },
  {
    takeaway: ['Product-market', 'pull'],
    value: '92%',
    label: 'Pipeline from warm channels',
    sub: 'Product-market pull is strong enough that people come find us — not the other way around.',
  },
  {
    takeaway: ['Immediate', 'time to value'],
    value: '86',
    label: 'Calls summarized, day one',
    sub: 'Sam Espinoza · HWA Construction — 164 minutes transcribed in his first 24 hours.',
  },
]

const MOAT_EYEBROW = 'Why this compounds'
const MOAT_LEAD = 'Every call makes it smarter. Every day makes it harder to leave.'

const WHYNOW_EYEBROW = 'Why now'
const WHYNOW_QUOTE =
  'Voice is becoming consensus as the interface of the jobsite. Hands are full, gloves are on, and the work never stops for a keyboard. The field was always going to talk. The technology finally listens.'

const TEAM_EYEBROW = 'Why us'
const TEAM_BACKERS =
  'Backed by Mucker Capital, Suffolk Tech, Nirman Ventures, and StandUp Ventures.'

const CTA_SUB =
  'Want to follow along as we build? Hop on the newsletter. Want to really get to know us? Grab a time and let’s talk.'
const CTA_BOOK = 'Book a meeting →'

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="section-label mb-4">{children}</p>
}

// Slim reading-progress bar. The pinned scroll scenes break the scrollbar as
// a progress meter, so this restores the reader's sense of how much is left.
function ReadingProgress() {
  const [p, setP] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement
      const total = doc.scrollHeight - window.innerHeight
      setP(total > 0 ? Math.min(1, window.scrollY / total) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="fixed inset-x-0 top-0 z-50 h-[3px]" aria-hidden="true">
      <div
        className="h-full bg-mint transition-[width] duration-150 ease-out"
        style={{ width: `${(p * 100).toFixed(2)}%` }}
      />
    </div>
  )
}

export default function Story() {
  const router = useRouter()
  const [bookingOpen, setBookingOpen] = useState(false)

  // Hard gate: the story is only reachable after the access form. If there's
  // no captured access in this session, send them back to enter it. Also open
  // the booking pop-up if we arrived here via the /investors/book redirect.
  useEffect(() => {
    try {
      if (!sessionStorage.getItem(ACCESS_KEY)) {
        router.replace('/investors')
        return
      }
      if (sessionStorage.getItem(OPEN_BOOKING_KEY) === '1') {
        sessionStorage.removeItem(OPEN_BOOKING_KEY)
        setBookingOpen(true)
      }
    } catch {
      /* sessionStorage unavailable — fail open rather than trap the visitor */
    }
  }, [router])

  // Ships the spoken pre-meeting answers to Slack, merged with the access-gate
  // identity. Runs once, when the questionnaire finishes.
  const submitAnswers = (answers: VoiceAnswers) => {
    let access: Partial<InvestorFormData> = {}
    try {
      access = JSON.parse(sessionStorage.getItem(ACCESS_KEY) ?? '{}')
    } catch {
      access = {}
    }
    void fetch('/api/qualifier', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'questions', form: { ...access, ...answers } }),
      keepalive: true,
    }).catch(() => {})
  }

  return (
    <main className="hl-light min-h-screen bg-[color:var(--hl-base)]">
      <ReadingProgress />
      <div className="mx-auto w-full max-w-[720px] px-6 py-14 md:py-16">
        {/* Top marker */}
        <header className="flex items-end justify-between gap-4">
          <span className="section-label">{MARKER}</span>
          <span className="hl-mono text-[15px] font-medium uppercase tracking-[0.12em] text-hardline-300">
            {READ_TIME}
          </span>
        </header>
        <div className="mt-3 border-b border-[color:var(--hl-hairline)]" />

        <div className="space-y-20 pt-12 md:space-y-28 md:pt-16">
          {/* 1 · Founder video */}
          <ScrollAnimator>
            <section>
              <Eyebrow>{VIDEO_EYEBROW}</Eyebrow>
              <h1 className="hl-h2">{VIDEO_HEADING}</h1>
              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-[color:var(--hl-text)]">
                {VIDEO_LINE}
              </p>
              <div className="mt-8">
                {/* TODO: swap posterSrc for a real still (founders-poster.jpg). */}
                <VideoPlayer
                  posterSrc="/investors/founders-poster.svg"
                  src="https://youtu.be/ul9OjBiW27w"
                />
              </div>
            </section>
          </ScrollAnimator>
        </div>
      </div>

      {/* 1b · The problem in data — full-bleed Deep Field band */}
      <DecisionData />

      <div className="mx-auto w-full max-w-[720px] px-6 py-20 md:py-28">
        <div className="space-y-20 md:space-y-28">
          {/* 2 · The bridge — problem video → solution scene */}
          <ScrollAnimator>
            <section className="text-center">
              <p className="mx-auto max-w-2xl text-2xl font-normal leading-snug tracking-[-0.02em] text-deep-field md:text-[1.75rem] md:leading-[1.3]">
                {BRIDGE_LEAD}
                <span className="hl-mark">{BRIDGE_EM}</span>
              </p>
              <div className="mt-10 flex justify-center" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  className="h-7 w-7 animate-bounce text-mint"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 4v15m0 0l-6-6m6 6l6-6" />
                </svg>
              </div>
            </section>
          </ScrollAnimator>

        </div>
      </div>

      {/* 3 · How it works — full-bleed, scroll-driven scene */}
      <HowItWorks />

      {/* 3b · Where Hardline fits — wider than the reading column */}
      <div className="mx-auto w-full max-w-[1040px] px-6 pt-20 md:pt-28">
        <ScrollAnimator>
          <Ecosystem />
        </ScrollAnimator>
      </div>

      <div className="mx-auto w-full max-w-[720px] px-6">
        <div className="space-y-20 pb-20 pt-20 md:space-y-28 md:pb-28 md:pt-28">
          {/* 3c · Our moat is data */}
          <ScrollAnimator>
            <MoatStats />
          </ScrollAnimator>

          {/* 4 · Why this compounds — the moat, as a self-feeding flywheel */}
          <ScrollAnimator>
            <section>
              <Eyebrow>{MOAT_EYEBROW}</Eyebrow>
              <h2 className="hl-h3">{MOAT_LEAD}</h2>

              <MoatFlywheel />
            </section>
          </ScrollAnimator>
        </div>
      </div>

      {/* 4a · NEW moat teaser, for comparison. Combines MoatStats, MoatFlywheel and
          Autonomy into one section. The three originals above and below are
          untouched; delete whichever loses. */}
      <div className="mx-auto w-full max-w-[1180px] px-6 pb-20 md:pb-28">
        <ScrollAnimator>
          <MoatTeaser />
        </ScrollAnimator>
      </div>

      {/* 4b · The vision — full-bleed Deep Field band */}
      <Autonomy />

      {/* 4c · Traction — wider than the reading column */}
      <div className="mx-auto w-full max-w-[1040px] px-6 pt-20 md:pt-28">
        <ScrollAnimator>
          <Traction />
        </ScrollAnimator>
      </div>

      <div className="mx-auto w-full max-w-[720px] px-6">
        <div className="space-y-20 py-20 md:space-y-28 md:py-28">

          {/* 5 · Traction — hidden
          <ScrollAnimator>
            <section>
              <p className="text-xl font-bold leading-relaxed text-[color:var(--hl-text)]">
                {TRACTION_LEAD}
              </p>

              <div className="mt-10 grid gap-5 sm:grid-cols-3">
                {TRACTION_STATS.map(s => (
                  <div key={s.label} className="flex flex-col gap-4">
                    <p className="whitespace-nowrap text-center text-[15px] font-semibold uppercase leading-snug tracking-[0.12em] text-forest">
                      {s.takeaway[0]}
                      <br />
                      {s.takeaway[1]}
                    </p>
                    <div className="card flex-1">
                      <p className="hl-mono text-[52px] font-normal leading-none text-deep-field">
                        {s.value}
                      </p>
                      <p className="mt-3 text-sm font-bold text-[color:var(--hl-text)]">{s.label}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-hardline-800">{s.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </ScrollAnimator>
          */}

          {/* 6 · Why us — one photo of the three of us, tagged like a photo */}
          <ScrollAnimator>
            <section>
              <Eyebrow>{TEAM_EYEBROW}</Eyebrow>
              <TeamPhoto />

              <p className="mt-8 text-sm font-semibold text-[color:var(--hl-text)]">
                {TEAM_BACKERS}
              </p>
            </section>
          </ScrollAnimator>

          {/* 7 · The close — why now and booking, one dark container */}
          <ScrollAnimator>
            <div className="hl-dark hl-dark-rich overflow-hidden rounded-[4px] px-8 py-12 text-center md:px-14 md:py-16">
              <p className="section-label">{WHYNOW_EYEBROW}</p>
              <p className="mx-auto mt-5 max-w-xl text-xl font-semibold leading-relaxed text-[color:var(--hl-text)] md:text-2xl md:leading-relaxed">
                {WHYNOW_QUOTE}
              </p>

              <p className="mx-auto mt-8 max-w-md text-base leading-relaxed text-[color:var(--hl-text-muted)]">
                {CTA_SUB}
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button type="button" onClick={() => setBookingOpen(true)} className="btn-demo">
                  {CTA_BOOK}
                </button>
                <NewsletterSignup className="btn-outline-dark" />
              </div>
            </div>
          </ScrollAnimator>

          {/* Footer chrome — continuous with Stage 1 / Stage 3 */}
          <div className="flex items-center justify-between pt-2">
            <Link
              href="/investors"
              className="text-xs font-medium uppercase tracking-[0.12em] text-forest transition-colors hover:text-mint"
            >
              ← Back
            </Link>
            <span className="text-[15px] uppercase tracking-[0.12em] text-hardline-300">
              Investor-only · not indexed
            </span>
          </div>
        </div>
      </div>

      {bookingOpen && (
        <VoiceQuestionnaire onClose={() => setBookingOpen(false)} onSubmit={submitAnswers} />
      )}
    </main>
  )
}
