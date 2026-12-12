'use client'

import { useEffect, useRef, useState } from 'react'

/* Where Hardline fits (seed deck, tech-stack slide), merged with the old
   "authoring pen" step of How it works. Three layers, read bottom to top: the
   field data input layer starts the project management workflows, and the
   workflows land in the systems the team already runs. Reality capture sits
   beside Hardline as a complement, not a competitor.
   On scroll-in it plays bottom to top: Hardline lights, signals travel up,
   each workflow is written, then each system fills. Reduced motion shows the
   finished state. */

const HEADING = 'Hardline is the source for the full tech stack'
const SUB_LEAD = 'Hardline holds the authoring pen. '
const SUB =
  "The field conversation is where every decision is made. Hardline captures it first and writes it into every system the project depends on, without anyone lifting a finger."
const MCP_LINE = 'Plus Hardline MCP, so any tool or AI can pull the same context.'

// Logos come from the seed deck's tech-stack slide. `h` is the display height
// in px, tuned so wordmarks and icon-only marks read at a similar weight.
type Logo = { name: string; src: string; w: number; h: number; dark?: boolean }

const SYSTEMS: Logo[] = [
  { name: 'Fieldwire by Hilti', src: '/investors/logos/fieldwire.png', w: 328, h: 46 },
  { name: 'Procore', src: '/investors/logos/procore.png', w: 245, h: 32 },
  { name: 'Autodesk', src: '/investors/logos/autodesk.png', w: 63, h: 43 },
  { name: 'Buildertrend', src: '/investors/logos/buildertrend.png', w: 247, h: 55 },
  { name: 'Sage', src: '/investors/logos/sage.png', w: 138, h: 55 },
  { name: 'Oracle', src: '/investors/logos/oracle.png', w: 203, h: 29 },
  { name: 'Microsoft Project', src: '/investors/logos/microsoft-project.png', w: 59, h: 55 },
  { name: 'Power BI', src: '/investors/logos/power-bi.png', w: 40, h: 55 },
]

const SYSTEM_HEIGHT: Record<string, number> = {
  'Fieldwire by Hilti': 26,
  Procore: 20,
  Autodesk: 26,
  Buildertrend: 30,
  Sage: 30,
  Oracle: 17,
  'Microsoft Project': 32,
  'Power BI': 32,
}

const WORKFLOWS = [
  'Daily reports',
  'RFIs',
  'Schedule updates',
  'Safety inspections',
  'Change orders',
  'Tasks and follow-ups',
  'Risk and legal',
]

const REALITY_CAPTURE: Logo[] = [
  { name: 'OpenSpace', src: '/investors/logos/openspace.png', w: 800, h: 187 },
  { name: 'Buildots', src: '/investors/logos/buildots.png', w: 800, h: 332, dark: true },
  { name: 'DroneDeploy', src: '/investors/logos/dronedeploy.png', w: 800, h: 179 },
]

function LayerLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[15px] font-semibold uppercase leading-snug tracking-[0.1em] text-forest md:w-[150px] md:shrink-0">
      {children}
    </p>
  )
}

// A connector with a signal travelling up it: Hardline writing upward.
function Up({ on, delay }: { on: boolean; delay: number }) {
  return (
    <div className="flex justify-center py-1" aria-hidden="true">
      <div className="relative h-10 w-6">
        <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-clay/40" />
        <svg viewBox="0 0 24 24" className="absolute -top-1 left-0 h-6 w-6 text-clay" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 11l6-6 6 6" />
        </svg>
        {on && (
          <span
            className="eco-signal absolute left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-clay"
            style={{ animationDelay: `${delay}ms` }}
          />
        )}
      </div>
    </div>
  )
}

const STYLE = `
@keyframes ecoSignal { 0% { bottom: 0; opacity: 0 } 15% { opacity: 1 } 85% { opacity: 1 } 100% { bottom: 100%; opacity: 0 } }
.eco-signal { bottom: 0; opacity: 0; animation: ecoSignal 1.6s ease-in infinite; }
.eco-item { transition: opacity .5s ease, transform .5s ease, border-color .5s ease, background-color .5s ease; }
@media (prefers-reduced-motion: reduce) { .eco-signal { display: none } .eco-item { transition: none } }
`

