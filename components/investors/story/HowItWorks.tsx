'use client'

import { useEffect, useRef } from 'react'

/* =============================================================================
   Scroll-driven "How it works" scene.
   Self-contained: all CSS scoped under .hl-howitworks, all animation runs on a
   single canvas driven by this section's scroll position. An IntersectionObserver
   only runs the rAF loop while the section is on screen. prefers-reduced-motion
   freezes the ambient motion, shows one static highlighted decision path in
   step 3 and never holds the scroll.

   Three scroll stages, each with copy pinned in the left panel:
     1 Capture      — a live call; nodes scatter in.
     2 Intelligence — nodes settle into a cross-linked knowledge map. Once it
                      has formed, the map recedes a little, Hardline (the gear)
                      appears inside it as the orchestrator, tech-stack logos
                      fade in around the edge, and one decision path at a time
                      lights up, starting with Mike, foreman: a person, the
                      field event they raised, Hardline, the workflows it runs
                      (each writing into its systems), the outcome, and a signal
                      back to Hardline (the learning loop).
     3 Autonomous   — once the paths have finished, Hardline floats to the top
                      and the workflows and systems organize beneath it into
                      the tech-stack tree.

   The page holds at the end of this section until the finale has played once,
   so every visitor sees the whole sequence (a thin progress line shows it).
   ============================================================================= */

type Cat = 'project' | 'phase' | 'person' | 'issue' | 'decision' | 'workflow'

type NodeDef = {
  id: string
  cat: Cat
  imp: 1 | 2 | 3
  x: number // % of map width
  y: number // % of map height
  label: string
  color?: string
}

// Brand palette, matching hardlineapp.com and the seed deck: Forest for the
// job's structure, Mint for issues and decisions, Clay for the artifacts
// Hardline authors (the same clay as the workflow chips in the deck). Flat
// dots, no glow.
const CAT_COLOR: Record<Cat, string> = {
  project: '#1f3f33',
  phase: '#2a5243',
  person: '#7e908c',
  issue: '#59af8c',
  decision: '#6fc49f',
  workflow: '#a85e42',
}
const CAT_RANK: Record<Cat, number> = {
  project: 6,
  phase: 5,
  person: 4,
  issue: 3,
  decision: 2,
  workflow: 1,
}
// Hardline brand green: orchestration and the feedback signal.
const HL_GREEN = '#59af8c'
const CLAY = '#a85e42'

// Labels are illustrative (product vision), not customer records.
const NODES: NodeDef[] = [
  { id: 'proj_a', cat: 'project', imp: 3, x: 30, y: 16, label: 'Tower A, 22F' },
  { id: 'proj_b', cat: 'project', imp: 3, x: 72, y: 18, label: 'Parking Structure' },
  { id: 'proj_c', cat: 'project', imp: 2, x: 52, y: 90, label: 'Lobby Renovation' },
  { id: 'foundation', cat: 'phase', imp: 2, x: 12, y: 28, label: 'Foundation' },
  { id: 'steel', cat: 'phase', imp: 2, x: 46, y: 10, label: 'Structural Steel' },
  { id: 'mep', cat: 'phase', imp: 2, x: 88, y: 8, label: 'MEP Rough-In' },
  { id: 'envelope', cat: 'phase', imp: 1, x: 92, y: 34, label: 'Building Envelope' },
  { id: 'finishes', cat: 'phase', imp: 1, x: 86, y: 60, label: 'Finishes' },
  { id: 'closeout', cat: 'phase', imp: 1, x: 34, y: 94, label: 'Closeout' },
  { id: 'foreman', cat: 'person', imp: 2, x: 10, y: 50, label: 'Mike, foreman' },
  { id: 'elec', cat: 'person', imp: 2, x: 90, y: 52, label: 'Allied Electric' },
  { id: 'roofer', cat: 'person', imp: 2, x: 86, y: 82, label: 'Jaime, roofer' },
  { id: 'super', cat: 'person', imp: 2, x: 12, y: 74, label: 'Superintendent' },
  { id: 'inspector', cat: 'person', imp: 1, x: 24, y: 88, label: 'City Inspector' },
  { id: 'iss_steel', cat: 'issue', imp: 2, x: 26, y: 40, label: 'Steel delivery delay' },
  { id: 'iss_mep', cat: 'issue', imp: 2, x: 28, y: 62, label: 'MEP coord. gap' },
  { id: 'iss_insul', cat: 'issue', imp: 2, x: 74, y: 70, label: 'Insulation change' },
  { id: 'iss_permit', cat: 'issue', imp: 1, x: 8, y: 10, label: 'Permit hold, Lvl 8' },
  { id: 'dec_delivery', cat: 'decision', imp: 2, x: 38, y: 30, label: 'Delivery confirmed' },
  { id: 'dec_co', cat: 'decision', imp: 2, x: 84, y: 30, label: 'CO approved' },
  { id: 'dec_eng', cat: 'decision', imp: 2, x: 46, y: 80, label: 'Engineer response' },
  { id: 'dec_rfi', cat: 'decision', imp: 2, x: 36, y: 70, label: 'RFI resolved' },
  { id: 'wf_sched', cat: 'workflow', imp: 2, x: 64, y: 32, label: 'Schedule Update' },
  { id: 'wf_follow', cat: 'workflow', imp: 2, x: 52, y: 22, label: 'Sub follow-up' },
  { id: 'wf_rfi', cat: 'workflow', imp: 3, x: 60, y: 66, label: 'RFI' },
  { id: 'wf_co', cat: 'workflow', imp: 2, x: 76, y: 48, label: 'Change Order' },
  { id: 'wf_log', cat: 'workflow', imp: 1, x: 18, y: 18, label: 'Daily Report' },
  { id: 'wf_insp', cat: 'workflow', imp: 1, x: 66, y: 94, label: 'Safety Inspection' },
  { id: 'wf_risk', cat: 'workflow', imp: 1, x: 90, y: 92, label: 'Risk & Legal' },
]

const EDGES: [string, string][] = [
  ['proj_a', 'foundation'], ['proj_a', 'steel'], ['proj_a', 'mep'], ['proj_a', 'envelope'],
  ['proj_b', 'mep'], ['proj_b', 'finishes'], ['proj_b', 'envelope'],
  ['proj_c', 'finishes'], ['proj_c', 'closeout'],
  ['proj_a', 'foreman'], ['proj_a', 'elec'], ['proj_a', 'super'],
  ['proj_b', 'roofer'], ['proj_b', 'elec'],
  ['proj_c', 'inspector'], ['proj_c', 'super'],
  ['steel', 'iss_steel'], ['mep', 'iss_mep'], ['foundation', 'iss_permit'], ['inspector', 'iss_permit'],
  ['envelope', 'iss_insul'], ['proj_b', 'iss_insul'], ['elec', 'iss_mep'],
  // The links each decision path travels along (Hardline's own links are
  // added in step 3 only).
  ['foreman', 'iss_steel'], ['wf_sched', 'wf_follow'], ['wf_follow', 'dec_delivery'],
  ['roofer', 'iss_insul'], ['wf_co', 'dec_co'], ['dec_co', 'wf_sched'],
  ['super', 'iss_mep'], ['wf_rfi', 'dec_eng'], ['dec_eng', 'dec_rfi'],
  ['iss_steel', 'dec_delivery'], ['steel', 'wf_follow'], ['proj_b', 'wf_sched'], ['mep', 'wf_co'],
  ['inspector', 'dec_rfi'], ['proj_c', 'dec_eng'], ['dec_co', 'proj_b'],
  ['wf_log', 'foundation'], ['wf_log', 'proj_a'], ['dec_delivery', 'wf_log'],
  ['closeout', 'wf_insp'], ['inspector', 'wf_insp'], ['proj_c', 'wf_insp'],
  ['wf_risk', 'roofer'], ['wf_risk', 'finishes'], ['proj_a', 'proj_b'],
]

