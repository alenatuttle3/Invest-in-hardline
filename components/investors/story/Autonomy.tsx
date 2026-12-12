import Pencil from '@/components/Pencil'

/* A fully autonomous project manager (seed deck, slide 13). Full-bleed Deep
   Field band. The loop is shown as a four-step track: capture and connect are
   live today (solid), execute and reinforcement learning are what we are
   building next (dashed). Keep that distinction visible. */

const HEADING_LEAD = 'A fully autonomous '
const HEADING_MARK = 'project manager'
const SUB = 'Every conversation we capture trains the system that will run the job.'

const POINTS = [
  {
    n: '01',
    title: 'Data nobody else has',
    body: '324,774 minutes of real job-site conversation, captured at the source.',
  },
  {
    n: '02',
    title: 'A loop that learns',
    body: 'Every approval and correction becomes a training signal.',
  },
  { n: '03', title: 'Autonomy', body: 'Hardline runs the workflow. People approve.' },
]

const LOOP = [
  { title: 'Capture', body: 'every conversation', live: true },
  { title: 'Connect', body: 'decisions and reasons', live: true },
  { title: 'Execute', body: 'workflows in your systems', live: false },
  { title: 'Reinforcement learning', body: 'from approvals and outcomes', live: false },
]

const LOOP_NOTE = 'Every loop adds to project memory, and makes the next action better.'

export default function Autonomy() {
  return (
    <section className="hl-dark bg-deep-field">
      <div className="mx-auto w-full max-w-[1040px] px-6 py-20 md:py-28">
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="hl-h2">
              {HEADING_LEAD}
              <Pencil tone="mint">{HEADING_MARK}</Pencil>
            </h2>
            <p className="mt-7 text-[19px] leading-relaxed text-[color:var(--paper-80)]">{SUB}</p>

            <div className="mt-10 border-b border-[color:var(--rule-dark)]">
              {POINTS.map(p => (
                <div
                  key={p.n}
                  className="grid grid-cols-[48px_1fr] gap-4 border-t border-[color:var(--rule-dark)] py-5"
                >
                  <p className="hl-mono text-[19px] font-semibold leading-snug text-clay-light">{p.n}</p>
                  <div>
                    <h3 className="text-[21px] font-normal leading-snug text-paper">{p.title}</h3>
                    <p className="mt-1 text-[17px] leading-relaxed text-[color:var(--paper-70)]">{p.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <ol className="flex flex-col">
              {LOOP.map((s, i) => (
                <li key={s.title} className="flex flex-col">
                  <div
                    className={`flex items-center justify-between gap-4 rounded-[4px] px-5 py-4 ${
                      s.live
                        ? 'border border-[color:var(--paper-60)] bg-forest'
                        : 'border border-dashed border-[color:var(--paper-60)]'
                    }`}
                  >
                    <div>
                      <p className="text-[19px] font-semibold leading-snug text-paper">{s.title}</p>
                      <p className="text-[15px] leading-snug text-[color:var(--paper-70)]">{s.body}</p>
                    </div>
                    <span className="whitespace-nowrap text-[15px] font-medium uppercase tracking-[0.1em] text-[color:var(--paper-70)]">
                      {s.live ? 'Live today' : 'Building next'}
                    </span>
                  </div>
                  {i < LOOP.length - 1 && (
                    <div className="flex justify-center py-1.5" aria-hidden="true">
                      <svg viewBox="0 0 24 24" className="h-5 w-5 text-clay-light" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 4v15m0 0l-6-6m6 6l6-6" />
                      </svg>
                    </div>
                  )}
                </li>
              ))}
            </ol>
            <p className="mt-6 text-[17px] leading-relaxed text-[color:var(--paper-80)]">{LOOP_NOTE}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
