'use client'

import { useEffect, useRef, useState } from 'react'
import { Mic, Network, Workflow, Zap, type LucideIcon } from 'lucide-react'

/* Our moat: more capture, more automation.
   Scroll-driven flywheel: four nodes on a circle whose arcs draw in sequence.
   On desktop the copy and wheel pin together in one viewport while the
   scroll drives the draw, then release and scroll off once the loop closes.
   On wide screens the copy sits in a column beside the wheel, so the wheel
   keeps its full size; below that the copy stacks above it. The four cards
   sit tight around the circle with their inner corners inside it, and the
   circle is centered on the four of them. When the loop completes, particles
   circulate continuously: the wheel feeds itself.
   prefers-reduced-motion renders the completed loop with no particles. */

const EYEBROW = 'Our moat'
const HEADING = 'The more work we capture, the more work we can automate.'
const BODY = [
  'Hardline is building a proprietary dataset of the conversations, decisions and commitments that drive construction.',
  'Our model follows those decisions across phone calls, meetings, texts, emails and project management systems, learning the nuances of how decisions are made, how they evolve and how they translate into action.',
]
const CLOSING = 'Every decision we map brings us closer to autonomous project management.'

const STEPS: { n: string; title: string; body: string; Icon: LucideIcon }[] = [
  {
    n: '01',
    Icon: Mic,
    title: 'Frictionless capture',
    body: 'Capture work as it happens, without asking the field to change how it operates.',
  },
  {
    n: '02',
    Icon: Zap,
    title: 'Immediate value',
    body: 'Automate documentation and follow-ups from day one, driving organic adoption.',
  },
  {
    n: '03',
    Icon: Network,
    title: 'Proprietary intelligence',
    body: 'Connect conversations to decisions, dependencies and real project outcomes.',
  },
  {
    n: '04',
    Icon: Workflow,
    title: 'Expanding automation',
    body: 'Use that intelligence to automate increasingly complex workflows, delivering more value with every use.',
  },
]

// Card slots clockwise from top-left, matching the node order on the circle.
// Extra padding on the side facing the circle keeps the node clear of the text.
const CORNERS = [
  'md:top-0 md:left-0 md:pl-6 md:pr-[52px]',
  'md:top-0 md:right-0 md:pl-[52px] md:pr-6',
  'md:bottom-0 md:right-0 md:pl-[52px] md:pr-6',
  'md:bottom-0 md:left-0 md:pl-6 md:pr-[52px]',
]

// Desktop stage: four equal cards in the corners of a fixed box, the circle
// centered on the box. Each card's inner corner lands inside the circle and
// its node sits just inside that corner. The stage scales down as a unit on
// short viewports so the whole section always fits on one screen.
const STAGE_W = 780
const STAGE_H = 604
const CARD_W = 310
const CARD_H = 222
const RING_INSET = 36 // how far the ring reaches past each card's inner corner

const C = 220
const R = 150
const GAP = 16 // degrees of clearance around each node
const NODE_DEG = [-135, -45, 45, 135] // clockwise from top-left (SVG y points down)

const rad = (d: number) => (d * Math.PI) / 180
const pt = (deg: number) => ({ x: C + R * Math.cos(rad(deg)), y: C + R * Math.sin(rad(deg)) })
const clamp = (v: number) => Math.min(1, Math.max(0, v))

function arcPath(fromDeg: number, toDeg: number) {
  const a = pt(fromDeg)
  const b = pt(toDeg)
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} A ${R} ${R} 0 0 1 ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
}

const FULL_CIRCLE = `M ${C + R} ${C} A ${R} ${R} 0 1 1 ${C - R} ${C} A ${R} ${R} 0 1 1 ${C + R} ${C}`

