import Pencil from '@/components/Pencil'

/* Traction, from the seed deck: demand (customers slide), how one account
   expands (Arbor case study) and three quarters of momentum (velocity slide). */

const HEADING_LEAD = 'Demand is outrunning '
const HEADING_MARK = 'our team.'

const STATS = [
  { value: '51', label: 'Paying clients' },
  { value: '7', label: 'Live enterprise pilots' },
  { value: '42', label: 'Open deals in pipeline' },
  { value: '1', label: 'Person running every pilot' },
]

const ARBOR = [
  { n: '01', title: 'One product-led user', body: 'Self-service signup' },
  { n: '02', title: 'Operations team engaged', body: 'Usage spreads across the team' },
  { n: '03', title: 'Full company expansion', body: 'Every team on Hardline' },
  { n: '04', title: 'Full workflow embedding', body: 'Mandated on every conversation' },
]

const QUARTERS = [
  { q: 'Q2 2026', title: 'Rebuild', body: 'New product from the ground up, with a first batch of clients.', stat: '144', statLabel: 'commits a month' },
  { q: 'Q3 2026', title: 'Expand', body: 'More workflows, enterprise use cases, first formal clients.', stat: '177', statLabel: 'users added' },
  { q: 'Q4 2026', title: 'Deepen', body: 'Repeat usage and a repeatable sales and pilot process.', stat: '127%', statLabel: 'more users on multiple workflows' },
  { q: 'Now', title: 'Over capacity', body: 'Demand is ahead of what the team can support.', stat: null, statLabel: null },
]

export default function Traction() {
  return (
    <section>
      <p className="section-label mb-4">Traction</p>
      <h2 className="hl-h2 max-w-3xl">
        {HEADING_LEAD}
        <Pencil>{HEADING_MARK}</Pencil>
      </h2>

      {/* headline numbers */}
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {STATS.map(s => (
          <div key={s.label} className="hl-hatch flex min-w-0">
            <div className="hl-plate flex min-w-0 flex-1 flex-col items-center justify-center px-4 py-7 text-center">
              <p className="hl-mono text-[44px] font-normal leading-none tracking-[-0.02em] text-clay-deep">{s.value}</p>
              <p className="mt-3 text-[15px] font-medium leading-snug text-forest">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Arbor: one user to the whole company */}
      <div className="mt-16">
        <h3 className="text-[26px] font-normal leading-snug text-deep-field md:text-[30px]">
          From one self-service user to full team adoption.
        </h3>
        <p className="mt-2 text-[17px] text-[color:var(--hl-text)]">Case study: Arbor Construction</p>

        <ol className="mt-8 grid grid-cols-2 items-end gap-3 md:grid-cols-4">
          {ARBOR.map((a, i) => {
            const heights = ['md:min-h-[150px]', 'md:min-h-[190px]', 'md:min-h-[230px]', 'md:min-h-[270px]']
            const tone =
              i === 3
                ? 'bg-forest text-paper'
                : i === 2
                  ? 'bg-clay-light text-deep-field'
                  : 'bg-concrete text-deep-field'
            return (
              <li
                key={a.n}
                className={`flex min-h-[150px] flex-col justify-between rounded-[4px] p-5 ${heights[i]} ${tone}`}
              >
                <p className="hl-mono text-[15px] font-semibold tracking-[0.1em] opacity-80">{a.n}</p>
                <div>
                  <p className="text-[19px] font-semibold leading-tight">{a.title}</p>
                  <p className="mt-1 text-[15px] leading-snug opacity-80">{a.body}</p>
                </div>
              </li>
            )
          })}
        </ol>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <p className="flex items-baseline gap-3 border-t border-[color:var(--rule-warm)] pt-4">
            <span className="hl-mono whitespace-nowrap text-[44px] leading-none text-clay">38 days</span>
            <span className="text-[17px] leading-snug text-deep-field">from first value to full company rollout</span>
          </p>
          <p className="flex items-baseline gap-3 border-t border-[color:var(--rule-warm)] pt-4">
            <span className="hl-mono text-[44px] leading-none text-clay">800+</span>
            <span className="text-[17px] leading-snug text-deep-field">conversations documented in the first 30 days</span>
          </p>
        </div>
      </div>

      {/* three quarters of momentum */}
      <div className="mt-16">
        <h3 className="text-[26px] font-normal leading-snug text-deep-field md:text-[30px]">
          Three quarters with our foot on the gas.
        </h3>
        <ol className="mt-8 grid gap-0 sm:grid-cols-2 md:grid-cols-4">
          {QUARTERS.map((q, i) => {
            const now = i === QUARTERS.length - 1
            return (
              <li
                key={q.q}
                className={`relative border-l-2 py-1 pl-5 pr-4 pb-8 md:border-l-0 md:border-t-2 md:pl-0 md:pt-6 ${
                  now ? 'border-clay' : 'border-mint'
                }`}
              >
                <span
                  className={`absolute -left-[7px] top-1.5 h-3 w-3 rounded-full md:-top-[7px] md:left-0 ${
                    now ? 'bg-clay' : 'bg-mint'
                  }`}
                  aria-hidden="true"
                />
                <p className={`text-[15px] font-semibold uppercase tracking-[0.1em] ${now ? 'text-clay' : 'text-forest'}`}>
                  {q.q}
                </p>
                <p className="mt-1 text-[21px] font-semibold text-deep-field">{q.title}</p>
                <p className="mt-1 text-[15px] leading-snug text-[color:var(--hl-text)]">{q.body}</p>
                {q.stat && (
                  <p className="mt-4">
                    <span className="hl-mono text-[32px] leading-none text-clay-deep">{q.stat}</span>{' '}
                    <span className="text-[15px] text-forest">{q.statLabel}</span>
                  </p>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
