import Pencil from '@/components/Pencil'

/* A fully autonomous project manager (seed deck, "the only path" slide).
   Full-bleed Deep Field band. The loop is drawn as a ring around the
   autonomous project manager: capture, connect and execute are live today
   (solid mint arcs, with a signal travelling them); reinforcement learning is
   what we are building next (dashed clay arc). Keep that distinction visible. */

const HEADING_LEAD = 'Hardline is the only path to a fully autonomous '
const HEADING_MARK = 'project manager'
const SUB = 'Every conversation we capture trains the system that will run the job.'

const POINTS = [
  {
    n: '01',
    title: 'Data nobody else can access',
    body: '324,774 minutes of real job-site conversation, captured at the source.',
  },
  {
    n: '02',
    title: 'A loop that learns from every decision',
    body: 'Every approval and correction becomes a labelled outcome.',
  },
  {
    n: '03',
    title: 'Autonomy in the conversation',
    body: 'Hardline runs the workflow without any interface. People approve.',
  },
]

type Step = { title: string; body: string; live: boolean }

// Clockwise from the top.
const LOOP: Step[] = [
  { title: 'Capture', body: 'every conversation', live: true },
  { title: 'Connect', body: 'decisions and reasons', live: true },
  { title: 'Execute', body: 'workflows in your systems', live: true },
  { title: 'Learn', body: 'reinforcement learning from approvals', live: false },
]

const LOOP_NOTE = 'Every loop adds to project memory, and makes the next action better.'

// Ring geometry, in a 400×400 viewBox.
const C = 200
const R = 150
// Node positions: top, right, bottom, left.
const POS = [
  { x: C, y: C - R },
  { x: C + R, y: C },
  { x: C, y: C + R },
  { x: C - R, y: C },
]
// Quarter arcs between consecutive nodes, clockwise.
const arc = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  `M ${a.x} ${a.y} A ${R} ${R} 0 0 1 ${b.x} ${b.y}`
const LIVE_PATH = `M ${POS[0].x} ${POS[0].y} A ${R} ${R} 0 0 1 ${POS[1].x} ${POS[1].y} A ${R} ${R} 0 0 1 ${POS[2].x} ${POS[2].y}`

function Badge({ live }: { live: boolean }) {
  return live ? (
    <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold uppercase tracking-[0.1em] text-mint-400">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-mint" />
      </span>
      Live
    </span>
  ) : (
    <span className="text-[15px] font-semibold uppercase tracking-[0.1em] text-clay-light">Next</span>
  )
}