// Tech-stack systems, drawn as logo chips. x/y is where each sits on the edge
// of the map in step 3 (% of map); the final tree lays them out in a grid.
// Icon-only marks carry a name in the tree when there's room.
type SysDef = { key: string; src: string; name?: string; x: number; y: number }
const SYSTEMS: SysDef[] = [
  { key: 'procore', src: '/investors/logos/procore.png', x: 24, y: 0 },
  { key: 'fieldwire', src: '/investors/logos/fieldwire.png', x: 44, y: -2 },
  { key: 'autodesk', src: '/investors/logos/autodesk.png', name: 'Autodesk', x: 98, y: 64 },
  { key: 'buildertrend', src: '/investors/logos/buildertrend.png', x: 98, y: 82 },
  { key: 'sage', src: '/investors/logos/sage.png', x: 98, y: 42 },
  { key: 'oracle', src: '/investors/logos/oracle.png', x: 64, y: 0 },
  { key: 'msproject', src: '/investors/logos/microsoft-project.png', name: 'Project', x: 98, y: 20 },
  { key: 'powerbi', src: '/investors/logos/power-bi.png', name: 'Power BI', x: 82, y: 0 },
]
// Step 3: the systems each workflow writes into as a decision path runs.
const WRITES: Record<string, string[]> = {
  wf_sched: ['msproject', 'oracle', 'powerbi'],
  wf_follow: ['procore', 'fieldwire'],
  wf_co: ['sage', 'buildertrend'],
  wf_rfi: ['autodesk', 'procore'],
}
// Final tree: workflows left to right, and the systems each one feeds.
const TREE: [string, string[]][] = [
  ['wf_log', ['procore', 'fieldwire', 'buildertrend']],
  ['wf_rfi', ['procore', 'autodesk']],
  ['wf_sched', ['msproject', 'oracle', 'procore']],
  ['wf_insp', ['fieldwire', 'procore']],
  ['wf_co', ['sage', 'procore', 'buildertrend']],
  ['wf_follow', ['fieldwire', 'buildertrend', 'autodesk']],
  ['wf_risk', ['powerbi', 'oracle', 'sage']],
]

// Hardline's place inside the map in step 3 (% of map, like the nodes).
const HL_AT = { x: 56, y: 48 }

// Step-3 decision paths (illustrative). Each runs: person -> field event ->
// Hardline -> workflows -> outcome -> back to Hardline.
const FLOWS: string[][] = [
  ['foreman', 'iss_steel', 'HL', 'wf_sched', 'wf_follow', 'dec_delivery', 'HL'],
  ['roofer', 'iss_insul', 'HL', 'wf_co', 'dec_co', 'wf_sched', 'HL'],
  ['super', 'iss_mep', 'HL', 'wf_rfi', 'dec_eng', 'dec_rfi', 'HL'],
]
const SEG = 0.55 // seconds per hop
const HOPS = 6
const ACTIVE = SEG * HOPS // ~3.3s of travel per workflow
const HOLD = 0.5 // let the return pulse land
const GAP = 0.35 // short pause before the next workflow
const CYCLE = ACTIVE + HOLD + GAP
const WRITE_T = 0.4 // a workflow's write into its systems
// Finale: Hardline floats to the top and everything organizes beneath it.
const ORG_START = FLOWS.length * CYCLE - GAP
const ORG_DUR = 2.0
const TREE_LINKS = 1.3
const FIN_DONE = ORG_DUR * 0.6 + TREE_LINKS + 0.4 // finale length
const DONE_T = ORG_START + FIN_DONE

// Copy: edit freely. Each body is a list of paragraphs.
const STEPS: { tag: string; title: string; body: string[]; close?: string }[] = [
  {
    tag: '01 / Capture',
    title: "The field already talks. That's our way in.",
    body: [
      'Hardline captures phone calls, meetings and site walks using the devices contractors already carry. No new habits. No data entry. Value from the first conversation.',
    ],
  },
  {
    tag: '02 / Intelligence',
    title: 'Every job, finally with a memory.',
    body: [
      'Hardline connects conversations, people, decisions and commitments across a project, building a living record of what happened, why it happened and what still needs to happen.',
    ],
  },
  {
    tag: '03 / Autonomous project management',
    title: 'From documenting work to running it.',
    body: [
      'A scope change triggers a change order. A field question initiates an RFI. A missed commitment prompts a follow-up.',
      'As Hardline learns how projects operate, it can take on more of the coordination itself.',
    ],
    close: 'Eventually, conversation is the interface. Hardline runs the project.',
  },
]

const S1_END = 0.32
const S2_END = 0.68
// The map finishes forming partway through step 2; from there the decision
// paths play (starting with Mike, foreman) while the Intelligence copy is up.
const S_PATHS = S1_END + (S2_END - S1_END) * 0.62
const S3_IN = 0.07 // scroll distance over which the paths' look fades in

type Curve = { x0: number; y0: number; cx: number; cy: number; x1: number; y1: number }
type Box = { x: number; y: number; w: number; h: number }

