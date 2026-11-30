/** The solar system behind the deck: minmux is the sun, each slide a planet one orbit farther
 *  out. Plain SVG driven by one rAF loop, outside React; the deck only tells it which slide. */

const NS = "http://www.w3.org/2000/svg"

const C = {
  ink: "#2b2016",
  dim: "#6f5d4b",
  faint: "#a8977f",
  paper: "#f2ebdf",
  walnut: "#6b4a2b",
  green: "#3e8a55",
  amber: "#d08c1c",
  red: "#b5473a",
  teal: "#3d8b93",
  blue: "#5b6fa8",
  ochre: "#b5853a",
  purple: "#7d62b8",
  orange: "#c0692f",
}

/** What orbits a planet while you're on it: it hints at what the slide is about. */
export type MoonKind = "agents" | "subagents" | "files" | "prs" | "phone" | "demo" | "none"

interface Moon {
  el: SVGGElement
  a0: number
  R: number
  sp: number
  size: number
  ring?: SVGCircleElement
  subs: SVGCircleElement[]
}

interface Planet {
  i: number
  x: number
  y: number
  r: number
  g: SVGGElement
  disc: SVGCircleElement
  lab: SVGTextElement
  num?: SVGTextElement
  halo?: SVGCircleElement
  arc?: SVGPathElement
  link?: SVGPathElement
  moonG?: SVGGElement
  moons: Moon[]
}

type Attrs = Record<string, string | number>

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs, parent: Element) {
  const e = document.createElementNS(NS, tag)
  for (const k in attrs) e.setAttribute(k, String(attrs[k]))
  parent.appendChild(e)
  return e
}

const NO_SCALE = { "vector-effect": "non-scaling-stroke" }

function moonsFor(
  kind: MoonKind,
): { c: string; s?: number; shape?: "file" | "pr" | "phone"; pulse?: boolean; subs?: string[] }[] {
  switch (kind) {
    case "agents":
      return [
        { c: C.green, s: 7 },
        { c: C.amber, s: 9, pulse: true },
        { c: C.green, s: 7 },
        { c: C.faint, s: 6 },
      ]
    case "subagents":
      return [
        { c: C.orange, s: 10, subs: [C.faint, C.faint, C.green] },
        { c: C.teal, s: 7 },
        { c: C.blue, s: 6 },
      ]
    case "files":
      return [C.green, C.green, C.red, C.green, C.ochre].map((c) => ({ c, shape: "file" as const }))
    case "prs":
      return [C.green, C.green, C.green, C.red, C.purple].map((c) => ({ c, shape: "pr" as const }))
    case "phone":
      return [{ c: C.amber, shape: "phone" }]
    case "demo":
      return [
        { c: C.green, s: 6 },
        { c: C.amber, s: 6 },
      ]
    default:
      return []
  }
}

export interface SystemSlide {
  name: string
  moons: MoonKind
  /** The phone slide draws a dashed line back to the sun (the tailnet). */
  beam?: boolean
}