function Ring() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {/* faint full ring */}
        <circle cx={C} cy={C} r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="18" />
        {/* live arcs: capture → connect → execute */}
        <path d={arc(POS[0], POS[1])} fill="none" stroke="#59AF8C" strokeWidth="3" />
        <path d={arc(POS[1], POS[2])} fill="none" stroke="#59AF8C" strokeWidth="3" />
        {/* execute → learn is live output feeding the next stage */}
        <path d={arc(POS[2], POS[3])} fill="none" stroke="#59AF8C" strokeWidth="3" strokeOpacity="0.55" />
        {/* next: learn → capture */}
        <path d={arc(POS[3], POS[0])} fill="none" stroke="#C07A57" strokeWidth="3" strokeDasharray="6 8" />
        {/* arrowheads at each node entry */}
        {[1, 2, 3, 0].map(i => {
          const p = POS[i]
          // tangent direction at node i for a clockwise circle
          const dx = -(p.y - C) / R
          const dy = (p.x - C) / R
          const bx = p.x - dx * 26
          const by = p.y - dy * 26
          const nx = -dy
          const ny = dx
          const pts = `${bx + dx * 10},${by + dy * 10} ${bx - nx * 6},${by - ny * 6} ${bx + nx * 6},${by + ny * 6}`
          return <polygon key={i} points={pts} fill={i === 0 ? '#C07A57' : '#59AF8C'} />
        })}
        {/* a signal travelling the live part of the loop */}
        <circle r="6" fill="#6FC49F" className="motion-reduce:hidden">
          <animateMotion dur="4s" repeatCount="indefinite" path={LIVE_PATH} />
        </circle>
        <circle r="12" fill="#6FC49F" opacity="0.25" className="motion-reduce:hidden">
          <animateMotion dur="4s" repeatCount="indefinite" path={LIVE_PATH} />
        </circle>
      </svg>

      {/* centre */}
      <div className="absolute left-1/2 top-1/2 flex h-[36%] w-[36%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-[color:var(--rule-dark)] bg-forest p-4 text-center">
        <p className="text-[15px] font-semibold uppercase tracking-[0.1em] text-mint-400">Project memory</p>
        <p className="mt-1.5 text-[17px] font-semibold leading-tight text-paper md:text-[19px]">
          Autonomous project manager
        </p>
      </div>

      {/* nodes */}
      {LOOP.map((s, i) => {
        const p = POS[i]
        return (
          <div
            key={s.title}
            className={`absolute w-[40%] max-w-[180px] -translate-x-1/2 -translate-y-1/2 rounded-[4px] px-3.5 py-3 text-center ${
              s.live
                ? 'border border-mint/60 bg-deep-field'
                : 'border border-dashed border-clay-light bg-deep-field'
            }`}
            style={{ left: `${(p.x / 400) * 100}%`, top: `${(p.y / 400) * 100}%` }}
          >
            <Badge live={s.live} />
            <p className="mt-1 text-[19px] font-semibold leading-tight text-paper">{s.title}</p>
            <p className="mt-0.5 text-[15px] leading-snug text-[color:var(--paper-70)]">{s.body}</p>
          </div>
        )
      })}
    </div>
  )
}

export default function Autonomy() {
  return (
    <section className="hl-dark bg-deep-field">
      <div className="mx-auto w-full max-w-[1120px] px-6 py-20 md:py-28">
        <p className="section-label mb-4">The vision</p>
        <h2 className="hl-h2 max-w-3xl">
          {HEADING_LEAD}
          <Pencil tone="mint">{HEADING_MARK}</Pencil>
        </h2>
        <p className="mt-7 max-w-2xl text-[19px] leading-relaxed text-[color:var(--paper-80)]">{SUB}</p>

        <div className="mt-14 grid items-center gap-14 md:grid-cols-[1fr_1.1fr] md:gap-16">
          <div className="border-b border-[color:var(--rule-dark)]">
            {POINTS.map(p => (
              <div
                key={p.n}
                className="grid grid-cols-[48px_1fr] gap-4 border-t border-[color:var(--rule-dark)] py-6"
              >
                <p className="hl-mono text-[19px] font-semibold leading-snug text-clay-light">{p.n}</p>
                <div>
                  <h3 className="text-[21px] font-normal leading-snug text-paper">{p.title}</h3>
                  <p className="mt-1 text-[17px] leading-relaxed text-[color:var(--paper-70)]">{p.body}</p>
                </div>
              </div>
            ))}
          </div>

          <div>
            {/* ring on tablet and up; a stacked track on phones */}
            <div className="hidden sm:block">
              <Ring />
            </div>
            <ol className="flex flex-col gap-2 sm:hidden">
              {LOOP.map(s => (
                <li
                  key={s.title}
                  className={`flex items-center justify-between gap-4 rounded-[4px] px-5 py-4 ${
                    s.live ? 'border border-mint/60 bg-forest' : 'border border-dashed border-clay-light'
                  }`}
                >
                  <div>
                    <p className="text-[19px] font-semibold leading-snug text-paper">{s.title}</p>
                    <p className="text-[15px] leading-snug text-[color:var(--paper-70)]">{s.body}</p>
                  </div>
                  <Badge live={s.live} />
                </li>
              ))}
            </ol>
            <p className="mt-6 text-center text-[17px] leading-relaxed text-[color:var(--paper-80)]">{LOOP_NOTE}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