export default function HowItWorks() {
  const rootRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // next/font registers Montserrat under a hashed family name, so canvas text
    // has to use the resolved stack rather than the literal 'Montserrat'.
    const FONT = getComputedStyle(root).fontFamily
    const stepEls = Array.from(root.querySelectorAll<HTMLElement>('.hiw-step'))
    const dotEls = Array.from(root.querySelectorAll<HTMLElement>('.hiw-dot'))
    const labelEls = Array.from(root.querySelectorAll<HTMLElement>('.hiw-nodelabel'))
    const phoneEl = root.querySelector<HTMLElement>('.hiw-phone')
    const progressEl = root.querySelector<HTMLElement>('.hiw-progress')
    const gear = new Image()
    gear.src = '/investors/hardline-gear.png'
    const logos: Record<string, HTMLImageElement> = {}
    SYSTEMS.forEach(s => {
      const img = new Image()
      img.src = s.src
      logos[s.key] = img
    })

    // ---- math helpers ----
    const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t
    const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
    const easeOut5 = (t: number) => 1 - Math.pow(1 - t, 5)
    const rng = (seed: number) => {
      const x = Math.sin(seed) * 43758.5453
      return x - Math.floor(x)
    }
    const bez = (p0: number, p1: number, p2: number, p3: number, t: number) => {
      const u = 1 - t
      return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3
    }

    const idx = new Map(NODES.map((n, i) => [n.id, i]))
    const sysIdx = new Map(SYSTEMS.map((s, i) => [s.key, i]))
    const edgeIdx = new Map<string, number>()
    EDGES.forEach(([a, b], e) => {
      edgeIdx.set(`${a}|${b}`, e)
      edgeIdx.set(`${b}|${a}`, e)
    })
    // Every node Hardline links to in step 3.
    const hlLinks = Array.from(
      new Set(FLOWS.flatMap(f => f.filter((id, j) => id !== 'HL' && (f[j + 1] === 'HL' || f[j - 1] === 'HL')))),
    )

    // mutable per-node runtime state
    const nodes = NODES.map((n, i) => ({
      def: n,
      color: n.color ?? CAT_COLOR[n.cat],
      r: n.imp === 3 ? 7 : n.imp === 2 ? 5 : 3.5,
      sx: 0, sy: 0, // scatter start (px)
      tx: 0, ty: 0, // map target (px)
      hx: 0, hy: 0, // final tree target (px)
      px: 0, py: 0, // current (px)
      seed: i + 1,
    }))
    // mutable per-system runtime state: map chip, tree chip, current chip
    const systems = SYSTEMS.map(s => ({
      def: s,
      map: { x: 0, y: 0, w: 0, h: 0 } as Box,
      tree: { x: 0, y: 0, w: 0, h: 0 } as Box,
      cur: { x: 0, y: 0, w: 0, h: 0 } as Box,
    }))

    let W = 0
    let H = 0
    let dpr = 1
    let narrow = false
    let hlMap = { x: 0, y: 0 }
    let hlTop = { x: 0, y: 0 }
    let hl = { x: 0, y: 0 }
    let gearR = 16
    let labelW: number[] = []

    const mapX = (x: number) => (narrow ? W * 0.06 + (x / 100) * W * 0.88 : W * 0.46 + (x / 100) * W * 0.5)
    const mapY = (y: number) => (narrow ? H * 0.6 + (y / 100) * H * 0.37 : H * 0.07 + (y / 100) * H * 0.86)

    // Map chips fit the logo; icon-only marks stay as icons on the map.
    function mapChip(s: SysDef): Box {
      const img = logos[s.key]
      const h = narrow ? 20 : 32
      const lh = narrow ? 11 : 17
      const iw = img.naturalWidth ? Math.min((img.naturalWidth / img.naturalHeight) * lh, narrow ? 46 : 92) : 40
      return { x: mapX(s.x), y: mapY(s.y), w: iw + (narrow ? 12 : 20), h }
    }

    function layout() {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = canvas!.clientWidth
      H = canvas!.clientHeight
      canvas!.width = Math.round(W * dpr)
      canvas!.height = Math.round(H * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      narrow = W < 760
      gearR = narrow ? 12 : 16

      for (const n of nodes) {
        // The copy panel covers the left ~45% on desktop and the top half on
        // mobile, so the map lives in the space beside or below it.
        n.tx = mapX(n.def.x)
        n.ty = mapY(n.def.y)
        n.sx = narrow ? (0.08 + rng(n.seed * 12.9898) * 0.84) * W : (0.48 + rng(n.seed * 12.9898) * 0.46) * W
        n.sy = narrow ? (0.6 + rng(n.seed * 78.233 + 1) * 0.36) * H : (0.1 + rng(n.seed * 78.233 + 1) * 0.8) * H
        n.hx = n.tx
        n.hy = n.ty
      }
      hlMap = { x: mapX(HL_AT.x), y: mapY(HL_AT.y) }
      systems.forEach(s => (s.map = mapChip(s.def)))
      computeTree()
      labelW = labelEls.map(el => el.offsetWidth)
    }

    // Final tree, in the right column so the copy stays legible: Hardline at
    // the top, the workflows staggered in two rows, the logo chips in a 4 x 2
    // grid below. Phones skip the workflow row (too dense) and link Hardline
    // straight to the systems.
    function computeTree() {
      const cols = 4
      let cx: number
      let chipW: number
      let chipH: number
      let gap: number
      let rowY: number[]
      if (!narrow) {
        cx = W * 0.71
        const span = Math.min(W * 0.42, 620)
        const wfSpan = Math.min(W * 0.47, 680)
        hlTop = { x: cx, y: H * 0.17 }
        gap = 12
        chipW = Math.min(150, (span - gap * (cols - 1)) / cols)
        chipH = 52
        rowY = [H * 0.7, H * 0.7 + chipH + gap]
        const step = wfSpan / (TREE.length - 1)
        TREE.forEach(([id], i) => {
          const n = nodes[idx.get(id)!]
          n.hx = cx - wfSpan / 2 + i * step
          n.hy = H * (i % 2 ? 0.51 : 0.43)
        })
      } else {
        cx = W * 0.5
        hlTop = { x: cx, y: H * 0.64 }
        gap = 8
        chipW = (W - 32 - gap * (cols - 1)) / cols
        chipH = 40
        rowY = [H * 0.8, H * 0.8 + chipH + gap]
      }
      systems.forEach((s, i) => {
        const row = Math.floor(i / cols)
        const col = i % cols
        s.tree = { x: cx + (col - (cols - 1) / 2) * (chipW + gap), y: rowY[row], w: chipW, h: chipH }
      })
    }

    function scrollProgress() {
      const rect = root!.getBoundingClientRect()
      const total = root!.offsetHeight - window.innerHeight
      return clamp(total > 0 ? -rect.top / total : 0)
    }

    // DOM state we only touch on change
    let domStage = -1
    function updateDom(stage: number) {
      if (stage === domStage) return
      domStage = stage
      stepEls.forEach((el, i) => el.classList.toggle('is-active', i === stage))
      dotEls.forEach((el, i) => el.classList.toggle('is-active', i === stage))
    }

    // ---- geometry shared by the map edges and the step-3 paths ----
    const pos = (id: string) => (id === 'HL' ? hl : { x: nodes[idx.get(id)!].px, y: nodes[idx.get(id)!].py })

    // The curve for a map edge, identical to the one drawEdges paints, so a
    // decision path travels exactly along the line already on screen.
    function edgeCurve(e: number): Curve {
      const [aId, bId] = EDGES[e]
      const na = nodes[idx.get(aId)!]
      const nb = nodes[idx.get(bId)!]
      const dx = nb.px - na.px
      const dy = nb.py - na.py
      const len = Math.hypot(dx, dy) || 1
      const bow = Math.min(len * 0.18, 44) * (e % 2 ? 1 : -1)
      return {
        x0: na.px, y0: na.py,
        cx: (na.px + nb.px) / 2 - (dy / len) * bow,
        cy: (na.py + nb.py) / 2 + (dx / len) * bow,
        x1: nb.px, y1: nb.py,
      }
    }
    // A gently bowed link between two points (Hardline's links, the writes).
    function bowCurve(a: { x: number; y: number }, b: { x: number; y: number }, sign: number): Curve {
      const dx = b.x - a.x
      const dy = b.y - a.y
      const len = Math.hypot(dx, dy) || 1
      const bow = Math.min(len * 0.12, 26) * sign
      return { x0: a.x, y0: a.y, cx: (a.x + b.x) / 2 - (dy / len) * bow, cy: (a.y + b.y) / 2 + (dx / len) * bow, x1: b.x, y1: b.y }
    }
    const hlCurve = (id: string) => bowCurve(hl, pos(id), idx.get(id)! % 2 ? 1 : -1)
    // Curve from a to b (in that direction).
    function hopCurve(a: string, b: string): Curve {
      let c: Curve
      let forward: boolean
      if (a === 'HL' || b === 'HL') {
        c = hlCurve(a === 'HL' ? b : a)
        forward = a === 'HL'
      } else {
        const e = edgeIdx.get(`${a}|${b}`)!
        c = edgeCurve(e)
        forward = EDGES[e][0] === a
      }
      return forward ? c : { x0: c.x1, y0: c.y1, cx: c.cx, cy: c.cy, x1: c.x0, y1: c.y0 }
    }
    const qAt = (c: Curve, t: number) => {
      const u = 1 - t
      return { x: u * u * c.x0 + 2 * u * t * c.cx + t * t * c.x1, y: u * u * c.y0 + 2 * u * t * c.cy + t * t * c.y1 }
    }
    function strokeCurve(c: Curve, upTo: number, color: string, alpha: number, width: number) {
      if (alpha <= 0.01 || upTo <= 0.001) return
      ctx!.strokeStyle = hexA(color, alpha)
      ctx!.lineWidth = width
      ctx!.beginPath()
      ctx!.moveTo(c.x0, c.y0)
      if (upTo >= 1) {
        ctx!.quadraticCurveTo(c.cx, c.cy, c.x1, c.y1)
      } else {
        const steps = 24
        for (let s = 1; s <= steps; s++) {
          const q = qAt(c, (s / steps) * upTo)
          ctx!.lineTo(q.x, q.y)
        }
      }
      ctx!.stroke()
    }
    // Hop color: the role of where it is going. Into Hardline is orchestration
    // and feedback (brand green); otherwise the destination's category color.
    const hopColor = (b: string) => (b === 'HL' ? HL_GREEN : nodes[idx.get(b)!].color)

    // ---- drawing ----
    let animT = 0
    let flowT = 0 // seconds of decision paths played; resets when you scroll back above them
    let finT = 0 // seconds of the finale played; runs in step 3 once the paths are done
    let unlocked = reduced // the page may scroll past once the finale has finished

    // Where the step-3 loop is right now (frozen once the finale begins).
    function flowState() {
      const t = reduced ? ACTIVE : Math.min(flowT, ORG_START)
      const done = Math.floor(t / CYCLE) // completed workflows so far
      const f = reduced ? 0 : Math.min(done, FLOWS.length - 1)
      const local = reduced ? ACTIVE : t - f * CYCLE
      // 1 while the current path is active, easing down during the pause
      const fade = 1 - easeInOut(clamp((local - ACTIVE - HOLD) / GAP))
      const learned = new Set<number>()
      for (let j = 0; j < Math.min(done, FLOWS.length); j++) learned.add(j)
      return { f, local, fade, learned }
    }
    type FS = ReturnType<typeof flowState>

    function draw(dt: number) {
      const p = scrollProgress()
      let s1: number
      let phoneAlpha: number
      if (p < S1_END) {
        const t = p / S1_END
        phoneAlpha = 1 - easeInOut(clamp(t * 1.3))
        s1 = easeInOut(t) * 0.2
      } else if (p <= S_PATHS) {
        const t = (p - S1_END) / (S_PATHS - S1_END)
        phoneAlpha = 0
        s1 = 0.2 + easeInOut(t) * 0.8
      } else {
        phoneAlpha = 0
        s1 = 1
      }
      const stage = p < S1_END ? 0 : p <= S2_END ? 1 : 2
      // k: how far the paths' look has come in (0 = the plain map). It starts
      // once the map has formed, late in step 2.
      const inPaths = p >= S_PATHS
      const k = inPaths ? easeInOut(clamp((p - S_PATHS) / S3_IN)) : 0
      if (inPaths) {
        if (!reduced) flowT += dt
      } else {
        flowT = 0
      }
      // The finale waits for step 3 and for the paths to finish.
      if (stage === 2 && flowT >= ORG_START) {
        if (!reduced) finT += dt
      } else if (stage < 2) {
        finT = 0
      }
      if (!unlocked && finT >= FIN_DONE) unlocked = true
      // o: the finale (Hardline floats up, everything organizes into the tree).
      const o = reduced ? 0 : easeInOut(clamp(finT / ORG_DUR))
      const treeT = reduced ? 0 : easeOut5(clamp((finT - ORG_DUR * 0.6) / TREE_LINKS))
      updateDom(stage)
      if (progressEl) {
        const played = Math.min(flowT, ORG_START) + finT
        const show = stage === 2 && !reduced && finT < FIN_DONE + 0.6
        progressEl.style.opacity = show ? (finT < FIN_DONE ? '1' : '0') : '0'
        progressEl.style.transform = `scaleX(${clamp(played / DONE_T).toFixed(4)})`
      }

      ctx!.clearRect(0, 0, W, H)

      const fs = flowState()
      const flow = FLOWS[fs.f]
      // Per-node emphasis in step 3: lit (on the active path), learned (on a
      // completed path), or background (recedes).
      const lit = new Map<string, number>()
      if (k > 0) {
        flow.forEach((id, j) => {
          if (id === 'HL') return
          if (fs.local >= j * SEG) lit.set(id, Math.max(lit.get(id) ?? 0, fs.fade * (1 - o)))
        })
      }
      const learnedIds = new Set<string>()
      fs.learned.forEach(j => FLOWS[j].forEach(id => id !== 'HL' && learnedIds.add(id)))

      const alphas: number[] = []
      nodes.forEach((n, i) => {
        const form = easeOut5(clamp((s1 - (i / nodes.length) * 0.12) / 0.88))
        const keep = n.def.cat === 'workflow' && !narrow // rides into the tree
        n.px = lerp(lerp(n.sx, n.tx, form), n.hx, keep ? o : 0)
        n.py = lerp(lerp(n.sy, n.ty, form), n.hy, keep ? o : 0)
        let a = clamp(form * 1.4)
        if (k > 0) {
          const bg = lerp(1, 0.38, k)
          const learnedA = learnedIds.has(n.def.id) ? lerp(1, 0.7, k) : bg
          a *= Math.max(learnedA, lerp(learnedA, 1, lit.get(n.def.id) ?? 0))
          a = keep ? lerp(a, 1, o) : a * (1 - o)
        }
        alphas[i] = a
      })
      hl = { x: lerp(hlMap.x, hlTop.x, o), y: lerp(hlMap.y, hlTop.y, o) }
      systems.forEach(s => {
        const m = s.map
        const t = s.tree
        s.cur = { x: lerp(m.x, t.x, o), y: lerp(m.y, t.y, o), w: lerp(m.w, t.w, o), h: lerp(m.h, t.h, o) }
      })

      drawEdges(alphas, 1 - o)
      if (k > 0.001) {
        drawHlLinks(k * (1 - o))
        const sysLit = drawWrites(k * (1 - o), fs)
        drawFlows(k * (1 - o), fs)
        if (treeT > 0) drawTreeLinks(treeT)
        drawSystems(k, o, sysLit)
      }
      drawNodes(alphas, lit, k, fs)
      if (k > 0.001) drawHardline(k, fs, o)
      updateLabels(alphas, s1, k, lit, fs, o)
      if (phoneEl) phoneEl.style.opacity = phoneAlpha.toFixed(3)
    }

    // Knowledge-map edges — solid quadratic arcs, bowed alternately so they
    // don't stack. In step 3 they recede with their endpoints.
    function drawEdges(alphas: number[], fadeAll: number) {
      if (fadeAll <= 0.01) return
      ctx!.save()
      ctx!.lineCap = 'round'
      for (let e = 0; e < EDGES.length; e++) {
        const [aId, bId] = EDGES[e]
        const ia = idx.get(aId)!
        const ib = idx.get(bId)!
        const na = nodes[ia]
        const nb = nodes[ib]
        const ea = Math.min(alphas[ia], alphas[ib]) * fadeAll
        if (ea <= 0.02) continue
        const owner = CAT_RANK[na.def.cat] >= CAT_RANK[nb.def.cat] ? na : nb
        const c = edgeCurve(e)
        ctx!.strokeStyle = hexA(owner.color, 0.3 * ea)
        ctx!.lineWidth = na.def.imp === 3 || nb.def.imp === 3 ? 1.2 : 0.8
        ctx!.beginPath()
        ctx!.moveTo(c.x0, c.y0)
        ctx!.quadraticCurveTo(c.cx, c.cy, c.x1, c.y1)
        ctx!.stroke()
      }
      ctx!.restore()
    }

    // Hardline's own thin links into the map, as quiet as the background edges.
    function drawHlLinks(a: number) {
      if (a <= 0.01) return
      ctx!.save()
      ctx!.lineCap = 'round'
      hlLinks.forEach(id => strokeCurve(hlCurve(id), 1, '#1f3f33', 0.16 * a, 0.9))
      ctx!.restore()
    }

    const chipTop = (key: string) => {
      const c = systems[sysIdx.get(key)!].cur
      return { x: c.x, y: c.y }
    }

    // When a workflow on the active path lights, it writes into its systems:
    // a short clay line grows out to each logo chip, which lights up. Writes
    // from completed paths stay faintly visible. Returns how lit each chip is.
    function drawWrites(a: number, fs: FS) {
      const sysLit = new Map<string, number>()
      if (a <= 0.01 || narrow) return sysLit
      ctx!.save()
      ctx!.lineCap = 'round'
      fs.learned.forEach(j => {
        if (j === fs.f) return
        FLOWS[j].forEach(id => {
          ;(WRITES[id] ?? []).forEach((key, w) => strokeCurve(bowCurve(pos(id), chipTop(key), w % 2 ? 1 : -1), 1, CLAY, 0.16 * a, 0.9))
        })
      })
      FLOWS[fs.f].forEach((id, j) => {
        const keys = WRITES[id]
        if (!keys) return
        const since = fs.local - j * SEG
        if (since <= 0) return
        const prog = easeOut5(clamp(since / WRITE_T))
        keys.forEach((key, w) => {
          strokeCurve(bowCurve(pos(id), chipTop(key), w % 2 ? 1 : -1), prog, CLAY, lerp(0.16, 0.55, fs.fade) * a, 1.1)
          if (prog > 0.95) sysLit.set(key, Math.max(sysLit.get(key) ?? 0, fs.fade))
        })
      })
      ctx!.restore()
      return sysLit
    }

    // The decision paths. Completed ones stay faintly lit; the active one
    // grows hop by hop with a short traveling highlight at its head.
    function drawFlows(a: number, fs: FS) {
      if (a <= 0.01) return
      ctx!.save()
      ctx!.lineCap = 'round'
      fs.learned.forEach(j => {
        if (j === fs.f) return
        const f = FLOWS[j]
        for (let h = 0; h < HOPS; h++) strokeCurve(hopCurve(f[h], f[h + 1]), 1, hopColor(f[h + 1]), 0.26 * a, 1.1)
      })

      const f = FLOWS[fs.f]
      const lineA = lerp(0.26, 0.8, fs.fade) * a
      for (let h = 0; h < HOPS; h++) {
        const raw = clamp((fs.local - h * SEG) / SEG)
        if (raw <= 0) break
        const prog = easeInOut(raw)
        const c = hopCurve(f[h], f[h + 1])
        const color = hopColor(f[h + 1])
        strokeCurve(c, prog, color, lineA, lerp(1.1, 1.8, fs.fade))
        // Traveling highlight: a short brighter stroke riding the head.
        if (raw < 1 && !reduced) {
          const tail = Math.max(0, prog - 0.16)
          ctx!.strokeStyle = hexA(color, a)
          ctx!.lineWidth = 2.6
          ctx!.beginPath()
          const steps = 8
          for (let s = 0; s <= steps; s++) {
            const q = qAt(c, lerp(tail, prog, s / steps))
            s ? ctx!.lineTo(q.x, q.y) : ctx!.moveTo(q.x, q.y)
          }
          ctx!.stroke()
          const head = qAt(c, prog)
          ctx!.fillStyle = hexA(color, a)
          ctx!.beginPath()
          ctx!.arc(head.x, head.y, 2.6, 0, Math.PI * 2)
          ctx!.fill()
        }
      }
      ctx!.restore()
    }

    // A vertical org-chart connector for the final tree.
    function treeLink(x0: number, y0: number, x1: number, y1: number, color: string, alpha: number, width: number, t: number) {
      if (alpha <= 0.01 || t <= 0.01) return
      const my = (y0 + y1) / 2
      ctx!.strokeStyle = hexA(color, alpha)
      ctx!.lineWidth = width
      ctx!.beginPath()
      ctx!.moveTo(x0, y0)
      const steps = 20
      for (let s = 1; s <= steps; s++) {
        const u = (s / steps) * t
        ctx!.lineTo(bez(x0, x0, x1, x1, u), bez(y0, my, my, y1, u))
      }
      ctx!.stroke()
    }

    // Finale: Hardline down to every workflow, each workflow down into its
    // systems, then signals running both ways (clay down, mint back up).
    function drawTreeLinks(t: number) {
      ctx!.save()
      ctx!.lineCap = 'round'
      const top = (key: string) => {
        const c = systems[sysIdx.get(key)!].cur
        return { x: c.x, y: c.y - c.h / 2 }
      }
      const pairs: { a: { x: number; y: number }; w: { x: number; y: number }; d: { x: number; y: number } }[] = []
      if (!narrow) {
        TREE.forEach(([id, keys]) => {
          const n = nodes[idx.get(id)!]
          treeLink(hl.x, hl.y, n.px, n.py, '#1f3f33', 0.4 * t, 1.2, t)
          keys.forEach(key => {
            const d = top(key)
            treeLink(n.px, n.py, d.x, d.y, CLAY, 0.3 * t, 1, t)
            pairs.push({ a: hl, w: { x: n.px, y: n.py }, d })
          })
        })
      } else {
        systems.forEach(s => {
          const d = top(s.def.key)
          treeLink(hl.x, hl.y, d.x, d.y, '#1f3f33', 0.35 * t, 1.1, t)
          pairs.push({ a: hl, w: d, d })
        })
      }
      if (!reduced && t > 0.6) {
        const pa = clamp((t - 0.6) / 0.4)
        const along = (pr: (typeof pairs)[number], u: number) => {
          if (pr.w === pr.d) {
            const my = (pr.a.y + pr.d.y) / 2
            return { x: bez(pr.a.x, pr.a.x, pr.d.x, pr.d.x, u), y: bez(pr.a.y, my, my, pr.d.y, u) }
          }
          if (u < 0.5) {
            const v = u * 2
            const my = (pr.a.y + pr.w.y) / 2
            return { x: bez(pr.a.x, pr.a.x, pr.w.x, pr.w.x, v), y: bez(pr.a.y, my, my, pr.w.y, v) }
          }
          const v = (u - 0.5) * 2
          const my = (pr.w.y + pr.d.y) / 2
          return { x: bez(pr.w.x, pr.w.x, pr.d.x, pr.d.x, v), y: bez(pr.w.y, my, my, pr.d.y, v) }
        }
        pairs.forEach((pr, i) => {
          const down = along(pr, (animT * 0.22 + i * 0.137) % 1)
          const up = along(pr, 1 - ((animT * 0.22 + i * 0.137 + 0.5) % 1))
          ctx!.fillStyle = hexA(CLAY, 0.9 * pa)
          ctx!.beginPath()
          ctx!.arc(down.x, down.y, 2.1, 0, Math.PI * 2)
          ctx!.fill()
          ctx!.fillStyle = hexA(HL_GREEN, 0.9 * pa)
          ctx!.beginPath()
          ctx!.arc(up.x, up.y, 2.1, 0, Math.PI * 2)
          ctx!.fill()
        })
      }
      ctx!.restore()
    }

    // Logo chips: quiet on the map edge (hidden on phones until the finale),
    // lit when a workflow writes into them, full strength in the tree.
    function drawSystems(k: number, o: number, sysLit: Map<string, number>) {
      ctx!.save()
      systems.forEach((s, i) => {
        const l = sysLit.get(s.def.key) ?? 0
        const mapA = narrow ? 0 : lerp(0.55, 1, l)
        const a = k * lerp(mapA, 1, clamp(o * 1.4 - i * 0.04))
        if (a <= 0.02) return
        const c = s.cur
        const x = c.x - c.w / 2
        const y = c.y - c.h / 2
        ctx!.fillStyle = hexA('#ffffff', a)
        roundRect(x, y, c.w, c.h, 4)
        ctx!.fill()
        ctx!.strokeStyle = l > 0 ? hexA(CLAY, (0.25 + 0.5 * l) * a) : hexA('#1f3f33', 0.16 * a)
        ctx!.lineWidth = l > 0 ? 1.4 : 1
        ctx!.stroke()
        const img = logos[s.def.key]
        if (!img.complete || !img.naturalWidth) return
        ctx!.font = `600 15px ${FONT}`
        const rawNameW = s.def.name ? ctx!.measureText(s.def.name).width + 8 : 0
        // Names beside icon-only marks only in the tree, and only with room.
        const showName = !!s.def.name && !narrow && o > 0.9 && c.w - 22 - rawNameW >= 30
        const nameW = showName ? rawNameW : 0
        const maxW = c.w - (c.w < 60 ? 10 : 20) - nameW
        const maxH = Math.max(10, c.h * (o > 0.5 ? 0.5 : 0.56))
        const sc = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight)
        const iw = img.naturalWidth * sc
        const ih = img.naturalHeight * sc
        const ix = c.x - (iw + nameW) / 2
        ctx!.globalAlpha = a
        ctx!.drawImage(img, ix, c.y - ih / 2, iw, ih)
        ctx!.globalAlpha = 1
        if (showName) {
          ctx!.textAlign = 'left'
          ctx!.textBaseline = 'middle'
          ctx!.fillStyle = hexA('#0b1f17', a)
          ctx!.fillText(s.def.name!, ix + iw + 8, c.y + 1)
        }
      })
      ctx!.restore()
    }

    function roundRect(x: number, y: number, w: number, h: number, r: number) {
      ctx!.beginPath()
      ctx!.moveTo(x + r, y)
      ctx!.arcTo(x + w, y, x + w, y + h, r)
      ctx!.arcTo(x + w, y + h, x, y + h, r)
      ctx!.arcTo(x, y + h, x, y, r)
      ctx!.arcTo(x, y, x + w, y, r)
      ctx!.closePath()
    }

    function drawNodes(alphas: number[], lit: Map<string, number>, k: number, fs: FS) {
      ctx!.save()
      nodes.forEach((n, i) => {
        const a = alphas[i]
        if (a <= 0.02) return
        const pulse = reduced ? 1 : 1 + 0.08 * Math.sin(animT * 2 + i)
        const r = n.r * pulse
        paintDot(n.px, n.py, r, n.color, a, n.def.imp === 3 || n.def.cat === 'workflow')
        // Gentle illumination when the active path reaches this node.
        const l = lit.get(n.def.id) ?? 0
        if (l > 0 && k > 0) {
          const j = FLOWS[fs.f].indexOf(n.def.id)
          const since = fs.local - j * SEG
          const swell = reduced ? 0 : Math.exp(-since / 0.4)
          ctx!.strokeStyle = hexA(n.color, (0.5 + 0.35 * swell) * l * k)
          ctx!.lineWidth = 1.4
          ctx!.beginPath()
          ctx!.arc(n.px, n.py, n.r + 6 + 4 * swell, 0, Math.PI * 2)
          ctx!.stroke()
        }
      })
      ctx!.restore()
    }

    // Hardline as the orchestrator: the gear, a slow breathing ring, and a
    // brief pulse whenever a signal arrives (bigger for the return signal,
    // the learning loop).
    function drawHardline(k: number, fs: FS, o: number) {
      const { x, y } = hl
      ctx!.save()
      let bump = 0
      const ring = (at: number, size: number, strength: number) => {
        const since = fs.local - at
        if (reduced || o > 0 || since < 0 || since > 1.0) return
        const t = since / 1.0
        bump = Math.max(bump, (1 - t) * strength)
        ctx!.strokeStyle = hexA(HL_GREEN, 0.55 * (1 - t) * strength * k)
        ctx!.lineWidth = 1.5
        ctx!.beginPath()
        ctx!.arc(x, y, gearR + 7 + easeOut5(t) * size, 0, Math.PI * 2)
        ctx!.stroke()
      }
      ring(2 * SEG, 14, 0.6) // field event reaches Hardline
      ring(HOPS * SEG, 26, 1) // outcome returns: Hardline learns

      // Slow breathing ring, always on in step 3.
      const breathe = reduced ? 0 : Math.sin((animT / 3.4) * Math.PI * 2)
      ctx!.strokeStyle = hexA(HL_GREEN, (0.35 + 0.12 * breathe) * k)
      ctx!.lineWidth = 1.2
      ctx!.beginPath()
      ctx!.arc(x, y, gearR + 7 + 2 * breathe, 0, Math.PI * 2)
      ctx!.stroke()

      // Paper knockout so lines stop short of the gear, then the gear.
      ctx!.fillStyle = hexA('#f5f4f1', k)
      ctx!.beginPath()
      ctx!.arc(x, y, gearR + 4, 0, Math.PI * 2)
      ctx!.fill()
      const s = gearR * (1 + 0.1 * bump + 0.15 * o)
      if (gear.complete && gear.naturalWidth) {
        ctx!.globalAlpha = k
        ctx!.drawImage(gear, x - s, y - s, s * 2, s * 2)
        ctx!.globalAlpha = 1
      }
      ctx!.textAlign = 'center'
      ctx!.textBaseline = 'alphabetic'
      ctx!.font = `600 17px ${FONT}`
      ctx!.fillStyle = hexA('#0b1f17', k)
      ctx!.fillText('Hardline', x, y - s - 14)
      ctx!.restore()
    }

    function paintDot(x: number, y: number, r: number, color: string, a: number, ring: boolean) {
      if (a <= 0.02) return
      // Flat dot on a paper knockout, so edges stop short of it instead of
      // running through a glow.
      ctx!.fillStyle = hexA('#f5f4f1', Math.min(1, a * 1.6))
      ctx!.beginPath()
      ctx!.arc(x, y, r + (ring ? 5 : 2.5), 0, Math.PI * 2)
      ctx!.fill()
      ctx!.fillStyle = hexA(color, a)
      ctx!.beginPath()
      ctx!.arc(x, y, r, 0, Math.PI * 2)
      ctx!.fill()
      if (ring) {
        ctx!.strokeStyle = hexA(color, 0.55 * a)
        ctx!.lineWidth = 1
        ctx!.beginPath()
        ctx!.arc(x, y, r + 3, 0, Math.PI * 2)
        ctx!.stroke()
      }
    }

    // Node labels are real (selectable) DOM, centered above each dot so edges
    // pass under the text. In step 3 the active path's labels come forward and
    // the rest recede with their dots; in the finale only the workflows stay.
    function updateLabels(alphas: number[], s1: number, k: number, lit: Map<string, number>, fs: FS, o: number) {
      const reveal = clamp((s1 - 0.5) * 2)
      const onPath = new Set(FLOWS[fs.f])
      let latest = -1
      FLOWS[fs.f].forEach((id, j) => {
        if (id !== 'HL' && (lit.get(id) ?? 0) > 0) latest = j
      })
      nodes.forEach((n, i) => {
        const el = labelEls[i]
        if (!el) return
        // Only the nodes that carry the story are named; minor ones stay as
        // dots so the labels never pile up.
        let named = narrow ? n.def.imp === 3 : n.def.imp >= 2
        // Mobile step 3: only the current stop on the active path is named, so
        // the labels never crowd the small map.
        if (narrow && k > 0.5) {
          const j = FLOWS[fs.f].indexOf(n.def.id)
          named = onPath.has(n.def.id) && (lit.get(n.def.id) ?? 0) > 0 && j === latest
        }
        if (narrow && k > 0 && k <= 0.5) named = named && 1 - k * 2 > 0
        const isWf = n.def.cat === 'workflow' && !narrow
        if (isWf && o > 0.5) named = true
        const l = (lit.get(n.def.id) ?? 0) * k
        el.style.opacity = named ? (reveal * Math.max(alphas[i], l)).toFixed(3) : '0'
        el.classList.toggle('is-lit', l > 0.5 || (isWf && o > 0.9))
        // Keep labels on screen near the edges (mostly matters on phones).
        const half = (labelW[i] ?? 0) / 2
        const lx = clamp(n.px, half + 8, W - half - 8)
        el.style.transform = `translate(${lx.toFixed(1)}px, ${(n.py - n.r - 24).toFixed(1)}px) translateX(-50%)`
      })
    }

    // ---- scroll hold: no scrolling past this section until step 3 is done ----
    const lockY = () => root!.getBoundingClientRect().top + window.scrollY + root!.offsetHeight - window.innerHeight
    let prevY = window.scrollY
    const holding = () => !unlocked && window.scrollY >= lockY() - 2
    const onScroll = () => {
      const ly = lockY()
      // Only hold someone arriving from above (not a reload further down).
      if (!unlocked && prevY <= ly + 2 && window.scrollY > ly) {
        window.scrollTo({ top: ly, behavior: 'instant' as ScrollBehavior })
      }
      prevY = window.scrollY
    }
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 0 && holding()) e.preventDefault()
    }
    let touchY = 0
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0
    }
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? 0
      if (touchY - y > 0 && holding()) e.preventDefault()
    }
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', 'End', ' '].includes(e.key) && holding()) e.preventDefault()
    }
    if (!reduced) {
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('wheel', onWheel, { passive: false })
      window.addEventListener('touchstart', onTouchStart, { passive: true })
      window.addEventListener('touchmove', onTouchMove, { passive: false })
      window.addEventListener('keydown', onKey)
    }

    // ---- loop / observation ----
    let raf = 0
    let running = false
    let last = 0
    const tick = (now: number) => {
      if (!running) {
        raf = 0
        return
      }
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      if (!reduced) animT += dt
      draw(dt)
      raf = requestAnimationFrame(tick)
    }
    const start = () => {
      if (!running) {
        running = true
        last = 0
        raf = requestAnimationFrame(tick)
      }
    }
    const stop = () => {
      running = false
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }

    layout()
    draw(0)

    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) e.isIntersecting ? start() : stop()
      },
      { threshold: 0 },
    )
    io.observe(root)

    const onResize = () => {
      layout()
      draw(0)
    }
    window.addEventListener('resize', onResize)
    // Logo sizes are only known once the images load.
    Object.values(logos).forEach(img => img.addEventListener('load', onResize, { once: true }))

    return () => {
      stop()
      io.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <section ref={rootRef} className="hl-howitworks" aria-label="How Hardline works">
      {/* dangerouslySetInnerHTML (not children) so the server/client serialize
          the CSS identically — inline url("…") quotes otherwise trip a
          text-content hydration mismatch that re-renders the page client-side. */}
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="hiw-sticky">
        <canvas ref={canvasRef} className="hiw-canvas" />

        {/* Stage-1 phone (live Hardline call); fades out as the map forms. */}
        <video className="hiw-phone" src="/investors/hardline-call.mp4" autoPlay loop muted playsInline preload="auto" aria-hidden="true" />

        {/* Real, selectable node labels positioned over the canvas */}
        <div className="hiw-labels">
          {NODES.map(n => (
            <span key={n.id} className="hiw-nodelabel">
              {n.label}
            </span>
          ))}
        </div>

        <div className="hiw-panel">
          {STEPS.map((s, i) => (
            <div key={s.tag} className={`hiw-step${i === 0 ? ' is-active' : ''}`}>
              <p className="hiw-tag">{s.tag}</p>
              {/* Long headlines step down a size so the copy keeps clear of the map. */}
              <h2 className={`hiw-title${s.title.length > 60 ? ' is-long' : ''}`}>{s.title}</h2>
              {s.body.map((para, j) => (
                <p key={j} className="hiw-body">
                  {para}
                </p>
              ))}
              {s.close && (
                <p className="hiw-body hiw-close">
                  <span className="hl-mark">{s.close}</span>
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="hiw-dots" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s.tag} className={`hiw-dot${i === 0 ? ' is-active' : ''}`} />
          ))}
        </div>

        {/* Step-3 progress: the page continues once this fills. */}
        <div className="hiw-progress" aria-hidden="true" />
      </div>
    </section>
  )
}