export default function MoatTeaser() {
  const ref = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const stageColRef = useRef<HTMLDivElement>(null)
  const [p, setP] = useState(0)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) setP(1)
    const onScroll = () => {
      const vh = window.innerHeight
      // Fit the stage under the heading within one viewport.
      // Wide screens: copy beside the wheel, so only the stage has to fit the
      // height. Otherwise the copy stacks above and shares the viewport.
      const sideBySide = window.innerWidth >= 1024
      const headH = sideBySide ? 0 : headRef.current?.offsetHeight ?? 0
      const fitH = (vh - headH - 72) / STAGE_H
      const colW = stageColRef.current?.clientWidth ?? window.innerWidth - 48
      const fitW = colW / STAGE_W
      setScale(Math.min(1, fitW, Math.max(0.6, fitH)))
      if (reduced) return
      const rect = el.getBoundingClientRect()
      if (rect.height > vh * 1.5) {
        // Pinned (desktop): nothing happens until the section is stuck,
        // then scroll drives the draw, then it unpins and scrolls off.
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

  // Arc i (node i → node i+1) draws over its slice; the loop closes at ~77%
  // of the pinned scroll so the finished, self-feeding wheel holds center
  // stage for a beat before it releases.
  const seg = (i: number) => clamp((p - i * 0.2) / 0.17)
  const nodeOn = (i: number) => (i === 0 ? p > 0.02 : seg(i - 1) > 0.96)
  const done = seg(3) > 0.99

  // SVG is sized so each node sits just inside its card's inner corner.
  const cornerOffset = Math.hypot(STAGE_W / 2 - CARD_W, STAGE_H / 2 - CARD_H)
  const ringR = cornerOffset + RING_INSET // on-screen radius in px
  const svgPx = (ringR / R) * 440

  return (
    <section ref={ref} className="relative md:h-[220vh]">
      <div className="md:sticky md:top-0 md:flex md:h-screen md:flex-col md:justify-center lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:items-center lg:gap-10 xl:grid-cols-[380px_minmax(0,1fr)] xl:gap-12">
        <div ref={headRef}>
          <p className="section-label mb-4">{EYEBROW}</p>
          <h2 className="hl-h2 lg:!text-[40px] lg:!leading-[1.08] xl:!text-[42px]">{HEADING}</h2>
          {BODY.map(para => (
            <p key={para} className="mt-5 max-w-2xl text-[17px] leading-relaxed lg:mt-4 lg:text-[16px] xl:mt-5 xl:text-[17px] text-[color:var(--hl-text)]">
              {para}
            </p>
          ))}
          <p className="mt-6 max-w-2xl text-[17px] font-semibold lg:text-[16px] xl:text-[17px] leading-relaxed text-deep-field">
            <span className="hl-mark">{CLOSING}</span>
          </p>
        </div>

        <div ref={stageColRef} className="min-w-0 mt-8 md:mt-10 lg:mt-0" style={{ ['--s' as string]: scale }}>
          <div
            className="relative md:left-1/2 md:-translate-x-1/2 md:h-[calc(var(--stage-h)*var(--s))] md:w-[calc(var(--stage-w)*var(--s))]"
            style={{ ['--stage-w' as string]: `${STAGE_W}px`, ['--stage-h' as string]: `${STAGE_H}px` }}
          >
            <div
              className="relative flex flex-col md:absolute md:block md:left-0 md:top-0 md:h-[var(--stage-h)] md:w-[var(--stage-w)] md:origin-top-left md:[transform:scale(var(--s))]"
            >
              {/* step cards — tight around the circle on desktop, stacked on
                  mobile. As a card fades in its hairline turns mint:
                  documented. Card 04, the destination, is the only dashed one. */}
              <div className="mt-6 grid gap-4 md:mt-0 md:block">
                {STEPS.map((s, i) => {
                  const on = nodeOn(i)
                  return (
                    <div
                      key={s.n}
                      className={`card md:absolute md:h-[var(--ch)] md:w-[var(--cw)] md:py-6 ${CORNERS[i]} ${i === 3 ? '!border-dashed' : ''}`}
                      style={{
                        ['--cw' as string]: `${CARD_W}px`,
                        ['--ch' as string]: `${CARD_H}px`,
                        opacity: on ? 1 : 0.4,
                        backgroundColor: on ? '#ffffff' : undefined,
                        borderColor: on ? 'var(--hl-mint)' : undefined,
                        transition: 'opacity .4s ease, background-color .4s ease, border-color .4s ease',
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-[400ms]"
                          style={{
                            borderColor: on ? 'var(--hl-mint)' : 'var(--hl-hairline)',
                            color: on ? '#3f9a76' : '#7e908c',
                          }}
                          aria-hidden="true"
                        >
                          <s.Icon className="h-4 w-4" strokeWidth={1.8} />
                        </span>
                        <p className="hl-mono text-xs font-medium text-hardline-300">{s.n}</p>
                      </div>
                      <p className="mt-1.5 text-base font-semibold text-deep-field">{s.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-[color:var(--hl-text)]">{s.body}</p>
                    </div>
                  )
                })}
              </div>

              <svg
                viewBox="0 0 440 440"
                aria-hidden="true"
                className="pointer-events-none mx-auto order-first block w-[300px] max-w-full md:absolute md:left-1/2 md:top-1/2 md:w-[var(--svg)] md:max-w-none md:-translate-x-1/2 md:-translate-y-1/2"
                style={{ ['--svg' as string]: `${svgPx}px` }}
              >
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

                {/* center label: two words, nothing else */}
                <text x={C} y={C - 4} textAnchor="middle" fontSize="17" fontWeight="600" fill="#0b1f17" letterSpacing="2">
                  PROJECT
                </text>
                <text x={C} y={C + 20} textAnchor="middle" fontSize="17" fontWeight="600" fill="#0b1f17" letterSpacing="2">
                  MEMORY
                </text>

                {/* once the loop closes, it feeds itself */}
                <g className="motion-reduce:hidden" style={{ opacity: done ? 1 : 0, transition: 'opacity .6s ease' }}>
                  {[0, 1, 2].map(k => (
                    <circle key={k} r="3.5" fill="#59af8c">
                      <animateMotion dur="9s" repeatCount="indefinite" begin={`${k * 3}s`} path={FULL_CIRCLE} />
                    </circle>
                  ))}
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
