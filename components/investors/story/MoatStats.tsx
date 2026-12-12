import Pencil from '@/components/Pencil'

/* Our moat is data (seed deck, slide 11). Three stat plates on hatched frames,
   the same treatment as the stat block on hardlineapp.com, then the claim. */

const HEADING = 'Our moat is data'
const SUB_LEAD =
  'The data required to automate construction management has never been systematically captured, '
const SUB_MARK = 'until now.'

const STATS = [
  { value: '324,774', label: 'minutes transcribed on Hardline' },
  { value: '51', label: 'captures per active user a month' },
  { value: '18.6K+', label: 'conversations captured this year' },
]

export default function MoatStats() {
  return (
    <section>
      <h2 className="hl-h2">{HEADING}</h2>
      <p className="mt-5 max-w-2xl text-[19px] leading-relaxed text-[color:var(--hl-text)]">
        {SUB_LEAD}
        <Pencil>{SUB_MARK}</Pencil>
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {STATS.map(s => (
          <div key={s.label} className="hl-hatch flex min-w-0">
            <div className="hl-plate flex min-w-0 flex-1 flex-col items-center justify-center px-4 py-8 text-center">
              <p className="hl-mono text-[36px] font-normal leading-none tracking-[-0.02em] text-clay-deep">
                {s.value}
              </p>
              <p className="mt-3 max-w-[18ch] text-[15px] font-medium leading-snug text-forest">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-[4px] bg-forest p-7 md:p-8">
        <p className="text-[19px] leading-relaxed text-paper md:text-[21px]">
          Hardline captures decisions, commitments and dependencies{' '}
          <strong className="font-semibold">at their source</strong>, building a proprietary dataset
          of how construction projects actually run.
        </p>
      </div>
    </section>
  )
}