function hexA(hex: string, a: number) {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${a})`
}

const CSS = `
.hl-howitworks { position: relative; height: 460vh; background: #f5f4f1; color: #1f3f33; font-family: var(--hl-font), sans-serif; border-top: 1px solid rgba(31,63,51,0.16); border-bottom: 1px solid rgba(31,63,51,0.16); }
.hl-howitworks .hiw-sticky { position: sticky; top: 0; height: 100vh; overflow: hidden; }
.hl-howitworks .hiw-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.hl-howitworks .hiw-phone { position: absolute; left: 70%; top: 50%; transform: translate(-50%, -50%); height: min(78vh, 760px); aspect-ratio: 1080 / 1920; object-fit: contain; z-index: 2; pointer-events: none; opacity: 1; }
@media (max-width: 760px) { .hl-howitworks .hiw-phone { left: 50%; height: min(62vh, 560px); } }
.hl-howitworks .hiw-labels { position: absolute; inset: 0; z-index: 2; pointer-events: none; }
.hl-howitworks .hiw-nodelabel { position: absolute; top: 0; left: 0; white-space: nowrap; font-size: 15px; font-weight: 500; line-height: 16px; color: #1f3f33; opacity: 0; pointer-events: auto; will-change: transform, opacity; transition: color .4s ease, font-weight .4s ease; }
.hl-howitworks .hiw-nodelabel.is-lit { color: #0b1f17; font-weight: 600; }
.hl-howitworks .hiw-panel { position: absolute; left: 0; top: 0; bottom: 0; width: 46%; max-width: 620px; padding: 0 clamp(28px, 5vw, 72px) 0 clamp(56px, 9vw, 140px); display: flex; flex-direction: column; justify-content: center; z-index: 3; pointer-events: none; background: linear-gradient(90deg, #f5f4f1 0%, #f5f4f1 62%, rgba(245,244,241,0.9) 80%, rgba(245,244,241,0) 100%); }
.hl-howitworks .hiw-step { position: absolute; left: clamp(56px, 9vw, 140px); right: clamp(28px, 5vw, 72px); opacity: 0; transform: translateY(18px); transition: opacity .6s ease, transform .6s ease; pointer-events: none; }
.hl-howitworks .hiw-step.is-active { opacity: 1; transform: none; pointer-events: auto; }
.hl-howitworks .hiw-tag { font-size: 15px; letter-spacing: .12em; text-transform: uppercase; color: #7e908c; font-weight: 500; font-variant-numeric: tabular-nums; margin: 0 0 18px; }
.hl-howitworks .hiw-title { font-family: var(--hl-font), sans-serif; font-weight: 400; letter-spacing: -0.025em; font-size: clamp(28px, 3.3vw, 46px); line-height: 1.08; margin: 0 0 18px; color: #0b1f17; text-wrap: pretty; }
.hl-howitworks .hiw-title.is-long { font-size: clamp(26px, 2.6vw, 38px); }
.hl-howitworks .hiw-body { font-size: clamp(16px, 1.2vw, 19px); line-height: 1.6; color: #1f3f33; max-width: 40ch; margin: 0; }
.hl-howitworks .hiw-body + .hiw-body { margin-top: 14px; }
.hl-howitworks .hiw-close { font-weight: 600; color: #0b1f17; }
.hl-howitworks .hiw-body + .hiw-close { margin-top: 20px; }
.hl-howitworks .hiw-dots { position: absolute; left: 22px; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; gap: 14px; z-index: 4; }
.hl-howitworks .hiw-dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(31,63,51,0.18); transition: all .4s ease; }
.hl-howitworks .hiw-dot.is-active { background: #59af8c; transform: scale(1.5); }
.hl-howitworks .hiw-progress { position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: #59af8c; transform-origin: 0 50%; transform: scaleX(0); opacity: 0; transition: opacity .5s ease; z-index: 4; pointer-events: none; }
.hl-howitworks .hiw-ghostnum { position: absolute; right: 5%; bottom: 2%; font-family: var(--hl-font), sans-serif; font-weight: 400; font-variant-numeric: tabular-nums; letter-spacing: -0.03em; font-size: 150px; line-height: 1; color: #1f3f33; opacity: 0.06; z-index: 1; pointer-events: none; user-select: none; }
@media (max-width: 760px) {
  .hl-howitworks .hiw-panel { width: 100%; max-width: none; justify-content: flex-start; padding-top: 10vh; background: linear-gradient(180deg, #f5f4f1 0%, #f5f4f1 46%, rgba(245,244,241,0) 60%); }
  .hl-howitworks .hiw-ghostnum { font-size: 96px; }
  .hl-howitworks .hiw-title.is-long { font-size: 24px; margin-bottom: 14px; }
  .hl-howitworks .hiw-step .hiw-title.is-long ~ .hiw-body { font-size: 15px; line-height: 1.5; }
  .hl-howitworks .hiw-title.is-long ~ .hiw-body + .hiw-body { margin-top: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .hl-howitworks .hiw-step, .hl-howitworks .hiw-dot { transition: none; }
}
`
