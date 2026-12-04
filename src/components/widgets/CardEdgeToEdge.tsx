import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
interface ScrollProgressResult {
  progress: number
  percent: number
  hasOverflow: boolean
  atTop: boolean
  atBottom: boolean
}

function computeScrollProgress(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
): ScrollProgressResult {
  const maxScroll = Math.max(0, scrollHeight - clientHeight)
  if (maxScroll <= 1) {
    return { progress: 1, percent: 100, hasOverflow: false, atTop: true, atBottom: true }
  }
  const clamped = Math.min(maxScroll, Math.max(0, scrollTop))
  const progress = clamped / maxScroll
  return {
    progress,
    percent: Math.round(progress * 100),
    hasOverflow: true,
    atTop: clamped <= 2,
    atBottom: maxScroll - clamped <= 2,
  }
}

function computeCardTilt(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxDeg: number,
): { rotateX: number; rotateY: number; mxPct: number; myPct: number } {
  const w = Math.max(1, rect.width)
  const h = Math.max(1, rect.height)
  const nx = Math.min(1, Math.max(0, (clientX - rect.left) / w))
  const ny = Math.min(1, Math.max(0, (clientY - rect.top) / h))
  return {
    rotateX: Number(((0.5 - ny) * maxDeg * 2).toFixed(2)),
    rotateY: Number(((nx - 0.5) * maxDeg * 2).toFixed(2)),
    mxPct: Number((nx * 100).toFixed(1)),
    myPct: Number((ny * 100).toFixed(1)),
  }
}

export interface CardEdgeToEdgeProps {
  onAccept?: () => void
  onDecline?: () => void
}