export default function Ecosystem() {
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
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Timeline (ms), bottom to top.
  const T_WORKFLOWS = 700
  const T_SYSTEMS = T_WORKFLOWS + WORKFLOWS.length * 110 + 500
  const hidden = { opacity: 0.25, transform: 'translateY(6px)' }
  const shown = { opacity: 1, transform: 'none' }

  return (
    <section>
      <style>{STYLE}</style>
      <h2 className="hl-h2 max-w-3xl">{HEADING}</h2>
      <p className="mt-5 max-w-3xl text-[19px] leading-relaxed text-[color:var(--hl-text)]">
        <strong className="font-semibold text-deep-field">{SUB_LEAD}</strong>
        {SUB}
      </p>

      <div ref={ref} className="mt-10">
        {/* Systems of record */}
        <div className="flex flex-col gap-4 rounded-[4px] border border-[color:var(--rule-warm)] bg-white p-6 md:flex-row md:items-center md:gap-8">
          <LayerLabel>Systems of record</LayerLabel>
          <ul className="grid flex-1 grid-cols-2 items-center gap-x-8 gap-y-6 sm:grid-cols-4">
            {SYSTEMS.map((l, i) => (
              <li
                key={l.name}
                className="eco-item flex items-center"
                title={l.name}
                style={{ ...(on ? shown : hidden), transitionDelay: on ? `${T_SYSTEMS + i * 90}ms` : '0ms' }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={l.src}
                  alt={l.name}
                  width={l.w}
                  height={l.h}
                  loading="lazy"
                  style={{ height: SYSTEM_HEIGHT[l.name], width: 'auto' }}
                />
              </li>
            ))}
          </ul>
        </div>

        <Up on={on} delay={T_SYSTEMS - 600} />

        {/* Project management workflows */}
        <div className="flex flex-col gap-4 rounded-[4px] border border-[color:var(--rule-warm)] bg-white p-6 md:flex-row md:items-center md:gap-8">
          <LayerLabel>Project management workflows</LayerLabel>
          <ul className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
            {WORKFLOWS.map((w, i) => (
              <li
                key={w}
                className="eco-item flex min-h-[56px] items-center justify-center rounded-[4px] border border-clay bg-paper px-3 py-2 text-center text-[15px] font-semibold leading-tight text-deep-field"
                style={{ ...(on ? shown : hidden), transitionDelay: on ? `${T_WORKFLOWS + i * 110}ms` : '0ms' }}
              >
                {w}
              </li>
            ))}
          </ul>
        </div>

        <Up on={on} delay={200} />

        {/* Field data input layer */}
        <div className="flex flex-col gap-4 md:flex-row md:items-stretch md:gap-8 md:pl-6">
          <div className="flex items-center">
            <LayerLabel>Field data input layer</LayerLabel>
          </div>
          <div className="grid flex-1 items-stretch gap-3 md:grid-cols-[1.2fr_auto_1fr]">
            <div className="eco-item hl-hatch flex" style={on ? shown : hidden}>
              <div className="flex flex-1 flex-col rounded-[4px] border-l-4 border-mint bg-deep-field p-6 shadow-[0_10px_30px_-12px_rgba(11,31,23,0.45)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/hardline-logo.png" alt="Hardline" width={2867} height={439} className="h-[22px] w-auto self-start" />
                <p className="mt-5 text-[21px] font-semibold leading-snug text-white">Real-time decision context</p>
                <p className="mt-1 text-[17px] leading-snug text-mint">Why it was built.</p>
                <p className="mt-5 flex gap-2 border-t border-white/15 pt-3 text-[15px] leading-snug text-white/80">
                  <span className="mt-[7px] h-[6px] w-[6px] shrink-0 rounded-full bg-mint" aria-hidden="true" />
                  <span>{MCP_LINE}</span>
                </p>
              </div>
            </div>
            <p className="flex items-center justify-center text-[32px] font-semibold leading-none text-clay" aria-hidden="true">
              +
            </p>
            <div className="rounded-[4px] border border-[color:var(--rule-warm)] bg-concrete p-6">
              <p className="text-[21px] font-semibold leading-snug text-deep-field">Reality capture</p>
              <p className="mt-1 text-[17px] leading-snug text-deep-field">What was built.</p>
              <ul className="mt-4 grid grid-cols-3 gap-2">
                {REALITY_CAPTURE.map(l => (
                  <li
                    key={l.name}
                    title={l.name}
                    className={`flex h-12 items-center justify-center rounded-[4px] px-3 ${
                      l.dark ? 'bg-[#191e2a]' : 'border border-[color:var(--rule-warm)] bg-white'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={l.src}
                      alt={l.name}
                      width={l.w}
                      height={l.h}
                      loading="lazy"
                      className="h-auto max-h-7 w-full object-contain"
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
