import React, { lazy, Suspense, useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  MessageSquare,
  CheckSquare,
  GitBranch,
  BookMarked,
  Activity,
  Users,
  LayoutGrid,
  Zap,
  ArrowRight,
  ChevronRight,
  Star,
} from "lucide-react";

// ─── Lazy-load the Globe (uses Three.js + d3-geo, loaded on demand) ─────────
const GlobeLazy = lazy(() =>
  import("@/components/landing/Globe").then((m) => ({ default: m.Globe })),
);

// ─── Route export (must stay exactly as-is) ─────────────────────────────────
export const Route = createFileRoute("/")({ component: LandingPage });

// ─── Scroll-reveal hook ──────────────────────────────────────────────────────
function useReveal() {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      el.style.opacity = "1";
      el.style.transform = "none";
      return;
    }
    el.style.opacity = "0";
    el.style.transform = "translateY(28px)";
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.transition = "opacity 0.75s cubic-bezier(0.16,1,0.3,1), transform 0.75s cubic-bezier(0.16,1,0.3,1)";
          el.style.opacity = "1";
          el.style.transform = "none";
          obs.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref as React.RefObject<HTMLElement>;
}

// ─── Root page ───────────────────────────────────────────────────────────────
function LandingPage() {
  return (
    <div
      className="min-h-screen selection:bg-zinc-500/30"
      style={{
        background: "oklch(0.08 0.004 265)",
        color: "oklch(0.96 0 0)",
        fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <Nav />
      <Hero />
      <WorkflowSteps />
      <FeaturesGrid />
      <ProductPreview />
      <Testimonials />
      <Pricing />
      <CtaSection />
      <Footer />
    </div>
  );
}

// ─── Logo ────────────────────────────────────────────────────────────────────
function Logo({ size = "text-base" }: { size?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="size-7 rounded-[7px] grid place-items-center"
        style={{
          background: "oklch(0.96 0 0)",
          boxShadow: "0 0 20px rgba(255,255,255,0.18), 0 0 40px rgba(255,255,255,0.06)",
        }}
      >
        <div className="size-3 rounded-[3px]" style={{ background: "oklch(0.08 0.004 265)" }} />
      </div>
      <span
        className={`${size} font-semibold tracking-tight`}
        style={{ color: "oklch(0.96 0 0)" }}
      >
        JiTe<sup className="text-[0.52em] ml-[1px] opacity-75">2</sup>
      </span>
    </div>
  );
}

// ─── Nav ─────────────────────────────────────────────────────────────────────
function Nav() {
  return (
    <nav
      className="fixed top-0 w-full z-50"
      style={{
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(8,8,12,0.75)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/">
          <Logo />
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium" style={{ color: "oklch(0.6 0.005 265)" }}>
          {[
            ["#product", "Product"],
            ["#method", "Method"],
            ["#solutions", "Solutions"],
            ["#pricing", "Pricing"],
          ].map(([href, label]) => (
            <a
              key={label}
              href={href}
              className="transition-colors duration-200"
              style={{ color: "oklch(0.55 0.005 265)" }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "oklch(0.96 0 0)")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "oklch(0.55 0.005 265)")}
            >
              {label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/auth"
            search={{ mode: "signin" } as never}
            className="hidden sm:inline text-sm font-medium px-3 py-2 rounded transition-colors duration-200"
            style={{ color: "oklch(0.55 0.005 265)" }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "oklch(0.96 0 0)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "oklch(0.55 0.005 265)")}
          >
            Sign in
          </Link>
          <Link
            to="/auth"
            search={{ mode: "signup" } as never}
            className="text-sm font-medium px-4 py-2 rounded-md transition-colors duration-200"
            style={{
              background: "oklch(0.96 0 0)",
              color: "oklch(0.08 0.004 265)",
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.background = "#ffffff")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.background = "oklch(0.96 0 0)")}
          >
            Start Building
          </Link>
        </div>
      </div>
    </nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  const leftRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = leftRef.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    el.style.opacity = "0";
    el.style.transform = "translateY(32px)";
    const raf = requestAnimationFrame(() => {
      el.style.transition = "opacity 1s cubic-bezier(0.16,1,0.3,1), transform 1s cubic-bezier(0.16,1,0.3,1)";
      el.style.opacity = "1";
      el.style.transform = "none";
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section
      id="product"
      className="relative min-h-screen flex items-center overflow-hidden pt-16"
    >
      {/* Radial glow background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(148,163,184,0.055) 0%, transparent 70%)",
        }}
      />
      {/* Grid texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="max-w-7xl mx-auto px-6 w-full py-20 lg:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center min-h-[calc(100vh-4rem)]">
          {/* Left — copy */}
          <div ref={leftRef} className="flex flex-col items-start">
            {/* Badge */}
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-medium tracking-wider uppercase mb-8"
              style={{
                background: "oklch(0.11 0.005 265)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "oklch(0.55 0.005 265)",
              }}
            >
              <span
                className="size-1.5 rounded-full"
                style={{
                  background: "#34d399",
                  boxShadow: "0 0 8px rgba(52,211,153,0.7)",
                }}
              />
              Early Access · Workspaces opening now
            </div>

            {/* Headline */}
            <h1
              className="text-5xl sm:text-6xl xl:text-7xl font-semibold tracking-tight leading-[1.04] mb-6"
              style={{ color: "oklch(0.96 0 0)" }}
            >
              Where conversations
              <br />
              <span style={{ color: "oklch(0.48 0.005 265)" }}>become execution.</span>
            </h1>

            {/* Subtext */}
            <p
              className="text-lg leading-relaxed max-w-[52ch] mb-10"
              style={{ color: "oklch(0.55 0.005 265)" }}
            >
              JiTe² unifies chat, decisions, tasks and progress in one cinematic workspace. No tool
              fragmentation.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4">
              <Link
                to="/auth"
                search={{ mode: "signup" } as never}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md text-sm font-medium transition-all duration-200 active:scale-[0.97]"
                style={{ background: "oklch(0.96 0 0)", color: "oklch(0.08 0.004 265)" }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.background = "#ffffff")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.background = "oklch(0.96 0 0)")}
              >
                Start Building <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signin" } as never}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md text-sm font-medium transition-colors duration-200"
                style={{
                  background: "oklch(0.11 0.005 265)",
                  color: "oklch(0.72 0 0)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.background = "oklch(0.145 0.005 265)";
                  el.style.color = "oklch(0.96 0 0)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.background = "oklch(0.11 0.005 265)";
                  el.style.color = "oklch(0.72 0 0)";
                }}
              >
                Sign in
              </Link>
            </div>

            {/* Social proof strip */}
            <div className="mt-12 flex items-center gap-5">
              {/* Avatar stack with real-looking faces */}
              <div className="flex -space-x-3">
                {[
                  {
                    bg: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                    initials: "S",
                    title: "Sarah · Eng Lead",
                  },
                  {
                    bg: "linear-gradient(135deg, #0891b2 0%, #0e7490 100%)",
                    initials: "M",
                    title: "Marcus · Founder",
                  },
                  {
                    bg: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                    initials: "P",
                    title: "Priya · Designer",
                  },
                  {
                    bg: "linear-gradient(135deg, #d97706 0%, #b45309 100%)",
                    initials: "D",
                    title: "Diego · PM",
                  },
                  {
                    bg: "linear-gradient(135deg, #db2777 0%, #be185d 100%)",
                    initials: "L",
                    title: "Lena · CTO",
                  },
                ].map((a, i) => (
                  <div
                    key={i}
                    title={a.title}
                    className="size-9 rounded-full ring-[2.5px] ring-black grid place-items-center text-[13px] font-bold text-white shrink-0 select-none"
                    style={{ background: a.bg, zIndex: 5 - i }}
                  >
                    {a.initials}
                  </div>
                ))}
                {/* +N badge */}
                <div
                  className="size-9 rounded-full ring-[2.5px] ring-black grid place-items-center text-[11px] font-bold shrink-0"
                  style={{
                    background: "oklch(0.16 0.005 265)",
                    color: "oklch(0.60 0 0)",
                    zIndex: 0,
                  }}
                >
                  +195
                </div>
              </div>

              {/* Rating + text */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="size-3.5 fill-amber-400 text-amber-400" />
                  ))}
                  <span
                    className="text-xs font-semibold ml-1"
                    style={{ color: "oklch(0.72 0 0)" }}
                  >
                    5.0
                  </span>
                </div>
                <p className="text-xs leading-tight" style={{ color: "oklch(0.42 0.005 265)" }}>
                  <span style={{ color: "oklch(0.62 0 0)" }} className="font-medium">
                    200+ teams
                  </span>{" "}
                  already building on JiTe²
                </p>
              </div>
            </div>
          </div>

          {/* Right — Globe */}
          <div className="relative hidden lg:flex items-center justify-center">
            {/* Outer glow rings */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse 70% 70% at 50% 50%, rgba(52,211,153,0.04) 0%, transparent 65%)",
              }}
            />

            {/* Globe container */}
            <div
              className="relative"
              style={{ width: "520px", height: "520px" }}
            >
              {/* Subtle ring behind globe */}
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  border: "1px solid rgba(255,255,255,0.04)",
                  boxShadow:
                    "0 0 80px rgba(52,211,153,0.06), 0 0 160px rgba(52,211,153,0.03)",
                }}
              />

              <Suspense
                fallback={
                  <div
                    className="w-full h-full rounded-full flex items-center justify-center"
                    style={{ background: "oklch(0.10 0.005 265)" }}
                  >
                    <div
                      className="size-8 rounded-full border-2 animate-spin"
                      style={{
                        borderColor: "rgba(52,211,153,0.3)",
                        borderTopColor: "#34d399",
                      }}
                    />
                  </div>
                }
              >
                <GlobeLazy
                  speed={1.4}
                  smoothing={8}
                  dotColor="#6b7280"
                  dotSize={3}
                  dotDensity={7}
                  scale={8}
                  stopOnHover={true}
                  direction="left"
                  initialLat={20}
                  initialLng={15}
                  oceanColor="#08080c"
                  outlineColor="#2a2a38"
                  outlineWidth={1}
                  graticuleColor="#141420"
                  showGrid={true}
                  dragSpeed={4}
                  detail={5}
                  markers={[
                    { lat: 40.71, lng: -74.0 },   // New York
                    { lat: 51.51, lng: -0.12 },    // London
                    { lat: 35.68, lng: 139.69 },   // Tokyo
                    { lat: 28.61, lng: 77.21 },    // Delhi
                    { lat: -33.87, lng: 151.21 },  // Sydney
                    { lat: 48.85, lng: 2.35 },     // Paris
                    { lat: 1.35, lng: 103.82 },    // Singapore
                    { lat: -23.55, lng: -46.63 },  // São Paulo
                    { lat: 55.75, lng: 37.62 },    // Moscow
                    { lat: 37.77, lng: -122.42 },  // San Francisco
                  ]}
                  markerColor="#34d399"
                  markerSize={42}
                  style={{ width: "100%", height: "100%" }}
                />
              </Suspense>

              {/* Subtle bottom fade so globe bleeds into page */}
              <div
                className="absolute bottom-0 inset-x-0 h-24 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to top, oklch(0.08 0.004 265) 0%, transparent 100%)",
                }}
              />
            </div>

            {/* Floating stat pills */}
            <div
              className="absolute top-16 -left-4 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium"
              style={{
                background: "oklch(0.12 0.005 265)",
                border: "1px solid rgba(52,211,153,0.2)",
                color: "oklch(0.72 0 0)",
                boxShadow: "0 0 20px rgba(52,211,153,0.08)",
              }}
            >
              <span
                className="size-2 rounded-full"
                style={{ background: "#34d399", boxShadow: "0 0 6px rgba(52,211,153,0.8)" }}
              />
              200+ teams live
            </div>

            <div
              className="absolute bottom-28 -right-2 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium"
              style={{
                background: "oklch(0.12 0.005 265)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "oklch(0.72 0 0)",
              }}
            >
              <span
                className="size-2 rounded-full"
                style={{ background: "#818cf8", boxShadow: "0 0 6px rgba(129,140,248,0.7)" }}
              />
              Real-time sync
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
      `}</style>
    </section>
  );
}

// ─── Workflow Steps ──────────────────────────────────────────────────────────
const STEPS = [
  {
    n: "01",
    t: "Talk",
    icon: <MessageSquare className="size-5" />,
    d: "Start a discussion in a project room. Every message is indexed and searchable.",
  },
  {
    n: "02",
    t: "Decide",
    icon: <BookMarked className="size-5" />,
    d: "Pin critical decisions to the ledger. Nothing gets buried in chat ever again.",
  },
  {
    n: "03",
    t: "Convert",
    icon: <GitBranch className="size-5" />,
    d: "Turn any message into a structured task with a single keystroke. Context carries over.",
  },
  {
    n: "04",
    t: "Execute",
    icon: <CheckSquare className="size-5" />,
    d: "Track progress on boards and activity feeds. Everyone knows the current state.",
  },
  {
    n: "05",
    t: "Ship",
    icon: <Zap className="size-5" />,
    d: "Close out work with a full audit trail from first word to shipped feature.",
  },
];

function WorkflowSteps() {
  const ref = useReveal();
  return (
    <section id="method" className="py-32 px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-16">
          <div className="text-[10px] font-mono uppercase tracking-widest mb-3" style={{ color: "oklch(0.42 0.005 265)" }}>
            The Method
          </div>
          <h2
            className="text-4xl md:text-5xl font-semibold tracking-tight"
            style={{ color: "oklch(0.96 0 0)" }}
          >
            Five steps from idea to shipped.
          </h2>
        </div>

        <div
          ref={ref as React.RefObject<HTMLDivElement>}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
        >
          {STEPS.map((s, i) => (
            <div
              key={s.n}
              className="relative p-6 rounded-2xl flex flex-col gap-4 group transition-all duration-300"
              style={{
                background: "oklch(0.11 0.005 265)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.border = "1px solid rgba(255,255,255,0.10)";
                (e.currentTarget as HTMLDivElement).style.background = "oklch(0.13 0.005 265)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.border = "1px solid rgba(255,255,255,0.06)";
                (e.currentTarget as HTMLDivElement).style.background = "oklch(0.11 0.005 265)";
              }}
            >
              <span
                className="text-[10px] font-mono tabular-nums"
                style={{ color: "oklch(0.35 0.005 265)" }}
              >
                {s.n}
              </span>
              <div
                className="size-10 rounded-lg flex items-center justify-center"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  color: "oklch(0.65 0 0)",
                }}
              >
                {s.icon}
              </div>
              <div>
                <h3
                  className="text-sm font-semibold mb-1.5"
                  style={{ color: "oklch(0.92 0 0)" }}
                >
                  {s.t}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: "oklch(0.48 0.005 265)" }}>
                  {s.d}
                </p>
              </div>
              {/* Connector arrow (all but last) */}
              {i < STEPS.length - 1 && (
                <ChevronRight
                  className="absolute -right-2 top-1/2 -translate-y-1/2 size-4 hidden lg:block z-10"
                  style={{ color: "oklch(0.28 0.005 265)" }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Features Grid ────────────────────────────────────────────────────────────
const FEATURES = [
  {
    icon: <MessageSquare className="size-5" />,
    title: "Chat to Task",
    desc: "Convert any discussion into a structured task. Context is preserved automatically so nothing falls through the cracks.",
  },
  {
    icon: <LayoutGrid className="size-5" />,
    title: "Project Rooms",
    desc: "Compartmentalized spaces for each stream of work. Every project room stays clean and focused.",
  },
  {
    icon: <CheckSquare className="size-5" />,
    title: "Kanban Board",
    desc: "High-density boards engineered for speed. Drag, drop, and update statuses without friction.",
  },
  {
    icon: <BookMarked className="size-5" />,
    title: "Decision Logs",
    desc: "Never lose track of why a choice was made. Pin critical decisions permanently to the ledger.",
  },
  {
    icon: <Activity className="size-5" />,
    title: "Activity Timeline",
    desc: "A cinematic scroll of every change, comment, and shipped task across the workspace.",
  },
  {
    icon: <Users className="size-5" />,
    title: "Real-time Collaboration",
    desc: "Presence indicators, live cursors and instant updates. Everyone is always in sync.",
  },
];

function FeaturesGrid() {
  const ref = useReveal();
  return (
    <section
      id="solutions"
      className="py-32 px-6"
      style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-16">
          <div>
            <div
              className="text-[10px] font-mono uppercase tracking-widest mb-3"
              style={{ color: "oklch(0.42 0.005 265)" }}
            >
              Capabilities
            </div>
            <h2
              className="text-4xl md:text-5xl font-semibold tracking-tight"
              style={{ color: "oklch(0.96 0 0)" }}
            >
              Engineered for focus.
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed" style={{ color: "oklch(0.48 0.005 265)" }}>
            JiTe² removes the friction between identifying a problem and tracking its resolution.
          </p>
        </div>

        <div
          ref={ref as React.RefObject<HTMLDivElement>}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="p-7 rounded-2xl flex flex-col gap-5 transition-all duration-300 cursor-default"
              style={{
                background: "oklch(0.11 0.005 265)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.border = "1px solid rgba(255,255,255,0.11)";
                el.style.background = "oklch(0.13 0.005 265)";
                el.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.border = "1px solid rgba(255,255,255,0.06)";
                el.style.background = "oklch(0.11 0.005 265)";
                el.style.transform = "none";
              }}
            >
              <div
                className="size-10 rounded-lg flex items-center justify-center"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  color: "oklch(0.65 0 0)",
                }}
              >
                {f.icon}
              </div>
              <div>
                <h3
                  className="text-base font-semibold mb-2"
                  style={{ color: "oklch(0.92 0 0)" }}
                >
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "oklch(0.48 0.005 265)" }}>
                  {f.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Product Preview (mock UI) ────────────────────────────────────────────────
function ProductPreview() {
  const ref = useReveal();
  return (
    <section
      className="py-32 px-6"
      style={{
        borderTop: "1px solid rgba(255,255,255,0.05)",
        background: "oklch(0.085 0.004 265)",
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div
            className="text-[10px] font-mono uppercase tracking-widest mb-3"
            style={{ color: "oklch(0.42 0.005 265)" }}
          >
            Product
          </div>
          <h2
            className="text-4xl md:text-5xl font-semibold tracking-tight"
            style={{ color: "oklch(0.96 0 0)" }}
          >
            One cinematic workspace.
          </h2>
        </div>

        {/* 3D-tilted mock UI */}
        <div
          ref={ref as React.RefObject<HTMLDivElement>}
          className="relative max-w-5xl mx-auto"
          style={{ perspective: "1400px" }}
        >
          {/* Glow halos behind the card */}
          <div
            className="absolute -top-20 left-1/4 size-96 rounded-full pointer-events-none"
            style={{ background: "rgba(148,163,184,0.05)", filter: "blur(100px)" }}
          />
          <div
            className="absolute -bottom-20 right-1/4 size-96 rounded-full pointer-events-none"
            style={{ background: "rgba(148,163,184,0.04)", filter: "blur(100px)" }}
          />

          {/* Mock workspace */}
          <div
            className="rounded-2xl overflow-hidden shadow-[0_48px_120px_rgba(0,0,0,0.8)] transition-transform duration-700"
            style={{
              border: "1px solid rgba(255,255,255,0.08)",
              transform: "rotateX(10deg) rotateY(-6deg) rotateZ(1deg)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.transform =
                "rotateX(4deg) rotateY(-2deg) rotateZ(0deg)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.transform =
                "rotateX(10deg) rotateY(-6deg) rotateZ(1deg)";
            }}
          >
            {/* Window chrome */}
            <div
              className="flex items-center gap-2 px-5 py-3"
              style={{
                background: "oklch(0.10 0.005 265)",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div className="size-3 rounded-full" style={{ background: "#ff5f57" }} />
              <div className="size-3 rounded-full" style={{ background: "#febc2e" }} />
              <div className="size-3 rounded-full" style={{ background: "#28c840" }} />
              <div
                className="ml-4 flex-1 h-5 rounded-md max-w-xs"
                style={{ background: "rgba(255,255,255,0.04)" }}
              />
            </div>

            {/* App body */}
            <div
              className="grid min-h-[480px]"
              style={{
                background: "oklch(0.09 0.004 265)",
                gridTemplateColumns: "220px 1fr 280px",
              }}
            >
              {/* Sidebar */}
              <div
                className="flex flex-col p-4 gap-3"
                style={{ borderRight: "1px solid rgba(255,255,255,0.05)" }}
              >
                <div className="mb-2">
                  <Logo size="text-sm" />
                </div>
                <div
                  className="text-[9px] font-mono uppercase tracking-widest px-2 mb-1"
                  style={{ color: "oklch(0.35 0.005 265)" }}
                >
                  Workspace
                </div>
                {["core-engine", "design-system", "infra-2024", "marketing"].map((r, i) => (
                  <div
                    key={r}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs"
                    style={{
                      background: i === 0 ? "rgba(255,255,255,0.07)" : "transparent",
                      color: i === 0 ? "oklch(0.92 0 0)" : "oklch(0.45 0.005 265)",
                    }}
                  >
                    <div
                      className="size-1.5 rounded-full"
                      style={{
                        background:
                          i === 0 ? "#34d399" : i === 2 ? "#fbbf24" : "rgba(255,255,255,0.2)",
                      }}
                    />
                    #{r}
                  </div>
                ))}
                <div
                  className="mt-4 text-[9px] font-mono uppercase tracking-widest px-2 mb-1"
                  style={{ color: "oklch(0.35 0.005 265)" }}
                >
                  Views
                </div>
                {["Board", "Timeline", "Decisions"].map((v) => (
                  <div
                    key={v}
                    className="px-2 py-1.5 rounded-md text-xs"
                    style={{ color: "oklch(0.45 0.005 265)" }}
                  >
                    {v}
                  </div>
                ))}
              </div>

              {/* Chat */}
              <div
                className="flex flex-col p-6 gap-5"
                style={{ borderRight: "1px solid rgba(255,255,255,0.05)" }}
              >
                <div
                  className="text-[10px] font-mono uppercase tracking-widest"
                  style={{ color: "oklch(0.35 0.005 265)" }}
                >
                  #core-engine · 14 online
                </div>

                {[
                  { user: "Sarah C.", msg: "API endpoints need a refactor before Q3 release.", time: "2m" },
                  { user: "Marcus V.", msg: "Agreed. I'll create the task now. Everyone please note the scope.", time: "1m", highlight: true },
                  { user: "Priya R.", msg: "On it — I'll also update the decision log once we confirm scope.", time: "just now" },
                ].map((m) => (
                  <div
                    key={m.user}
                    className="flex gap-3 relative"
                  >
                    {m.highlight && (
                      <div
                        className="absolute -inset-2 rounded-lg"
                        style={{
                          background: "rgba(255,255,255,0.03)",
                          border: "1px solid rgba(255,255,255,0.06)",
                        }}
                      />
                    )}
                    <div
                      className="size-7 shrink-0 rounded-full relative z-10"
                      style={{
                        background: "linear-gradient(135deg, oklch(0.25 0.005 265), oklch(0.14 0.005 265))",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }}
                    />
                    <div className="relative z-10 min-w-0">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-xs font-medium" style={{ color: "oklch(0.85 0 0)" }}>
                          {m.user}
                        </span>
                        <span className="text-[10px]" style={{ color: "oklch(0.35 0.005 265)" }}>
                          {m.time} ago
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: "oklch(0.55 0.005 265)" }}>
                        {m.msg}
                      </p>
                      {m.highlight && (
                        <div
                          className="mt-1.5 inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-widest"
                          style={{ color: "oklch(0.4 0.005 265)" }}
                        >
                          ⌘T · Convert to task
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                <div
                  className="mt-auto h-9 rounded-lg flex items-center px-3"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <span className="text-xs" style={{ color: "oklch(0.3 0.005 265)" }}>
                    Message #core-engine…
                  </span>
                </div>
              </div>

              {/* Kanban column */}
              <div className="p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div
                    className="text-[10px] font-mono uppercase tracking-widest"
                    style={{ color: "oklch(0.35 0.005 265)" }}
                  >
                    In Progress
                  </div>
                  <div
                    className="text-[10px] px-2 py-0.5 rounded-full"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      color: "oklch(0.45 0.005 265)",
                    }}
                  >
                    3
                  </div>
                </div>

                {[
                  { id: "042", tag: "Backend", title: "Refactor API endpoints", dot: "#34d399", due: "2d" },
                  { id: "043", tag: "Design", title: "Motion pass on room switcher", dot: "#fbbf24", due: "4d" },
                  { id: "044", tag: "Infra", title: "Migrate to edge runtime", dot: "#94a3b8", due: "7d" },
                ].map((card) => (
                  <div
                    key={card.id}
                    className="p-4 rounded-xl flex flex-col gap-3"
                    style={{
                      background: "oklch(0.11 0.005 265)",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="text-[9px] font-mono px-2 py-0.5 rounded"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          color: "oklch(0.48 0.005 265)",
                        }}
                      >
                        {card.tag}
                      </span>
                      <div
                        className="size-2 rounded-full"
                        style={{ background: card.dot, boxShadow: `0 0 6px ${card.dot}88` }}
                      />
                    </div>
                    <p className="text-xs font-medium" style={{ color: "oklch(0.88 0 0)" }}>
                      {card.title}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex -space-x-1.5">
                        {[0, 1].map((a) => (
                          <div
                            key={a}
                            className="size-5 rounded-full"
                            style={{
                              background: `linear-gradient(135deg, oklch(${0.3 + a * 0.1} 0.005 265), oklch(${0.18 + a * 0.06} 0.005 265))`,
                              border: "1.5px solid oklch(0.09 0.004 265)",
                            }}
                          />
                        ))}
                      </div>
                      <span className="text-[9px]" style={{ color: "oklch(0.38 0.005 265)" }}>
                        {card.due}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────
const TESTIMONIALS = [
  {
    quote:
      "JiTe² collapsed our stack from four tools to one. The chat-to-task flow alone saves us hours every single week.",
    name: "Lena Park",
    role: "Head of Engineering · Fjord Labs",
  },
  {
    quote:
      "It finally feels like our conversations actually lead somewhere. Decisions stop disappearing into the thread.",
    name: "Diego Alarcón",
    role: "Founder · Northwake Studio",
  },
  {
    quote:
      "The clearest workspace I've used in years. Fast, calm, and unmistakably premium. The team adopted it overnight.",
    name: "Priya Ramanathan",
    role: "Staff Engineer · Meridian",
  },
];

function Testimonials() {
  const ref = useReveal();
  return (
    <section
      className="py-32 px-6"
      style={{
        borderTop: "1px solid rgba(255,255,255,0.05)",
        background: "oklch(0.085 0.004 265)",
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-16">
          <div
            className="text-[10px] font-mono uppercase tracking-widest mb-3"
            style={{ color: "oklch(0.42 0.005 265)" }}
          >
            Signal
          </div>
          <h2
            className="text-4xl md:text-5xl font-semibold tracking-tight"
            style={{ color: "oklch(0.96 0 0)" }}
          >
            Trusted by teams who move fast.
          </h2>
        </div>

        <div
          ref={ref as React.RefObject<HTMLDivElement>}
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {TESTIMONIALS.map((t) => (
            <blockquote
              key={t.name}
              className="flex flex-col justify-between p-8 rounded-2xl"
              style={{
                background: "linear-gradient(145deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
                border: "1px solid rgba(255,255,255,0.07)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
              }}
            >
              <div className="flex gap-0.5 mb-5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="size-3.5 fill-zinc-500 text-zinc-500" />
                ))}
              </div>
              <p
                className="text-sm leading-relaxed flex-1 mb-8"
                style={{ color: "oklch(0.72 0 0)" }}
              >
                "{t.quote}"
              </p>
              <footer className="flex items-center gap-3">
                <div
                  className="size-9 rounded-full shrink-0"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.25 0.005 265), oklch(0.14 0.005 265))",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                />
                <div>
                  <div className="text-sm font-medium" style={{ color: "oklch(0.88 0 0)" }}>
                    {t.name}
                  </div>
                  <div className="text-xs" style={{ color: "oklch(0.42 0.005 265)" }}>
                    {t.role}
                  </div>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Pricing ─────────────────────────────────────────────────────────────────
const PLANS = [
  {
    name: "Free",
    price: "$0",
    sub: "For solo builders",
    features: ["1 workspace", "Up to 3 rooms", "Basic chat & tasks", "Community support"],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$12",
    sub: "per user / month",
    features: [
      "Unlimited rooms",
      "Full task boards & timelines",
      "AI summaries & action items",
      "Decision ledger",
    ],
    cta: "Start Pro trial",
    highlight: true,
  },
  {
    name: "Team",
    price: "$24",
    sub: "per user / month",
    features: ["Everything in Pro", "Advanced permissions", "SSO & audit logs", "Priority support"],
    cta: "Contact sales",
    highlight: false,
  },
];

function Pricing() {
  const ref = useReveal();
  return (
    <section
      id="pricing"
      className="py-32 px-6"
      style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div
            className="text-[10px] font-mono uppercase tracking-widest mb-3"
            style={{ color: "oklch(0.42 0.005 265)" }}
          >
            Pricing
          </div>
          <h2
            className="text-4xl md:text-5xl font-semibold tracking-tight mb-4"
            style={{ color: "oklch(0.96 0 0)" }}
          >
            Simple, honest pricing.
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "oklch(0.48 0.005 265)" }}>
            Start free. Upgrade when your team grows. Cancel any time.
          </p>
        </div>

        <div
          ref={ref as React.RefObject<HTMLDivElement>}
          className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto"
        >
          {PLANS.map((p) => (
            <div
              key={p.name}
              className="flex flex-col p-8 rounded-2xl"
              style={
                p.highlight
                  ? {
                      background: "oklch(0.96 0 0)",
                      border: "1px solid oklch(0.96 0 0)",
                      boxShadow: "0 0 60px rgba(255,255,255,0.08)",
                      color: "oklch(0.12 0 0)",
                    }
                  : {
                      background: "oklch(0.11 0.005 265)",
                      border: "1px solid rgba(255,255,255,0.07)",
                      color: "oklch(0.72 0 0)",
                    }
              }
            >
              <div
                className="text-[10px] font-mono uppercase tracking-widest mb-3"
                style={{ color: p.highlight ? "rgba(0,0,0,0.45)" : "oklch(0.42 0.005 265)" }}
              >
                {p.name}
              </div>
              <div className="flex items-baseline gap-1 mb-1">
                <span
                  className="text-4xl font-semibold tracking-tight"
                  style={{ color: p.highlight ? "oklch(0.1 0 0)" : "oklch(0.96 0 0)" }}
                >
                  {p.price}
                </span>
                {p.name !== "Free" && (
                  <span
                    className="text-xs"
                    style={{ color: p.highlight ? "rgba(0,0,0,0.4)" : "oklch(0.42 0.005 265)" }}
                  >
                    / mo
                  </span>
                )}
              </div>
              <div
                className="text-xs mb-8"
                style={{ color: p.highlight ? "rgba(0,0,0,0.45)" : "oklch(0.4 0.005 265)" }}
              >
                {p.sub}
              </div>

              <ul className="flex-1 space-y-3 mb-8">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <span
                      className="mt-1.5 size-1.5 rounded-full shrink-0"
                      style={{ background: p.highlight ? "rgba(0,0,0,0.5)" : "oklch(0.42 0.005 265)" }}
                    />
                    <span style={{ color: p.highlight ? "rgba(0,0,0,0.75)" : "oklch(0.55 0.005 265)" }}>
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                className="w-full py-3 rounded-md text-sm font-medium transition-all duration-200"
                style={
                  p.highlight
                    ? { background: "oklch(0.1 0 0)", color: "oklch(0.92 0 0)" }
                    : {
                        background: "rgba(255,255,255,0.06)",
                        color: "oklch(0.75 0 0)",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }
                }
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLButtonElement;
                  if (p.highlight) el.style.background = "oklch(0.18 0 0)";
                  else el.style.background = "rgba(255,255,255,0.1)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLButtonElement;
                  if (p.highlight) el.style.background = "oklch(0.1 0 0)";
                  else el.style.background = "rgba(255,255,255,0.06)";
                }}
              >
                {p.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CTA ─────────────────────────────────────────────────────────────────────
function CtaSection() {
  const ref = useReveal();
  return (
    <section
      className="py-36 px-6"
      style={{
        borderTop: "1px solid rgba(255,255,255,0.05)",
        background: "oklch(0.085 0.004 265)",
      }}
    >
      <div
        ref={ref as React.RefObject<HTMLDivElement>}
        className="max-w-3xl mx-auto text-center relative"
      >
        {/* Radial glow */}
        <div
          className="absolute inset-0 -z-10 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(148,163,184,0.07) 0%, transparent 70%)",
          }}
        />

        <div
          className="text-[10px] font-mono uppercase tracking-widest mb-5"
          style={{ color: "oklch(0.42 0.005 265)" }}
        >
          Get started
        </div>
        <h2
          className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.04] mb-6"
          style={{ color: "oklch(0.96 0 0)" }}
        >
          Build your team's OS.
        </h2>
        <p
          className="text-base leading-relaxed max-w-md mx-auto mb-12"
          style={{ color: "oklch(0.48 0.005 265)" }}
        >
          Start with a single room. Grow into a workspace your team actually wants to live in.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/auth"
            search={{ mode: "signup" } as never}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-md text-sm font-medium transition-all duration-200 active:scale-[0.97]"
            style={{ background: "oklch(0.96 0 0)", color: "oklch(0.08 0.004 265)" }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.background = "#ffffff")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.background = "oklch(0.96 0 0)")}
          >
            Start Building <ArrowRight className="size-4" />
          </Link>
          <button
            className="px-7 py-3.5 rounded-md text-sm font-medium transition-colors duration-200"
            style={{
              background: "oklch(0.11 0.005 265)",
              color: "oklch(0.65 0 0)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLButtonElement;
              el.style.background = "oklch(0.145 0.005 265)";
              el.style.color = "oklch(0.88 0 0)";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLButtonElement;
              el.style.background = "oklch(0.11 0.005 265)";
              el.style.color = "oklch(0.65 0 0)";
            }}
          >
            Book a demo
          </button>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer
      className="py-16 px-6"
      style={{
        borderTop: "1px solid rgba(255,255,255,0.05)",
        background: "oklch(0.08 0.004 265)",
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-14">
          {/* Brand */}
          <div className="max-w-[28ch]">
            <div className="mb-5">
              <Logo />
            </div>
            <p className="text-sm leading-relaxed" style={{ color: "oklch(0.4 0.005 265)" }}>
              Redefining technical collaboration for modern engineering teams, agencies, and
              independent builders.
            </p>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-10">
            {[
              {
                heading: "Platform",
                links: ["Changelog", "Integrations", "SDK"],
              },
              {
                heading: "Company",
                links: ["Vision", "Security", "Privacy"],
              },
              {
                heading: "Contact",
                links: ["Twitter", "GitHub", "Email"],
              },
            ].map((col) => (
              <div key={col.heading} className="flex flex-col gap-4">
                <span
                  className="text-[10px] font-bold uppercase tracking-widest"
                  style={{ color: "oklch(0.65 0 0)" }}
                >
                  {col.heading}
                </span>
                {col.links.map((l) => (
                  <a
                    key={l}
                    href="#"
                    className="text-sm transition-colors duration-200"
                    style={{ color: "oklch(0.4 0.005 265)" }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "oklch(0.85 0 0)")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "oklch(0.4 0.005 265)")}
                  >
                    {l}
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="pt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
          style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
        >
          <span
            className="text-[11px] font-mono"
            style={{ color: "oklch(0.32 0.005 265)" }}
          >
            © 2026 JiTe² Work OS · All rights reserved
          </span>
          <div className="flex gap-6 text-[11px] font-mono" style={{ color: "oklch(0.32 0.005 265)" }}>
            <span>Status: Operational</span>
            <span>v0.1.0-preview</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