export function CardEdgeToEdge({ onAccept, onDecline }: CardEdgeToEdgeProps = {}) {
  const [decision, setDecision] = useState<"accepted" | "declined" | null>(null)
  const [scrollState, setScrollState] = useState<ScrollProgressResult>({
    progress: 0,
    percent: 0,
    hasOverflow: true,
    atTop: true,
    atBottom: false,
  })
  const shellRef = useRef<HTMLDivElement | null>(null)
  const scrollBoxRef = useRef<HTMLDivElement | null>(null)
  const reducedMotionRef = useRef(false)

  const syncScrollProgress = useCallback(() => {
    const el = scrollBoxRef.current
    if (!el) return
    setScrollState(computeScrollProgress(el.scrollTop, el.scrollHeight, el.clientHeight))
  }, [])

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    syncScrollProgress()
  }, [syncScrollProgress])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotionRef.current) return
    const shell = shellRef.current
    if (!shell) return
    const rect = shell.getBoundingClientRect()
    const tilt = computeCardTilt(e.clientX, e.clientY, rect, 4.5)
    shell.style.setProperty("--terms-rx", `${tilt.rotateX}deg`)
    shell.style.setProperty("--terms-ry", `${tilt.rotateY}deg`)
    shell.style.setProperty("--terms-mx", `${tilt.mxPct}%`)
    shell.style.setProperty("--terms-my", `${tilt.myPct}%`)
  }, [])

  const handleMouseLeave = useCallback(() => {
    const shell = shellRef.current
    if (!shell) return
    shell.style.setProperty("--terms-rx", "0deg")
    shell.style.setProperty("--terms-ry", "0deg")
    shell.style.setProperty("--terms-mx", "50%")
    shell.style.setProperty("--terms-my", "22%")
  }, [])

  return (
    <div
      ref={shellRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="terms-card-shell mx-auto w-full max-w-md"
    >
      <Card
        className="terms-glass-card w-full"
        data-testid="card-edge-to-edge"
      >
        <span className="terms-card-beam pointer-events-none" aria-hidden="true" />
        <span className="terms-card-spotlight pointer-events-none" aria-hidden="true" />

        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Terms of Service (Test Site Rant)</CardTitle>
            {decision && (
              <span
                data-testid="terms-decision-badge"
                className={`text-[11px] font-semibold tabular-nums ${
                  decision === "accepted" ? "text-[#ff5c8a]" : "text-[#c4b1be]"
                }`}
              >
                {decision === "accepted" ? "Accepted" : "Declined"}
              </span>
            )}
          </div>
          <CardDescription>
            Please read this absurdly long test-site disclaimer and solo-dev rant before entering Fluid Flow.
          </CardDescription>
          <div className="font-mono-tech flex items-center justify-between pt-1 text-[11px] text-[#d8c7d4] black:text-neutral-400">
            <span>Clauses 1–8 · Test Sandbox Notice</span>
            <span data-testid="terms-scroll-percent" className="text-[#ff6b98] black:text-emerald-400 font-medium">
              {scrollState.percent}% read
            </span>
          </div>
        </CardHeader>

        <CardContent className="-mb-(--card-spacing)">
          <div className="relative -mx-(--card-spacing) border-t border-[#3b1646]/70 bg-[#050309]/45 black:border-white/10 black:bg-black/55">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] origin-left bg-gradient-to-r from-[#c01245] via-[#ff1f5a] to-[#f6e2e8] black:from-emerald-600 black:via-emerald-400 black:to-white transition-transform duration-100 ease-out"
              style={{ transform: `scaleX(${Math.max(0.06, scrollState.progress)})` }}
            />
            <div
              ref={scrollBoxRef}
              onScroll={syncScrollProgress}
              data-at-top={scrollState.atTop ? "true" : "false"}
              data-at-bottom={scrollState.atBottom ? "true" : "false"}
              className="terms-scroll-area max-h-52 space-y-4 overflow-y-auto px-(--card-spacing) py-4 text-sm leading-relaxed text-neutral-300"
            >
              <p className="transition-colors duration-150 hover:text-neutral-100">
                <strong className="text-white">1. THIS IS 100% A TEST SITE:</strong>{" "}
                First and foremost, let us get one thing crystal clear before you click
                a single glowing emerald button: this entire website is a live test
                build, a sandbox prototype, and an active experiment. Nothing you type
                into the waitlist box is saved to a secret server, no newsletters are
                going to flood your inbox, and no actual subscriptions exist here. If
                you enter your email at the bottom of the page, it literally just checks
                whether you typed an &ldquo;@&rdquo; symbol and pats you on the back.
              </p>
              <p className="transition-colors duration-150 hover:text-neutral-100">
                <strong className="text-white">2. WHY DOES THIS SITE EVEN EXIST?</strong>{" "}
                Fluid Flow started as a simple idea: one single place to check game
                reviews without wading through ten paragraphs of sponsored filler just
                to find out if a game is actually fun. Every title gets rated on three
                things that actually matter (Story, Graphics, and Action) and receives one
                brutally honest verdict: <span className="text-emerald-300 font-semibold">Perfect</span>,{" "}
                <span className="text-neutral-200 font-semibold">Okish</span>, or{" "}
                <span className="text-neutral-400 font-semibold">Time Waste</span>. That should have been
                easy to build, right? Wrong.
              </p>
              <p className="transition-colors duration-150 hover:text-neutral-100">
                <strong className="text-white">3. THE 3:00 AM UI &amp; ANIMATION RANT:</strong>{" "}
                Do you have any idea how many hours went into making tiny details on this
                test site behave? Look at the background behind this popup: those stars
                are drifting upward in a custom parallax loop just so the page feels
                alive. Look at the dashboard header: those three little window dots are
                bouncing in place on a staggered cubic-bezier spring curve, and on
                mobile screens they double as an interactive drawer trigger because
                regular hamburger menus were apparently too boring.
              </p>
              <p className="transition-colors duration-150 hover:text-neutral-100">
                <strong className="text-white">4. THE WATER JARS &amp; 3D PIE CHART MADNESS:</strong>{" "}
                Normal review sites use flat horizontal bars. Not here. On this site we
                have glass jars that pour and slosh emerald liquid with scroll-reactive
                light glints, right next to a custom-projected isometric 3D pie chart
                that extrudes cylinder walls in real time without a heavy 3D engine.
                Every time you switch a sidebar tab in the dashboard, the jars re-pour
                and the numbers count up from scratch. Why? Because we wanted it to look
                cool.
              </p>
              <p className="transition-colors duration-150 hover:text-neutral-100">
                <strong className="text-white">5. THE MOUSE TRACKER &amp; Z-INDEX WARFARE:</strong>{" "}
                As you move your cursor around the page, an ambient emerald spotlight
                follows you across the void, until it hits a dark obsidian card panel,
                where it politely hides behind the surface layer so it does not wash out
                the text. Getting CSS stacking contexts, backdrop blurs, and radial
                gradients to cooperate across desktop and mobile took enough coffee to
                power a small data center.
              </p>
              <p className="transition-colors duration-150 hover:text-neutral-100">
                <strong className="text-white">6. DYNAMIC ISLAND &amp; SHINING TEXT:</strong>{" "}
                Up top, there is an expanding Dynamic Island search bar that filters
                games by title, verdict, or recommendation on the fly, plus an Intro
                pill you can literally drag left-to-right to unlock a whole second rant
                screen with animated canvas waves. Even the Intro text has a custom
                ping-pong metallic shine animation tuned to sweep back and forth at
                exactly seven seconds.
              </p>
              <p className="transition-colors duration-150 hover:text-neutral-100">
                <strong className="text-white">7. ZERO DATA COLLECTION &amp; ZERO WARRANTIES:</strong>{" "}
                Because this is a test site, all game scores, match percentages, and
                curated metrics shown on screen are demonstration data crafted to
                showcase the interface. By clicking Accept (or Decline, since both
                buttons close this popup so you can explore the site anyway), you
                acknowledge that this is a test environment built for fun, visual craft,
                and experimentation.
              </p>
              <p className="transition-colors duration-150 hover:text-neutral-100">
                <strong className="text-white">8. FINAL CLAUSE:</strong>{" "}
                If you actually scrolled all the way to the bottom of this massive wall
                of text inside a compact scroll box, you officially have more
                patience than the developer who wrote it. Enjoy exploring the Fluid Flow
                test site, click every button, drag the Intro pill, test the mobile
                menu dots, and may your next game always be a Perfect 9.5/10 instead of
                a Time Waste.
              </p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="justify-between gap-3">
          <span className="text-[11px] text-neutral-400 hidden sm:inline">
            Esc or click outside to close
          </span>
          <div className="ml-auto flex items-center gap-2.5">
            <Button
              variant="outline"
              data-testid="terms-decline-btn"
              onClick={() => {
                setDecision("declined")
                onDecline?.()
              }}
            >
              Decline
            </Button>
            <Button
              data-testid="terms-accept-btn"
              onClick={() => {
                setDecision("accepted")
                onAccept?.()
              }}
            >
              Accept
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
