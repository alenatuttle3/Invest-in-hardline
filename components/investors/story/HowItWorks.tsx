'use client'

import { useEffect, useRef } from 'react'

/* =============================================================================
   Scroll-driven "How it works" scene.
   Self-contained: all CSS scoped under .hl-howitworks, all animation runs on a
   single canvas driven by this section's scroll position. An IntersectionObserver
   only runs the rAF loop while the section is on screen. prefers-reduced-motion
   freezes the ambient motion (pulse / particles) but keeps the
   scroll-mapped stages so the story still reads.

   Three scroll stages, each with copy pinned in the left panel:
     1 Capture      — a live call; nodes scatter in.
     2 Intelligence — nodes settle into a cross-linked knowledge map.
     3 Tech stack   — the map's workflow dots slide out into a tree: Hardline at
                      the apex, the workflows in the middle, and the systems of
                      record (real logos) along the bottom. Signals run both
                      ways: down from Hardline into every tool, and back up.
   ============================================================================= */

type Cat = 'project' | 'phase' | 'person' | 'issue' | 'decision' | 'workflow'

type NodeDef = {
  id: string
  cat: Cat
  imp: 1 | 2 | 3
  x: number // % of map width
  y: number // % of map height
  label: string
  dests?: string[] // stage-3 systems this workflow writes into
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

// The workflow ("highlighted") nodes are the artifacts Hardline authors; each
// carries the system of record it flows into. They live in the map in stage 2,
// then migrate into the stage-3 hierarchy.
const NODES: NodeDef[] = [
  { id: 'proj_a', cat: 'project', imp: 3, x: 30, y: 18, label: 'Tower A, 22F' },
  { id: 'proj_b', cat: 'project', imp: 3, x: 70, y: 22, label: 'Parking Structure' },
  { id: 'proj_c', cat: 'project', imp: 2, x: 50, y: 82, label: 'Lobby Renovation' },
  { id: 'foundation', cat: 'phase', imp: 2, x: 14, y: 30, label: 'Foundation' },
  { id: 'steel', cat: 'phase', imp: 2, x: 42, y: 10, label: 'Structural Steel' },
  { id: 'mep', cat: 'phase', imp: 2, x: 78, y: 12, label: 'MEP Rough-In' },
  { id: 'envelope', cat: 'phase', imp: 1, x: 90, y: 38, label: 'Building Envelope' },
  { id: 'finishes', cat: 'phase', imp: 1, x: 82, y: 62, label: 'Finishes' },
  { id: 'closeout', cat: 'phase', imp: 1, x: 38, y: 90, label: 'Closeout' },
  { id: 'foreman', cat: 'person', imp: 2, x: 12, y: 52, label: 'Mike, foreman' },
  { id: 'elec', cat: 'person', imp: 2, x: 88, y: 50, label: 'Allied Electric' },
  { id: 'plumb', cat: 'person', imp: 2, x: 86, y: 74, label: 'Visco Plumbing' },
  { id: 'owner', cat: 'person', imp: 2, x: 16, y: 70, label: 'Owner Rep' },
  { id: 'inspector', cat: 'person', imp: 1, x: 32, y: 72, label: 'City Inspector' },
  { id: 'iss_steel', cat: 'issue', imp: 2, x: 44, y: 28, label: 'Steel delivery delay' },
  { id: 'iss_mep', cat: 'issue', imp: 2, x: 76, y: 44, label: 'MEP coord. gap' },
  { id: 'iss_permit', cat: 'issue', imp: 2, x: 30, y: 61, label: 'Permit hold, Lvl 8' },
  { id: 'iss_crack', cat: 'issue', imp: 1, x: 20, y: 82, label: 'Slab crack, Grid C4' },
  { id: 'dec_pour', cat: 'decision', imp: 2, x: 36, y: 42, label: 'Pour date: Tue 7am' },
  { id: 'dec_sub', cat: 'decision', imp: 1, x: 60, y: 70, label: 'Sub swap approved' },
  { id: 'dec_rfi', cat: 'decision', imp: 2, x: 60, y: 18, label: 'RFI #47 resolved' },
  { id: 'wf_log', cat: 'workflow', dests: ['procore', 'fieldwire', 'buildertrend'], imp: 2, x: 28, y: 37, label: 'Daily Report' },
  { id: 'wf_rfi', cat: 'workflow', dests: ['procore', 'autodesk'], imp: 3, x: 52, y: 42, label: 'RFI' },
  { id: 'wf_draw', cat: 'workflow', dests: ['msproject', 'oracle', 'procore'], imp: 2, x: 64, y: 34, label: 'Schedule Update' },
  { id: 'wf_insp', cat: 'workflow', dests: ['fieldwire', 'procore'], imp: 2, x: 66, y: 91, label: 'Safety Inspection' },
  { id: 'wf_task', cat: 'workflow', dests: ['sage', 'procore', 'buildertrend'], imp: 2, x: 46, y: 58, label: 'Change Order' },
  { id: 'wf_punch', cat: 'workflow', dests: ['fieldwire', 'buildertrend', 'autodesk'], imp: 2, x: 42, y: 74, label: 'Follow-up' },
  { id: 'wf_model', cat: 'workflow', dests: ['powerbi', 'oracle', 'sage'], imp: 2, x: 70, y: 57, label: 'Risk & Legal' },
]

const EDGES: [string, string][] = [
  ['proj_a', 'foundation'], ['proj_a', 'steel'], ['proj_a', 'mep'], ['proj_a', 'envelope'],
  ['proj_b', 'mep'], ['proj_b', 'finishes'], ['proj_b', 'envelope'],
  ['proj_c', 'finishes'], ['proj_c', 'closeout'],
  ['proj_a', 'foreman'], ['proj_a', 'elec'], ['proj_a', 'owner'],
  ['proj_b', 'plumb'], ['proj_b', 'elec'],
  ['proj_c', 'inspector'], ['proj_c', 'owner'],
  ['steel', 'iss_steel'], ['mep', 'iss_mep'], ['foundation', 'iss_crack'], ['proj_a', 'iss_permit'],
  ['elec', 'iss_mep'], ['foreman', 'iss_steel'], ['inspector', 'iss_permit'],
  ['foreman', 'dec_pour'], ['owner', 'dec_sub'], ['inspector', 'dec_rfi'],
  ['iss_steel', 'dec_pour'], ['iss_mep', 'dec_sub'], ['iss_permit', 'dec_rfi'],
  ['dec_pour', 'wf_log'], ['dec_pour', 'wf_task'], ['dec_rfi', 'wf_rfi'], ['dec_rfi', 'wf_draw'],
  ['dec_sub', 'wf_task'], ['iss_crack', 'wf_punch'], ['iss_mep', 'wf_log'], ['iss_mep', 'wf_model'],
  ['steel', 'wf_rfi'], ['mep', 'wf_task'], ['mep', 'wf_model'], ['closeout', 'wf_punch'],
  ['closeout', 'wf_insp'], ['inspector', 'wf_insp'],
  ['proj_a', 'proj_b'], ['elec', 'foundation'],
]

// Stage-3 destinations: the systems of record from the deck, drawn as logo
// chips. Icon-only marks carry their name beside them (desktop only).
type SystemDef = { key: string; src: string; name?: string }
const SYSTEMS: SystemDef[] = [
  { key: 'procore', src: '/investors/logos/procore.png' },
  { key: 'fieldwire', src: '/investors/logos/fieldwire.png' },
  { key: 'autodesk', src: '/investors/logos/autodesk.png', name: 'Autodesk' },
  { key: 'buildertrend', src: '/investors/logos/buildertrend.png' },
  { key: 'sage', src: '/investors/logos/sage.png' },
  { key: 'oracle', src: '/investors/logos/oracle.png' },
  { key: 'msproject', src: '/investors/logos/microsoft-project.png', name: 'Project' },
  { key: 'powerbi', src: '/investors/logos/power-bi.png', name: 'Power BI' },
]
// Hardline's own MCP endpoint — a branch that only drops to the workflow tier
// (it's the source, not a downstream tool), so anything can pull the same context.
const MCP = { name: 'Hardline MCP', color: '#1f3f33' }

const STEPS = [
  {
    tag: '01 / Capture',
    title: 'The field already talks. We made it count.',
    body: "Hardline is the eyes and ears of the jobsite. Every call, site walk, and conversation, captured passively with whatever's already in hand. Works with your phone, smart glasses, walkie-talkies, and security feeds. If it happens on site, Hardline hears it.",
  },
  {
    tag: '02 / Intelligence',
    title: 'Every job, finally with a memory.',
    body: 'Projects, phases, subcontractors, issues, and decisions, all cross-linked in real time. The institutional knowledge that used to walk out the door when someone quit. Now it stays.',
  },
  {
    tag: '03 / Tech stack',
    title: 'Hardline is the source for the full tech stack.',
    body: 'Hardline holds the authoring pen. Every decision made in the field flows into the workflows and systems the job already runs on, and their updates flow back, without anyone lifting a finger. Plus Hardline MCP, so any tool or AI can pull the same context.',
  },
]

const S1_END = 0.3
const S2_END = 0.6

type ChipLayout = { key: string; x: number; y: number; w: number; h: number }
type McpLayout = { name: string; color: string; x: number; y: number }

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
    const ghostEl = root.querySelector<HTMLElement>('.hiw-ghostnum')
    const phoneEl = root.querySelector<HTMLElement>('.hiw-phone')

    // ---- math helpers ----
    const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t
    const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
    const easeOut5 = (t: number) => 1 - Math.pow(1 - t, 5)
    const ramp = (v: number, a: number, b: number) => easeInOut(clamp((v - a) / (b - a)))
    const rng = (seed: number) => {
      const x = Math.sin(seed) * 43758.5453
      return x - Math.floor(x)
    }
    const bez = (p0: number, p1: number, p2: number, p3: number, t: number) => {
      const u = 1 - t
      return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3
    }

    const idx = new Map(NODES.map((n, i) => [n.id, i]))

    // mutable per-node runtime state
    const nodes = NODES.map((n, i) => ({
      def: n,
      color: n.color ?? CAT_COLOR[n.cat],
      r: n.imp === 3 ? 7 : n.imp === 2 ? 5 : 3.5,
      sx: 0, sy: 0, // scatter start (px)
      tx: 0, ty: 0, // map target (px)
      px: 0, py: 0, // current (px)
      hx: 0, hy: 0, // stage-3 artifact target (px)
      dests: [] as { x: number; y: number }[], // its systems' chip tops (px)
      seed: i + 1,
    }))

    let W = 0
    let H = 0
    let dpr = 1
    let narrow = false
    let apexPos = { x: 0, y: 0 }
    let apexR = 13
    let chips: ChipLayout[] = []
    const chipPos: Record<string, ChipLayout> = {}
    // Logo images for the chips (drawn once loaded; the rAF loop picks them up).
    const logos: Record<string, HTMLImageElement> = {}
    SYSTEMS.forEach(sys => {
      const img = new Image()
      img.src = sys.src
      logos[sys.key] = img
    })
    let mcpLayout: McpLayout = { name: MCP.name, color: MCP.color, x: 0, y: 0 }

    function layout() {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = canvas!.clientWidth
      H = canvas!.clientHeight
      canvas!.width = Math.round(W * dpr)
      canvas!.height = Math.round(H * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      narrow = W < 760
      apexR = narrow ? 10 : 13

      for (const n of nodes) {
        // The copy panel covers the left ~45% on desktop and the top half on
        // mobile, so the map lives in the space beside or below it.
        n.tx = narrow ? W * 0.06 + (n.def.x / 100) * W * 0.88 : W * 0.46 + (n.def.x / 100) * W * 0.5
        n.ty = narrow ? H * 0.5 + (n.def.y / 100) * H * 0.44 : H * 0.07 + (n.def.y / 100) * H * 0.86
        n.sx = narrow ? (0.08 + rng(n.seed * 12.9898) * 0.84) * W : (0.48 + rng(n.seed * 12.9898) * 0.46) * W
        n.sy = narrow ? (0.5 + rng(n.seed * 78.233 + 1) * 0.42) * H : (0.1 + rng(n.seed * 78.233 + 1) * 0.8) * H
      }

      computeHierarchy()
    }

    // Stage-3 tree, kept in the right column so the left panel copy stays
    // legible: Hardline at the apex, the workflows staggered in two rows in the
    // middle (plus the MCP branch), and the logo chips in a 4 x 2 grid below.
    function computeHierarchy() {
      const wfs = nodes.filter(n => n.def.cat === 'workflow')
      const cols = 4
      let cx: number
      let chipW: number
      let chipH: number
      let gap: number
      let rowY: number[]
      if (!narrow) {
        cx = W * 0.71
        const span = Math.min(W * 0.42, 620)
        // The workflow tier runs a little wider than the chips so its labels
        // have room to breathe on narrower desktops.
        const wfSpan = Math.min(W * 0.47, 680)
        apexPos = { x: cx, y: H * 0.17 }
        gap = 12
        chipW = Math.min(150, (span - gap * (cols - 1)) / cols)
        chipH = 52
        rowY = [H * 0.7, H * 0.7 + chipH + gap]
        // Workflows (and MCP last) across the same span, alternate rows staggered.
        const slots = wfs.length + 1
        const step = wfSpan / (slots - 1)
        wfs.forEach((n, i) => {
          n.hx = cx - wfSpan / 2 + i * step
          n.hy = H * (i % 2 ? 0.51 : 0.43)
        })
        mcpLayout = { name: MCP.name, color: MCP.color, x: cx + wfSpan / 2, y: H * 0.43 }
      } else {
        cx = W * 0.5
        apexPos = { x: cx, y: H * 0.64 }
        gap = 8
        chipW = (W - 32 - gap * (cols - 1)) / cols
        chipH = 40
        rowY = [H * 0.8, H * 0.8 + chipH + gap]
        wfs.forEach(n => {
          n.hx = n.tx
          n.hy = n.ty
        })
        mcpLayout = { name: MCP.name, color: MCP.color, x: 0, y: 0 }
      }
      chips = SYSTEMS.map((sys, i) => {
        const row = Math.floor(i / cols)
        const col = i % cols
        return {
          key: sys.key,
          x: cx + (col - (cols - 1) / 2) * (chipW + gap),
          y: rowY[row],
          w: chipW,
          h: chipH,
        }
      })
      chips.forEach(c => (chipPos[c.key] = c))
      wfs.forEach(n => {
        n.dests = (n.def.dests ?? []).map(k => ({ x: chipPos[k].x, y: chipPos[k].y - chipPos[k].h / 2 }))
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
      if (ghostEl) ghostEl.textContent = `0${stage + 1}`
    }

    // ---- drawing ----
    let animT = 0

    function draw() {
      const p = scrollProgress()
      let s1: number
      let s2: number
      let phoneAlpha: number
      if (p < S1_END) {
        const t = p / S1_END
        phoneAlpha = 1 - easeInOut(clamp(t * 1.3))
        s1 = easeInOut(t) * 0.2
        s2 = 0
      } else if (p <= S2_END) {
        const t = (p - S1_END) / (S2_END - S1_END)
        phoneAlpha = 0
        s1 = 0.2 + easeInOut(t) * 0.8
        s2 = 0
      } else {
        const t = (p - S2_END) / (1 - S2_END)
        phoneAlpha = 0
        s1 = 1
        s2 = easeInOut(t)
      }
      const stage = p < S1_END ? 0 : p <= S2_END ? 1 : 2
      updateDom(stage)

      ctx!.clearRect(0, 0, W, H)

      // Stage 3: the map fades out, but the highlighted (workflow) dots stay and
      // slide from their map spot into the hierarchy. Then the lines flow.
      const blackout = easeInOut(clamp(s2 * 1.9)) // non-artifact map fades early
      const toHier = easeInOut(clamp(s2 / 0.55)) // artifacts finish moving by ~55%
      const alphas: number[] = []
      nodes.forEach((n, i) => {
        const form = easeOut5(clamp((s1 - (i / nodes.length) * 0.12) / 0.88))
        let px = lerp(n.sx, n.tx, form)
        let py = lerp(n.sy, n.ty, form)
        // Desktop: the highlighted artifact dots migrate into the hierarchy and
        // persist. Mobile has no middle tier, so they fade out with the map.
        const isArtifact = n.def.cat === 'workflow' && !narrow
        if (toHier > 0 && isArtifact) {
          px = lerp(px, n.hx, toHier)
          py = lerp(py, n.hy, toHier)
        }
        n.px = px
        n.py = py
        let a = clamp(form * 1.4)
        if (!isArtifact) a *= 1 - blackout
        alphas[i] = a
      })

      drawHalos(s1 * (1 - blackout))
      drawEdges(alphas)
      if (s2 > 0.001) drawHierarchyLinks(s2)
      drawNodes(alphas)
      if (s2 > 0.001) drawHierarchyNodes(s2)
      updateLabels(alphas, s1)
      if (phoneEl) phoneEl.style.opacity = phoneAlpha.toFixed(3)
    }

    function drawHalos(strength: number) {
      // Field Record is flat: no category glow behind the map.
      if (strength >= 0) return
      const cats: Cat[] = ['project', 'phase', 'person', 'issue', 'decision', 'workflow']
      ctx!.save()
      for (const c of cats) {
        const grp = nodes.filter(n => n.def.cat === c)
        if (!grp.length) continue
        const cx = grp.reduce((s, n) => s + n.px, 0) / grp.length
        const cy = grp.reduce((s, n) => s + n.py, 0) / grp.length
        const rad = Math.min(W, H) * 0.2
        const g = ctx!.createRadialGradient(cx, cy, 0, cx, cy, rad)
        g.addColorStop(0, hexA(CAT_COLOR[c], 0.1 * strength))
        g.addColorStop(1, hexA(CAT_COLOR[c], 0))
        ctx!.fillStyle = g
        ctx!.fillRect(cx - rad, cy - rad, rad * 2, rad * 2)
      }
      ctx!.restore()
    }

    // Knowledge-map edges — solid quadratic arcs, bowed alternately so they
    // don't stack. They fade out with their endpoints as stage 3 takes over.
    function drawEdges(alphas: number[]) {
      ctx!.save()
      ctx!.lineCap = 'round'
      for (let e = 0; e < EDGES.length; e++) {
        const [aId, bId] = EDGES[e]
        const ia = idx.get(aId)!
        const ib = idx.get(bId)!
        const na = nodes[ia]
        const nb = nodes[ib]
        const ea = Math.min(alphas[ia], alphas[ib])
        if (ea <= 0.02) continue
        const owner = CAT_RANK[na.def.cat] >= CAT_RANK[nb.def.cat] ? na : nb
        const dx = nb.px - na.px
        const dy = nb.py - na.py
        const len = Math.hypot(dx, dy) || 1
        const bow = Math.min(len * 0.18, 44) * (e % 2 ? 1 : -1)
        const cx = (na.px + nb.px) / 2 - (dy / len) * bow
        const cy = (na.py + nb.py) / 2 + (dx / len) * bow
        ctx!.strokeStyle = hexA(owner.color, 0.3 * ea)
        ctx!.lineWidth = na.def.imp === 3 || nb.def.imp === 3 ? 1.2 : 0.8
        ctx!.beginPath()
        ctx!.moveTo(na.px, na.py)
        ctx!.quadraticCurveTo(cx, cy, nb.px, nb.py)
        ctx!.stroke()
      }
      ctx!.restore()
    }

    function drawNodes(alphas: number[]) {
      ctx!.save()
      nodes.forEach((n, i) => {
        const a = alphas[i]
        if (a <= 0.02) return
        const pulse = reduced ? 1 : 1 + 0.08 * Math.sin(animT * 2 + i)
        const r = n.r * pulse
        paintDot(n.px, n.py, r, n.color, a, n.def.imp === 3 || n.def.cat === 'workflow')
      })
      ctx!.restore()
    }

    // A vertical org-chart connector: leaves the parent going straight toward the
    // child, curving in. `drawT` reveals it progressively so the lines "flow".
    function drawLink(
      x0: number, y0: number, x1: number, y1: number,
      color: string, alpha: number, width: number, drawT: number,
    ) {
      if (alpha <= 0.01 || drawT <= 0.01) return
      const my = (y0 + y1) / 2
      ctx!.strokeStyle = hexA(color, alpha)
      ctx!.lineWidth = width
      ctx!.beginPath()
      ctx!.moveTo(x0, y0)
      const steps = 20
      for (let s = 1; s <= steps; s++) {
        const t = (s / steps) * drawT
        ctx!.lineTo(bez(x0, x0, x1, x1, t), bez(y0, my, my, y1, t))
      }
      ctx!.stroke()
    }

    // Stage 3 links (under the dots and chips): lines grow down from Hardline
    // to each workflow, then from each workflow into the systems it writes to.
    // Signals then run both ways: clay going down (Hardline authoring into the
    // tools), mint coming back up (the tools' updates feeding Hardline).
    function drawHierarchyLinks(s2: number) {
      ctx!.save()
      ctx!.lineCap = 'round'
      const apex = apexPos
      const upA = ramp(s2, 0.48, 0.8)
      const downA = ramp(s2, 0.56, 0.88)
      const upDrawT = easeOut5(clamp((s2 - 0.46) / 0.36))
      const downDrawT = easeOut5(clamp((s2 - 0.56) / 0.36))
      const wfs = nodes.filter(n => n.def.cat === 'workflow')

      if (!narrow) {
        wfs.forEach(n => {
          drawLink(apex.x, apex.y, n.px, n.py, '#1f3f33', 0.4 * upA, 1.2, upDrawT)
          n.dests.forEach(d => drawLink(n.px, n.py, d.x, d.y, '#a85e42', 0.3 * downA, 1, downDrawT))
        })
        drawLink(apex.x, apex.y, mcpLayout.x, mcpLayout.y, MCP.color, 0.5 * upA, 1.6, upDrawT)
      } else {
        chips.forEach(c => drawLink(apex.x, apex.y, c.x, c.y - c.h / 2, '#1f3f33', 0.35 * upA, 1.1, upDrawT))
      }

      if (!reduced && downDrawT > 0.6) {
        const pa = clamp((downDrawT - 0.6) / 0.4)
        const dot = (x: number, y: number, color: string) => {
          ctx!.fillStyle = hexA(color, 0.95 * pa)
          ctx!.beginPath()
          ctx!.arc(x, y, 2.2, 0, Math.PI * 2)
          ctx!.fill()
        }
        // Point on the two-segment path apex -> workflow -> system at t in [0,1].
        const along = (wx: number, wy: number, d: { x: number; y: number }, t: number) => {
          if (t < 0.5) {
            const u = t * 2
            const my = (apex.y + wy) / 2
            return [bez(apex.x, apex.x, wx, wx, u), bez(apex.y, my, my, wy, u)]
          }
          const u = (t - 0.5) * 2
          const my = (wy + d.y) / 2
          return [bez(wx, wx, d.x, d.x, u), bez(wy, my, my, d.y, u)]
        }
        let k = 0
        if (!narrow) {
          wfs.forEach(n => {
            n.dests.forEach(d => {
              k++
              const tDown = (animT * 0.22 + k * 0.137) % 1
              const tUp = 1 - ((animT * 0.22 + k * 0.137 + 0.5) % 1)
              const [x1, y1] = along(n.px, n.py, d, tDown)
              dot(x1, y1, '#a85e42')
              const [x2, y2] = along(n.px, n.py, d, tUp)
              dot(x2, y2, '#59af8c')
            })
          })
        } else {
          chips.forEach(c => {
            k++
            const my = (apex.y + c.y - c.h / 2) / 2
            const ey = c.y - c.h / 2
            const td = (animT * 0.3 + k * 0.21) % 1
            const tu = 1 - ((animT * 0.3 + k * 0.21 + 0.5) % 1)
            dot(bez(apex.x, apex.x, c.x, c.x, td), bez(apex.y, my, my, ey, td), '#a85e42')
            dot(bez(apex.x, apex.x, c.x, c.x, tu), bez(apex.y, my, my, ey, tu), '#59af8c')
          })
        }
      }
      ctx!.restore()
    }

    // Stage 3 nodes (over the links): logo chips, the MCP branch, and the apex.
    function drawHierarchyNodes(s2: number) {
      ctx!.save()
      const apexA = ramp(s2, 0.05, 0.3)
      const mcpA = ramp(s2, 0.4, 0.7)

      chips.forEach((c, i) => {
        const a = ramp(s2, 0.3 + i * 0.03, 0.52 + i * 0.03)
        if (a <= 0.02) return
        const x = c.x - c.w / 2
        const y = c.y - c.h / 2 + (1 - a) * 10
        ctx!.fillStyle = hexA('#ffffff', a)
        roundRect(x, y, c.w, c.h, 4)
        ctx!.fill()
        ctx!.strokeStyle = hexA('#1f3f33', 0.16 * a)
        ctx!.lineWidth = 1
        ctx!.stroke()
        const sys = SYSTEMS[i]
        const img = logos[sys.key]
        if (!img.complete || !img.naturalWidth) return
        ctx!.font = `600 15px ${FONT}`
        const rawNameW = sys.name ? ctx!.measureText(sys.name).width + 8 : 0
        // Name beside icon-only marks, only when the chip has room for both.
        const showName = !!sys.name && !narrow && c.w - 22 - rawNameW >= 30
        const nameW = showName ? rawNameW : 0
        const maxW = c.w - (narrow ? 12 : 22) - nameW
        const maxH = narrow ? 18 : 24
        const sc = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight)
        const iw = img.naturalWidth * sc
        const ih = img.naturalHeight * sc
        const total = iw + nameW
        const ix = c.x - total / 2
        ctx!.globalAlpha = a
        ctx!.drawImage(img, ix, y + c.h / 2 - ih / 2, iw, ih)
        ctx!.globalAlpha = 1
        if (showName) {
          ctx!.textAlign = 'left'
          ctx!.textBaseline = 'middle'
          ctx!.fillStyle = hexA('#0b1f17', a)
          ctx!.fillText(sys.name!, ix + iw + 8, y + c.h / 2 + 1)
        }
      })

      if (!narrow) {
        const r = 7
        paintDot(mcpLayout.x, mcpLayout.y, r, mcpLayout.color, mcpA, true)
        // Right-aligned under the dot so the label never runs off the edge.
        ctx!.textAlign = 'right'
        ctx!.textBaseline = 'alphabetic'
        ctx!.font = `600 15px ${FONT}`
        ctx!.fillStyle = hexA('#1f3f33', mcpA)
        ctx!.fillText(mcpLayout.name, mcpLayout.x + r + 6, mcpLayout.y + r + 26)
      }

      const apex = apexPos
      paintApex(apex.x, apex.y, apexR, apexA)
      ctx!.textAlign = 'center'
      ctx!.textBaseline = 'alphabetic'
      ctx!.font = `600 17px ${FONT}`
      ctx!.fillStyle = hexA('#0b1f17', apexA)
      ctx!.fillText('Hardline', apex.x, apex.y - apexR - 13)
      ctx!.restore()
    }

    // Centered label with a paper backing pill, so the connector lines
    // reading beneath it stay legible.
    function drawPillLabel(text: string, x: number, y: number, a: number, font: string, color: string) {
      if (a <= 0.02) return
      ctx!.font = `${font} ${FONT}`
      ctx!.textAlign = 'center'
      ctx!.textBaseline = 'middle'
      const w = ctx!.measureText(text).width
      const padX = 5
      const h = 16
      ctx!.fillStyle = hexA('#f5f4f1', 0.82 * a)
      roundRect(x - w / 2 - padX, y - h / 2, w + padX * 2, h, 4)
      ctx!.fill()
      ctx!.fillStyle = hexA(color, a)
      ctx!.fillText(text, x, y + 0.5)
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

    function paintDot(x: number, y: number, r: number, color: string, a: number, ring: boolean) {
      if (a <= 0.02) return
      // Flat dot on a paper knockout, so edges stop short of it instead of
      // running through a glow.
      ctx!.fillStyle = hexA('#f5f4f1', a)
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

    function paintApex(x: number, y: number, r: number, a: number) {
      if (a <= 0.02) return
      const rr = r * (reduced ? 1 : 1 + 0.05 * Math.sin(animT * 2))
      ctx!.fillStyle = hexA('#f5f4f1', a)
      ctx!.beginPath()
      ctx!.arc(x, y, rr + 7, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.fillStyle = hexA('#59af8c', a)
      ctx!.beginPath()
      ctx!.arc(x, y, rr, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.fillStyle = hexA('#f5f4f1', 0.9 * a)
      ctx!.beginPath()
      ctx!.arc(x, y, rr * 0.4, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.strokeStyle = hexA('#1f3f33', 0.5 * a)
      ctx!.lineWidth = 1.5
      ctx!.beginPath()
      ctx!.arc(x, y, rr + 4, 0, Math.PI * 2)
      ctx!.stroke()
    }

    // Node labels are real (selectable) DOM, centered above each dot so edges
    // pass under the text. The artifact labels ride along into the hierarchy;
    // the rest of the map labels fade out with their dots.
    function updateLabels(alphas: number[], s1: number) {
      const reveal = clamp((s1 - 0.5) * 2)
      nodes.forEach((n, i) => {
        const el = labelEls[i]
        if (!el) return
        // Only the nodes that carry the story are named; minor ones stay as
        // dots so the labels never pile up.
        const named = narrow ? n.def.cat === 'workflow' || n.def.imp === 3 : n.def.imp >= 2
        el.style.opacity = named ? (reveal * alphas[i]).toFixed(3) : '0'
        el.style.transform = `translate(${n.px.toFixed(1)}px, ${(n.py - n.r - 24).toFixed(1)}px) translateX(-50%)`
      })
    }

    // ---- loop / observation ----
    let raf = 0
    let running = false
    const tick = () => {
      if (!running) {
        raf = 0
        return
      }
      if (!reduced) animT += 0.016
      draw()
      raf = requestAnimationFrame(tick)
    }
    const start = () => {
      if (!running) {
        running = true
        raf = requestAnimationFrame(tick)
      }
    }
    const stop = () => {
      running = false
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }

    layout()
    draw()

    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) e.isIntersecting ? start() : stop()
      },
      { threshold: 0 },
    )
    io.observe(root)

    const onResize = () => {
      layout()
      draw()
    }
    window.addEventListener('resize', onResize)

    return () => {
      stop()
      io.disconnect()
      window.removeEventListener('resize', onResize)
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

        {/* Stage-1 phone (live Hardline call). The GIF has a transparent
            background, so it's shown uncropped; fades out as the map forms. */}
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
              <h2 className="hiw-title">{s.title}</h2>
              <p className="hiw-body">{s.body}</p>
            </div>
          ))}
        </div>

        <div className="hiw-dots" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s.tag} className={`hiw-dot${i === 0 ? ' is-active' : ''}`} />
          ))}
        </div>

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
.hl-howitworks { position: relative; height: 520vh; background: #f5f4f1; color: #1f3f33; font-family: var(--hl-font), sans-serif; border-top: 1px solid rgba(31,63,51,0.16); border-bottom: 1px solid rgba(31,63,51,0.16); }
.hl-howitworks .hiw-sticky { position: sticky; top: 0; height: 100vh; overflow: hidden; }
.hl-howitworks .hiw-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.hl-howitworks .hiw-phone { position: absolute; left: 70%; top: 50%; transform: translate(-50%, -50%); height: min(78vh, 760px); aspect-ratio: 1080 / 1920; object-fit: contain; z-index: 2; pointer-events: none; opacity: 1; }
@media (max-width: 760px) { .hl-howitworks .hiw-phone { left: 50%; height: min(62vh, 560px); } }
.hl-howitworks .hiw-labels { position: absolute; inset: 0; z-index: 2; pointer-events: none; }
.hl-howitworks .hiw-nodelabel { position: absolute; top: 0; left: 0; white-space: nowrap; font-size: 15px; font-weight: 500; line-height: 16px; color: #1f3f33; opacity: 0; pointer-events: auto; will-change: transform, opacity; }
.hl-howitworks .hiw-panel { position: absolute; left: 0; top: 0; bottom: 0; width: 46%; max-width: 620px; padding: 0 clamp(28px, 5vw, 72px) 0 clamp(56px, 9vw, 140px); display: flex; flex-direction: column; justify-content: center; z-index: 3; pointer-events: none; background: linear-gradient(90deg, #f5f4f1 0%, #f5f4f1 62%, rgba(245,244,241,0.9) 80%, rgba(245,244,241,0) 100%); }
.hl-howitworks .hiw-step { position: absolute; left: clamp(56px, 9vw, 140px); right: clamp(28px, 5vw, 72px); opacity: 0; transform: translateY(18px); transition: opacity .6s ease, transform .6s ease; pointer-events: none; }
.hl-howitworks .hiw-step.is-active { opacity: 1; transform: none; pointer-events: auto; }
.hl-howitworks .hiw-tag { font-size: 15px; letter-spacing: .12em; text-transform: uppercase; color: #7e908c; font-weight: 500; font-variant-numeric: tabular-nums; margin: 0 0 18px; }
.hl-howitworks .hiw-title { font-family: var(--hl-font), sans-serif; font-weight: 400; letter-spacing: -0.025em; font-size: clamp(28px, 3.3vw, 46px); line-height: 1.08; margin: 0 0 18px; color: #0b1f17; text-wrap: pretty; }
.hl-howitworks .hiw-body { font-size: clamp(16px, 1.2vw, 19px); line-height: 1.6; color: #1f3f33; max-width: 40ch; margin: 0; }
.hl-howitworks .hiw-dots { position: absolute; left: 22px; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; gap: 14px; z-index: 4; }
.hl-howitworks .hiw-dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(31,63,51,0.18); transition: all .4s ease; }
.hl-howitworks .hiw-dot.is-active { background: #59af8c; transform: scale(1.5); }
.hl-howitworks .hiw-ghostnum { position: absolute; right: 5%; bottom: 2%; font-family: var(--hl-font), sans-serif; font-weight: 400; font-variant-numeric: tabular-nums; letter-spacing: -0.03em; font-size: 150px; line-height: 1; color: #1f3f33; opacity: 0.06; z-index: 1; pointer-events: none; user-select: none; }
@media (max-width: 760px) {
  .hl-howitworks .hiw-panel { width: 100%; max-width: none; justify-content: flex-start; padding-top: 13vh; background: linear-gradient(180deg, #f5f4f1 0%, #f5f4f1 46%, rgba(245,244,241,0) 60%); }
  .hl-howitworks .hiw-ghostnum { font-size: 96px; }
}
@media (prefers-reduced-motion: reduce) {
  .hl-howitworks .hiw-step, .hl-howitworks .hiw-dot { transition: none; }
}
`
