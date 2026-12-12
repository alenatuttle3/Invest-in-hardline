'use client'

import { useEffect, useRef, useState } from 'react'

/* The moat, as one teaser: a combined take on MoatStats ("Our moat is data"),
   MoatFlywheel and Autonomy. One named concept throughout: "project memory".
   Desktop: the wheel pins in the viewport and the scroll draws each arc and
   lights each card in turn (the same mechanic as MoatFlywheel); once the loop
   closes, a slow arrow and pulses circle clockwise so it reads as a flywheel.
   Mobile: circle first, cards stacked under it. prefers-reduced-motion shows
   the finished loop with nothing moving. */

const HEADING = 'Our moat is project memory'
const SUB =
  'Zero-friction capture of the conversations where construction projects actually get run, a dataset no one has ever had.'

const STEPS = [
  {
    n: '01',
    title: 'Passive capture',
    body: 'Every call, text and email captured at the source, with zero behavior change.',
  },
  {
    n: '02',
    title: 'Immediate value',
    body: 'Solves a painful workflow on day one, so adoption is pulled by users, not pushed by management.',
  },
  {
    n: '03',
    title: 'Connected context',
    body: 'Maps every decision, commitment and dependency, linking calls, texts, email and the PM system into one living project memory.',
  },
  {
    n: '04',
    title: 'Autonomous project management',
    body: 'Project memory becomes the ground truth that trains AI to run the job end to end.',
  },
]

const PROOF = [
  { value: '324,774', label: 'minutes of job-site conversation captured' },
  { value: '18.6K+', label: 'conversations captured this year' },
  { value: '51', label: 'captures per active user per month' },
]

const CLOSING = 'Every conversation adds to project memory, and makes Hardline harder to replace.'

// Card slots clockwise from top-left. Cards sit in bands above and below the
// circle, so they never touch the ring, and lean out to the corners.
const CORNERS = [
  'md:top-0 md:left-0',
  'md:top-0 md:right-0',
  'md:bottom-0 md:right-0',
  'md:bottom-0 md:left-0',
]

const C = 220
const R = 150
const GAP = 14 // degrees of clearance around each node
const NODE_DEG = [-135, -45, 45, 135] // clockwise from top-left (SVG y points down)

const rad = (d: number) => (d * Math.PI) / 180
const pt = (deg: number) => ({ x: C + R * Math.cos(rad(deg)), y: C + R * Math.sin(rad(deg)) })
const clamp = (v: number) => Math.min(1, Math.max(0, v))

function arcPath(fromDeg: number, toDeg: number) {
  const a = pt(fromDeg)
  const b = pt(toDeg)
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} A ${R} ${R} 0 0 1 ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
}

// Full clockwise loop starting at node 01 (top-left).
const S = pt(-135)
const E = pt(45)
const LOOP = `M ${S.x.toFixed(1)} ${S.y.toFixed(1)} A ${R} ${R} 0 0 1 ${E.x.toFixed(1)} ${E.y.toFixed(1)} A ${R} ${R} 0 0 1 ${S.x.toFixed(1)} ${S.y.toFixed(1)}`

function Wheel({ p }: { p: number }) {
  const seg = (i: number) => clamp((p - i * 0.2) / 0.17)
  const nodeOn = (i: number) => (i === 0 ? p > 0.02 : seg(i - 1) > 0.96)
  const done = seg(3) > 0.99

  return (
    <svg viewBox="0 0 440 440" aria-hidden="true" className="block h-full w-full">
      {/* faint full track */}
      <circle cx={C} cy={C} r={R} fill="none" stroke="rgba(31,63,51,0.16)" strokeWidth="1" />

      {/* arcs draw clockwise as you scroll */}
      {NODE_DEG.map((d, i) => (
        <path
          key={d}
          d={arcPath(d + GAP, d + 90 - GAP)}
          fill="none"
          stroke="#59af8c"
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - seg(i)}
        />
      ))}

      {/* nodes light up as the loop reaches them */}
      {NODE_DEG.map((d, i) => {
        const { x, y } = pt(d)
        return (
          <g key={d} opacity={nodeOn(i) ? 1 : 0.25} style={{ transition: 'opacity .4s ease' }}>
            <circle cx={x} cy={y} r={16} fill="rgba(89,175,140,0.15)" />
            <circle cx={x} cy={y} r={7} fill="#59af8c" />
            <circle cx={x} cy={y} r={11} fill="none" stroke="#1f3f33" strokeOpacity="0.35" strokeWidth="1" />
          </g>
        )
      })}

      {/* centre: two words, nothing else */}
      <text x={C} y={C - 6} textAnchor="middle" fontSize="34" fontWeight="400" fill="#0b1f17" letterSpacing="-0.5">
        Project
      </text>
      <text x={C} y={C + 34} textAnchor="middle" fontSize="34" fontWeight="400" fill="#0b1f17" letterSpacing="-0.5">
        memory
      </text>

      {/* once the loop closes it feeds itself: a slow arrow and two pulses, clockwise */}
      <g className="motion-reduce:hidden" style={{ opacity: done ? 1 : 0, transition: 'opacity .6s ease' }}>
        <path d="M -9 -8 L 10 0 L -9 8 Z" fill="#59af8c">
          <animateMotion dur="12s" repeatCount="indefinite" rotate="auto" path={LOOP} />
        </path>
        {[4, 8].map(b => (
          <circle key={b} r="3" fill="#59af8c" opacity="0.6">
            <animateMotion dur="12s" repeatCount="indefinite" begin={`${b}s`} path={LOOP} />
          </circle>
        ))}
      </g>
    </svg>
  )
}

