/* Where Hardline fits (seed deck, slide 8). Three layers, read bottom to top:
   the field data input layer starts the project management workflows, and the
   workflows land in the systems the team already runs. Reality capture sits
   beside Hardline as a complement, not a competitor. */

const HEADING = 'Hardline is the source for the full tech stack'
const SUB = 'Conversations start the workflows. The workflows fill the systems your team already runs.'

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

function Up() {
  return (
    <div className="flex justify-center py-2" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="h-6 w-6 text-clay" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20V5m0 0l-6 6m6-6l6 6" />
      </svg>
    </div>
  )
}

export default function Ecosystem() {
  return (
    <section>
      <h2 className="hl-h2 max-w-3xl">{HEADING}</h2>
      <p className="mt-5 max-w-2xl text-[19px] leading-relaxed text-[color:var(--hl-text)]">{SUB}</p>

      <div className="mt-10">
        {/* Systems of record */}
        <div className="flex flex-col gap-4 rounded-[4px] border border-[color:var(--rule-warm)] bg-white p-6 md:flex-row md:items-center md:gap-8">
          <LayerLabel>Systems of record</LayerLabel>
          <ul className="grid flex-1 grid-cols-2 items-center gap-x-8 gap-y-6 sm:grid-cols-4">
            {SYSTEMS.map(l => (
              <li key={l.name} className="flex items-center" title={l.name}>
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

        <Up />

        {/* Project management workflows */}
        <div className="flex flex-col gap-4 rounded-[4px] border border-[color:var(--rule-warm)] bg-white p-6 md:flex-row md:items-center md:gap-8">
          <LayerLabel>Project management workflows</LayerLabel>
          <ul className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
            {WORKFLOWS.map(w => (
              <li
                key={w}
                className="flex min-h-[56px] items-center justify-center rounded-[4px] border border-clay bg-paper px-3 py-2 text-center text-[15px] font-semibold leading-tight text-deep-field"
              >
                {w}
              </li>
            ))}
          </ul>
        </div>

        <Up />

        {/* Field data input layer */}
        <div className="flex flex-col gap-4 md:flex-row md:items-stretch md:gap-8 md:pl-6">
          <div className="flex items-center">
            <LayerLabel>Field data input layer</LayerLabel>
          </div>
          <div className="grid flex-1 items-stretch gap-3 md:grid-cols-[1.2fr_auto_1fr]">
            <div className="rounded-[4px] bg-mint p-6">
              <p className="text-[15px] font-semibold uppercase tracking-[0.1em] text-deep-field">Hardline</p>
              <p className="mt-2 text-[21px] font-semibold leading-snug text-deep-field">Real-time decision context</p>
              <p className="mt-1 text-[17px] leading-snug text-deep-field">Why it was built.</p>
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
