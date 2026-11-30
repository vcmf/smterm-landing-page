"use client"

import { useEffect, useRef, useState } from "react"
import { GITHUB, INSTALL_PS, INSTALL_SH, MAKER } from "@/components/minmux/data"
import { mountSystem, type SystemSlide } from "./system"
import "./solar.css"

const DOCS = `${GITHUB}/tree/main/docs`

/** One slide per planet, in order outwards from the sun. */
const SLIDES: (SystemSlide & { id: string })[] = [
  { id: "top", name: "minmux", moons: "none" },
  { id: "demo", name: "demo", moons: "demo" },
  { id: "notifications", name: "notifications", moons: "agents" },
  { id: "agents", name: "agents panel", moons: "subagents" },
  { id: "changes", name: "changes & diffs", moons: "files" },
  { id: "fleet", name: "fleet & PRs", moons: "prs" },
  { id: "phone", name: "phone remote", moons: "phone", beam: true },
  { id: "install", name: "install", moons: "none" },
]

const AGENTS = ["claude", "codex", "opencode"]

/** The agent name in the headline, typed out and erased in turn. */
function useTypedAgent() {
  const [text, setText] = useState(AGENTS[0])
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let w = 0
    let n = AGENTS[0].length
    let dir = 0
    let hold = 24
    const id = setInterval(() => {
      if (dir === 0) {
        if (--hold <= 0) dir = -1
      } else if (dir < 0) {
        if (--n <= 0) {
          w = (w + 1) % AGENTS.length
          dir = 1
        }
      } else if (++n >= AGENTS[w].length) {
        dir = 0
        hold = 24
      }
      setText(AGENTS[w].slice(0, n))
    }, 85)
    return () => clearInterval(id)
  }, [])
  return text
}

function Copy({ text }: { text: string }) {
  const [label, setLabel] = useState("copy")
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setLabel("copied")
    } catch {
      setLabel("select it")
    }
    setTimeout(() => setLabel("copy"), 1500)
  }
  return (
    <button type="button" onClick={copy}>
      {label}
    </button>
  )
}

function Cmd({ copy }: { copy?: boolean }) {
  return (
    <div className="ss-cmd">
      <b>$</b>
      <code>{INSTALL_SH}</code>
      {copy && <Copy text={INSTALL_SH} />}
    </div>
  )
}

function Kicker({ dot, children }: { dot?: string; children: React.ReactNode }) {
  return (
    <div className="ss-k">
      <i style={dot ? { background: dot } : undefined} />
      {children}
    </div>
  )
}

function Shot({ src, alt, pos }: { src: string; alt: string; pos?: string }) {
  return (
    <div className="ss-shot">
      <img src={src} alt={alt} style={pos ? { objectPosition: pos } : undefined} />
    </div>
  )
}