/** Planets carry `data-planet` (their slide index) so the deck can hit-test a click on them. */
export function mountSystem(svg: SVGSVGElement, slides: SystemSlide[], iconSrc: string) {
  svg.textContent = ""
  const defs = el("defs", {}, svg)
  // only the neighbourhood of the current planet shows; the rest fades into the paper
  const fade = el(
    "radialGradient",
    { id: "ss-fade", gradientUnits: "userSpaceOnUse", cx: 0, cy: 0, r: 300 },
    defs,
  )
  el("stop", { offset: ".55", "stop-color": "#fff" }, fade)
  el("stop", { offset: "1", "stop-color": "#000" }, fade)
  const mask = el(
    "mask",
    { id: "ss-mask", maskUnits: "userSpaceOnUse", x: -5000, y: -5000, width: 10000, height: 10000 },
    defs,
  )
  el("rect", { x: -5000, y: -5000, width: 10000, height: 10000, fill: "url(#ss-fade)" }, mask)
  const cam = el("g", {}, el("g", { mask: "url(#ss-mask)" }, svg))
  const gOrb = el("g", {}, cam)
  const gLink = el("g", {}, cam)
  const gBody = el("g", {}, cam)

  const P: Planet[] = slides.map((s, i) => {
    let x = 0
    let y = 0
    let R = 0
    let a = 0
    if (i > 0) {
      R = 250 + (i - 1) * 175
      a = ((142 - (i - 1) * 8.5) * Math.PI) / 180
      x = Math.cos(a) * R
      y = Math.sin(a) * R
      el(
        "circle",
        {
          cx: 0,
          cy: 0,
          r: R,
          fill: "none",
          stroke: "rgba(74,52,30,.07)",
          "stroke-dasharray": "2 6",
          ...NO_SCALE,
        },
        gOrb,
      )
    }
    const g = el("g", { class: "ss-nav", "data-planet": i }, gBody)
    const p: Planet = { i, x, y, r: i === 0 ? 54 : 30, g, moons: [], disc: null!, lab: null! }
    if (i === 0) {
      p.halo = el("circle", { r: 90, fill: "rgba(181,133,58,.12)" }, g)
      p.disc = el("circle", { r: p.r, fill: "#f6e3bd", stroke: C.ink, "stroke-width": 1.5 }, g)
      el("image", { href: iconSrc, x: -24, y: -25, width: 48, height: 48 }, g)
    } else {
      const a0 = a - 0.32
      const a1 = a + 0.32
      p.arc = el(
        "path",
        {
          d: `M${Math.cos(a0) * R} ${Math.sin(a0) * R} A${R} ${R} 0 0 1 ${Math.cos(a1) * R} ${Math.sin(a1) * R}`,
          fill: "none",
          stroke: C.ink,
          "stroke-width": 1.5,
          "stroke-dasharray": "6 6",
          "stroke-linecap": "round",
          ...NO_SCALE,
        },
        gOrb,
      )
      p.moonG = el("g", { opacity: 0 }, g)
      p.disc = el("circle", { r: p.r, fill: C.paper, stroke: C.ink, "stroke-width": 1.5 }, g)
      p.num = el(
        "text",
        { "text-anchor": "middle", y: 4.5, "font-size": 12, "font-weight": 700 },
        g,
      )
      p.num.textContent = String(i)
      const list = moonsFor(s.moons)
      p.moons = list.map((m, j) => {
        const mg = el("g", {}, p.moonG!)
        const o: Moon = {
          el: mg,
          a0: (j * Math.PI * 2) / list.length,
          R: p.r + 22 + (j % 2) * 10,
          sp: 0.35 - (j % 2) * 0.1,
          size: m.s ?? 6,
          subs: [],
        }
        if (m.shape === "file")
          el(
            "rect",
            {
              x: -5,
              y: -6.5,
              width: 10,
              height: 13,
              rx: 1.5,
              fill: C.paper,
              stroke: m.c,
              "stroke-width": 1.5,
            },
            mg,
          )
        else if (m.shape === "pr")
          el(
            "rect",
            {
              x: -10,
              y: -5,
              width: 20,
              height: 10,
              rx: 3,
              fill: C.paper,
              stroke: m.c,
              "stroke-width": 1.5,
            },
            mg,
          )
        else if (m.shape === "phone") {
          el("rect", { x: -9, y: -15, width: 18, height: 30, rx: 4, fill: C.ink }, mg)
          el("rect", { x: -6, y: -4, width: 12, height: 7, rx: 1.5, fill: m.c }, mg)
        } else {
          if (m.pulse)
            o.ring = el("circle", { r: o.size, fill: "none", stroke: m.c, "stroke-width": 1.5 }, mg)
          el("circle", { r: o.size, fill: m.c }, mg)
        }
        o.subs = (m.subs ?? []).map((c) => el("circle", { r: 3, fill: c }, mg))
        return o
      })
    }
    p.lab = el("text", { "font-size": 13 }, g)
    p.lab.textContent = s.name
    return p
  })
  // the path outwards, planet to planet, bowing so each step reads as a U
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1]
    const b = P[i]
    const mx = (a.x + b.x) / 2 - (b.y - a.y) * 0.3
    const my = (a.y + b.y) / 2 + (b.x - a.x) * 0.3
    P[i].link = el(
      "path",
      {
        d: `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`,
        fill: "none",
        stroke: C.ink,
        "stroke-width": 1.5,
        "stroke-linecap": "round",
        ...NO_SCALE,
      },
      gLink,
    )
  }
  const beamAt = slides.findIndex((s) => s.beam)
  const beam = el(
    "path",
    {
      fill: "none",
      stroke: C.amber,
      "stroke-width": 1.5,
      "stroke-dasharray": "5 7",
      opacity: 0,
      ...NO_SCALE,
    },
    gLink,
  )

  /* camera: the planet you're on sits in the middle of the space right of the content, and the
     system turns so the path runs top to bottom through it */
  let W = 0
  let H = 0
  let mobile = false
  let slide = 0
  let raf = 0
  // with reduced motion nothing orbits, so a frame is drawn only when something changed
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame)
  }
  const resize = () => {
    W = svg.clientWidth
    H = svg.clientHeight
    mobile = W <= 760
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`)
    kick()
  }
  resize()
  addEventListener("resize", resize)
  const anchor = (): [number, number] => {
    if (mobile) return [W - 70, 190]
    const right = W / 2 + Math.min(900, W * 0.58) / 2
    return [right + Math.max(70, (W - right) * 0.32), H / 2]
  }
  const zoom = () => (mobile ? 0.42 : Math.min(0.72, Math.max(0.5, W / 2200)))
  const turn = (i: number) => {
    const a = P[Math.max(0, i - 1)]
    const b = P[Math.min(P.length - 1, i + 1)]
    return 90 - (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  }
  const cur = P.map((_, i) => (i === 0 ? 1 : 0))
  let cx = 0
  let cy = 0
  let cz = zoom()
  let rot = turn(0)
  let T = 0
  let last = performance.now()

  function frame(now: number) {
    raf = 0
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!reduce) T += dt
    // reduced motion: jump straight to the slide instead of gliding
    const k = reduce ? 1 : 1 - Math.pow(0.003, dt)
    const p = P[slide]
    const [ax, ay] = anchor()
    cx += (p.x - cx) * k
    cy += (p.y - cy) * k
    cz += (zoom() - cz) * k
    rot += (turn(slide) - rot) * k
    cam.setAttribute(
      "transform",
      `translate(${ax} ${ay}) scale(${cz}) rotate(${rot}) translate(${-cx} ${-cy})`,
    )
    fade.setAttribute("cx", String(ax))
    fade.setAttribute("cy", String(ay))
    fade.setAttribute("r", String(mobile ? 150 : Math.min(360, Math.max(260, W * 0.22))))
    const side = mobile ? -1 : 1
    for (const q of P) {
      q.g.setAttribute("transform", `translate(${q.x} ${q.y}) rotate(${-rot})`)
      cur[q.i] += ((q.i === slide ? 1 : 0) - cur[q.i]) * k
      const on = cur[q.i]
      const seen = q.i <= slide
      const grow = q.i > 0 ? 1 + on * 0.35 : 1
      if (q.i > 0) {
        q.disc.setAttribute("fill", on > 0.5 ? C.walnut : C.paper)
        q.disc.setAttribute("r", String(q.r * grow))
        q.num!.style.fill = on > 0.5 ? C.paper : C.ink
        q.arc!.style.opacity = String(0.12 + on * 0.33)
        q.link!.style.opacity = seen ? "0.7" : "0.22"
        q.moonG!.style.opacity = String(on * 0.42)
        for (const m of q.moons) {
          const a = m.a0 + T * m.sp
          m.el.setAttribute(
            "transform",
            `translate(${Math.cos(a) * m.R * grow} ${Math.sin(a) * m.R * grow})`,
          )
          if (m.ring) {
            const ph = (T * 1.1) % 1
            m.ring.setAttribute("r", String(m.size + ph * 14))
            m.ring.style.opacity = String(1 - ph)
          }
          m.subs.forEach((s, j) => {
            const b = T * 1.4 + j * 2.1
            s.setAttribute("cx", String(Math.cos(b) * 17))
            s.setAttribute("cy", String(Math.sin(b) * 17))
          })
        }
      } else {
        q.halo!.setAttribute("r", String(80 + Math.sin(T * 1.3) * 8 + on * 30))
      }
      // the fill stays opaque so no line shows through a planet; only its ink fades
      const vis = 0.5 + 0.5 * Math.max(on, seen ? 0.6 : 0)
      q.disc.setAttribute("stroke", `rgba(43,32,22,${vis})`)
      if (q.num) q.num.style.opacity = on > 0.5 ? "1" : String(vis)
      q.lab.setAttribute("font-size", String(13 / cz))
      q.lab.setAttribute("y", String(4.5 / cz))
      q.lab.setAttribute("x", String(side * (q.r * grow + 12 / cz)))
      q.lab.setAttribute("text-anchor", mobile ? "end" : "start")
      q.lab.style.fontWeight = on > 0.5 ? "700" : "400"
      q.lab.style.fill = on > 0.5 ? C.ink : seen ? C.dim : C.faint
    }
    if (beamAt > 0) {
      const ph = P[beamAt]
      beam.setAttribute("d", `M0 0 Q ${ph.x * 0.2 - 140} ${ph.y * 0.55} ${ph.x} ${ph.y}`)
      beam.style.opacity = String(cur[beamAt])
      beam.setAttribute("stroke-dashoffset", String(-T * 30))
    }
    if (!reduce) kick()
  }

  return {
    setSlide(i: number) {
      slide = Math.max(0, Math.min(P.length - 1, i))
      kick()
    },
    destroy() {
      cancelAnimationFrame(raf)
      removeEventListener("resize", resize)
      svg.textContent = ""
    },
  }
}