export default function MoatTeaser() {
  const ref = useRef<HTMLDivElement>(null)
  const [p, setP] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setP(1)
      return
    }
    const onScroll = () => {
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (rect.height > vh * 1.5) {
        // Pinned (desktop): scroll drives the draw while the wheel is stuck.
        setP(clamp(-rect.top / (rect.height - vh)))
      } else {
        // Stacked (mobile): draw as the wheel crosses the viewport.
        const start = vh * 0.92
        const end = vh * 0.45
        setP(clamp((start - rect.top) / (rect.height + (start - end))))
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const seg = (i: number) => clamp((p - i * 0.2) / 0.17)
  const nodeOn = (i: number) => (i === 0 ? p > 0.02 : seg(i - 1) > 0.96)

  return (
    <section>
      <h2 className="hl-h2">{HEADING}</h2>
      <p className="mt-5 max-w-3xl text-[19px] leading-relaxed text-[color:var(--hl-text)]">{SUB}</p>

      <div ref={ref} className="relative mt-8 md:h-[220vh]">
        <div className="md:sticky md:top-0 md:flex md:h-screen md:items-center">
          <div className="relative w-full md:h-[680px]">
            <div className="mx-auto aspect-square w-[300px] max-w-full md:absolute md:left-1/2 md:top-1/2 md:w-[400px] md:-translate-x-1/2 md:-translate-y-1/2">
              <Wheel p={p} />
            </div>

            {/* cards: corners on desktop, stacked and numbered on mobile */}
            <ol className="mt-6 grid gap-4 md:mt-0 md:block">
              {STEPS.map((s, i) => {
                const on = nodeOn(i)
                const last = i === STEPS.length - 1
                return (
                  <li
                    key={s.n}
                    className={`card md:absolute md:w-[calc(50%-16px)] md:max-w-[540px] md:!px-5 md:!py-5 ${CORNERS[i]} ${
                      last ? '!border-dashed' : ''
                    }`}
                    style={{
                      opacity: on ? 1 : 0.4,
                      backgroundColor: on ? '#ffffff' : undefined,
                      borderColor: on ? 'var(--hl-mint)' : undefined,
                      transition: 'opacity .4s ease, background-color .4s ease, border-color .4s ease',
                    }}
                  >
                    <p className="hl-mono text-xs font-medium text-hardline-300">{s.n}</p>
                    <p className="mt-1.5 text-base font-semibold text-deep-field">{s.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-[color:var(--hl-text)]">{s.body}</p>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>

      {/* proof strip */}
      <div className="mt-10 grid grid-cols-1 border-y border-[color:var(--rule-warm)] sm:grid-cols-3 md:mt-4">
        {PROOF.map((s, i) => (
          <div
            key={s.label}
            className={`flex items-baseline gap-3 px-1 py-5 sm:flex-col sm:items-center sm:gap-1.5 sm:text-center ${
              i > 0 ? 'border-t border-[color:var(--rule-warm)] sm:border-l sm:border-t-0' : ''
            }`}
          >
            <p className="hl-mono text-[32px] font-normal leading-none tracking-[-0.02em] text-clay-deep">{s.value}</p>
            <p className="text-[15px] font-medium leading-snug text-forest">{s.label}</p>
          </div>
        ))}
      </div>

      <p className="mx-auto mt-8 max-w-3xl text-center text-[17px] leading-relaxed text-[color:var(--hl-text-muted)]">
        {CLOSING}
      </p>
    </section>
  )
}