export function SolarLanding() {
  const svgRef = useRef<SVGSVGElement>(null)
  const deckRef = useRef<HTMLElement>(null)
  const vidRef = useRef<HTMLVideoElement>(null)
  const [slide, setSlide] = useState(0)
  /** Where a key press last sent the deck, so a second ↓ during the glide goes one further. */
  const target = useRef(0)
  const [still, setStill] = useState(false)
  const agent = useTypedAgent()

  const go = (i: number) => {
    target.current = Math.max(0, Math.min(SLIDES.length - 1, i))
    deckRef.current?.children[target.current]?.scrollIntoView({
      behavior: still ? "auto" : "smooth",
    })
  }

  useEffect(() => setStill(matchMedia("(prefers-reduced-motion: reduce)").matches), [])

  /** The planet under a point: the deck sits above the system and takes every pointer event
   *  (so wheel and swipe scroll it anywhere), and hit-tests the planets itself. */
  const planetAt = (x: number, y: number) => {
    const hit = document.elementsFromPoint(x, y).find((e) => e.closest("[data-planet]"))
    const p = hit?.closest("[data-planet]")?.getAttribute("data-planet")
    return p == null ? -1 : Number(p)
  }
  const onDeckClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".ss-tx")) return
    const i = planetAt(e.clientX, e.clientY)
    if (i >= 0) go(i)
  }
  const onDeckMove = (e: React.MouseEvent<HTMLElement>) => {
    const over = !(e.target as HTMLElement).closest(".ss-tx") && planetAt(e.clientX, e.clientY) >= 0
    e.currentTarget.style.cursor = over ? "pointer" : ""
  }

  // the system, and which slide is on screen
  useEffect(() => {
    const svg = svgRef.current
    const deck = deckRef.current
    if (!svg || !deck) return
    const sys = mountSystem(svg, SLIDES, "/media/icon.png")
    const sections = [...deck.children]
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es)
          if (e.isIntersecting) {
            const i = sections.indexOf(e.target)
            sys.setSlide(i)
            setSlide(i)
            target.current = i
          }
      },
      // the slide crossing the middle of the screen is the current one, however tall it is
      { root: deck, rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    )
    sections.forEach((s) => io.observe(s))
    return () => {
      io.disconnect()
      sys.destroy()
    }
  }, [])

  // the demo plays only while it's on screen
  useEffect(() => {
    const v = vidRef.current
    if (!v) return
    if (SLIDES[slide].id === "demo" && !still) v.play().catch(() => {})
    else v.pause()
  }, [slide, still])

  // arrows, page keys and space step through the slides
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t?.closest("input, textarea, video")) return
      // space still presses a focused button or link
      if (e.key === " " && t?.closest("button, a")) return
      const step =
        e.key === " "
          ? e.shiftKey
            ? -1
            : 1
          : ({ ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 } as Record<string, number>)[
              e.key
            ]
      if (!step) return
      e.preventDefault()
      go(target.current + step)
    }
    addEventListener("keydown", onKey)
    return () => removeEventListener("keydown", onKey)
  })

  return (
    <div className="ss">
      <svg ref={svgRef} className="ss-sys" aria-hidden="true" />

      <nav className="ss-nav-bar">
        <a className="ss-logo" href="#top">
          <img src="/media/icon.png" alt="" width={24} height={24} />
          minmux
        </a>
        <div className="ss-links">
          <a href={DOCS}>docs</a>
          <a href="/changelog">changelog</a>
        </div>
        <a className="ss-star" href={GITHUB}>
          <svg viewBox="-10 -10 20 20" width={28} height={28} aria-hidden="true">
            <ellipse
              rx={8.5}
              ry={3.6}
              fill="none"
              stroke="currentColor"
              strokeWidth={1}
              strokeDasharray="1.5 2"
              opacity={0.45}
            />
            <circle r={4} fill="#6b4a2b" />
            <circle r={1.8} fill="#d08c1c" cx={still ? 8.5 : 0}>
              {!still && (
                <animateMotion
                  dur="3.2s"
                  repeatCount="indefinite"
                  path="M8.5 0A8.5 3.6 0 1 1 -8.5 0A8.5 3.6 0 1 1 8.5 0"
                />
              )}
            </circle>
          </svg>
          star on github
        </a>
      </nav>
      <div className="ss-hint" style={{ opacity: slide === 0 ? 1 : 0 }}>
        scroll, press ↓, or click a planet
      </div>

      <main className="ss-deck" ref={deckRef} onClick={onDeckClick} onMouseMove={onDeckMove}>
        <section id="top" className="ss-slide">
          <div className="ss-tx">
            <Kicker>a terminal for agentic coding</Kicker>
            <h1 aria-label="You run Claude Code, Codex or OpenCode. You still read the code.">
              You run <span className="ss-ag">{agent || "​"}</span>.<br />
              You still read the code.
            </h1>
            <p>
              Run Claude Code, Codex and OpenCode in your own shell. minmux sits in the middle and
              keeps every repo, agent and pull request in orbit around you.
            </p>
            <Cmd copy />
            <div className="ss-meta">macOS · Linux · Windows (WSL) · MIT · no account</div>
          </div>
        </section>

        <section id="demo" className="ss-slide">
          <div className="ss-tx">
            <Kicker dot="var(--ss-green)">a working session, start to finish</Kicker>
            <h2>See it run.</h2>
            <div className="ss-vid">
              <video
                ref={vidRef}
                muted
                loop
                playsInline
                controls={still}
                preload="metadata"
                poster="/media/minmux-loop-poster.jpg"
                aria-label="minmux running: an agent needs input, the agents panel, a diff and the Fleet graph"
              >
                <source src="/media/minmux-loop.webm" type="video/webm" />
                <source src="/media/minmux-loop.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </section>

        <section id="notifications" className="ss-slide">
          <div className="ss-tx">
            <Kicker dot="var(--ss-amber)">status + notifications</Kicker>
            <h2>Know the second an agent needs you.</h2>
            <p>
              Its row turns amber, the bell counts it and a native notification takes you straight
              to the pane. Approve, and it&apos;s back to work.
            </p>
            <Shot
              src="/media/feat-needs-input.jpg"
              alt="A macOS desktop: minmux with an agent waiting for input, and its notification in the corner"
            />
          </div>
        </section>

        <section id="agents" className="ss-slide">
          <div className="ss-tx">
            <Kicker dot="var(--ss-green)">agents panel</Kicker>
            <h2>See what each one is doing.</h2>
            <p>
              Every session with its sub-agents, token count and the processes it started. Past
              sessions are there to search and resume.
            </p>
            <Shot
              src="/media/feat-agents-panel.jpg"
              alt="Agents panel with the animation session expanded: its sub-agents, tokens and two processes"
              pos="right center"
            />
          </div>
        </section>

        <section id="changes" className="ss-slide">
          <div className="ss-tx">
            <Kicker>folder + file tabs</Kicker>
            <h2>Read what changed.</h2>
            <p>
              Open the pane&apos;s folder as a tab beside the agent. It lists only the changed
              files; one click gives you the diff, and you can edit right there.
            </p>
            <Shot
              src="/media/feat-diff.jpg"
              alt="A file's diff in a tab beside the agent's terminal"
            />
          </div>
        </section>

        <section id="fleet" className="ss-slide">
          <div className="ss-tx">
            <Kicker dot="var(--ss-red)">fleet graph + PRs</Kicker>
            <h2>Every repo, PR and agent.</h2>
            <p>
              The Fleet graph draws each repo with its pull requests and the agents on them. Stacked
              PRs chain to the one they build on. Review and merge through your own gh.
            </p>
            <Shot
              src="/media/feat-fleet.jpg"
              alt="Fleet graph of a repo with its pull requests and agents"
            />
          </div>
        </section>

        <section id="phone" className="ss-slide">
          <div className="ss-tx">
            <Kicker dot="var(--ss-amber)">remote control over tailscale</Kicker>
            <h2>Answer from your phone.</h2>
            <p>
              Away from the desk, open minmux on your phone: who&apos;s waiting, the conversation,
              the command to approve. Only devices you approve get in, and nothing goes through a
              server of ours.
            </p>
            <Shot
              src="/media/feat-remote.jpg"
              alt="minmux on the desktop and a phone showing an approval card for a Codex command"
              pos="right top"
            />
          </div>
        </section>

        <section id="install" className="ss-slide">
          <div className="ss-tx">
            <Kicker>one line, then run your agents as usual</Kicker>
            <h2>Install minmux.</h2>
            <Cmd copy />
            <div className="ss-meta">Windows: {INSTALL_PS}</div>
            <div className="ss-prin">
              <div>
                <b>agents unmodified</b>claude, codex, opencode as you always run them
              </div>
              <div>
                <b>your shell</b>your rc files, ssh and keys
              </div>
              <div>
                <b>no account</b>no telemetry; PRs through your gh
              </div>
              <div>
                <b>fast</b>WebGL, about 0% CPU idle
              </div>
            </div>
            <div className="ss-foot">
              <span>minmux · MIT</span>
              <a href={GITHUB}>github</a>
              <a href={DOCS}>docs</a>
              <a href="/changelog">changelog</a>
              <span>
                made by <a href={MAKER.url}>{MAKER.name}</a>
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
