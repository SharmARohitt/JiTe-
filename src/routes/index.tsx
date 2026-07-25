import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  return (
    <div
      className="min-h-screen bg-background text-zinc-300 selection:bg-zinc-500/30"
      style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif" }}
    >
      <Nav />
      <Hero />
      <Features />
      <Workflow />
      <Audiences />
      <Testimonials />
      <Pricing />
      <CTA />
      <Footer />
    </div>
  );
}

function Logo({ size = "text-base" }: { size?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="size-6 bg-zinc-100 rounded-[6px] grid place-items-center shadow-[0_0_16px_rgba(255,255,255,0.15)]">
        <div className="size-2.5 bg-black rounded-[2px]" />
      </div>
      <span className={`${size} text-zinc-100 font-semibold tracking-tight`}>
        JiTe<sup className="text-[0.55em] ml-0.5 opacity-80">2</sup>
      </span>
    </div>
  );
}

function Nav() {
  return (
    <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-background/70 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Logo />
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
          <a href="#product" className="hover:text-zinc-100 transition-colors">
            Product
          </a>
          <a href="#method" className="hover:text-zinc-100 transition-colors">
            Method
          </a>
          <a href="#audience" className="hover:text-zinc-100 transition-colors">
            Solutions
          </a>
          <a href="#pricing" className="hover:text-zinc-100 transition-colors">
            Pricing
          </a>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/auth"
            className="hidden sm:inline text-sm font-medium text-zinc-400 px-3 py-2 hover:text-zinc-100 transition-colors"
          >
            Sign in
          </a>
          <a
            href="/auth?mode=signup"
            className="text-sm font-medium bg-zinc-100 text-black px-4 py-2 rounded-md ring-1 ring-zinc-100/50 hover:bg-white transition-colors"
          >
            Start Building
          </a>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section id="product" className="pt-32 pb-20 px-6 relative overflow-hidden">
      <div className="absolute top-40 left-1/2 -translate-x-1/2 size-[600px] bg-zinc-500/[0.06] blur-[140px] rounded-full pointer-events-none" />
      <div className="max-w-7xl mx-auto relative">
        <div className="flex flex-col items-center text-center animate-rise">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 ring-1 ring-zinc-800 text-[11px] font-medium tracking-wider uppercase text-zinc-500 mb-8">
            <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
            Early access · Workspaces opening now
          </div>
          <h1 className="text-5xl md:text-7xl font-semibold text-zinc-100 tracking-tight leading-[1.05] text-balance mb-6 max-w-4xl">
            From conversation <br />
            <span className="text-zinc-500">to execution.</span>
          </h1>
          <p className="text-lg md:text-xl text-zinc-400 max-w-[56ch] text-pretty mb-10 leading-relaxed">
            A unified workspace where teams chat, capture decisions, and drive tasks forward without
            the fragmentation of multiple tools.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="/auth?mode=signup"
              className="px-6 py-3 bg-zinc-100 text-black font-medium rounded-md text-sm ring-1 ring-zinc-100 hover:bg-white transition-transform active:scale-95"
            >
              Start Building
            </a>
            <a
              href="/auth"
              className="px-6 py-3 bg-zinc-900 text-zinc-300 font-medium rounded-md text-sm ring-1 ring-zinc-800 hover:bg-zinc-800 transition-colors"
            >
              Sign in
            </a>
          </div>
        </div>

        {/* 3D Product Preview */}
        <div className="mt-24 hero-perspective relative max-w-5xl mx-auto">
          <div className="card-depth glass-card rounded-2xl border border-zinc-800/60 overflow-hidden relative">
            <div className="grid grid-cols-12 min-h-[520px]">
              {/* Chat */}
              <div className="col-span-12 md:col-span-4 border-b md:border-b-0 md:border-r border-zinc-800/60 p-6 flex flex-col gap-4 bg-black/20">
                <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                  Active Discussion · #core-engine
                </div>
                <div className="flex flex-col gap-6">
                  <div className="flex gap-3">
                    <div className="size-8 shrink-0 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-900 ring-1 ring-white/10" />
                    <div className="space-y-1.5 min-w-0">
                      <div className="text-xs font-medium text-zinc-200">Sarah Chen</div>
                      <div className="text-sm text-zinc-400 leading-snug">
                        The API endpoints for the dashboard need to be refactored for the Q3
                        release.
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 relative">
                    <div className="absolute -inset-2 bg-zinc-100/5 rounded-lg border border-zinc-100/20" />
                    <div className="size-8 shrink-0 rounded-full bg-gradient-to-br from-zinc-600 to-zinc-800 ring-1 ring-white/10 relative z-10" />
                    <div className="space-y-1.5 relative z-10 min-w-0">
                      <div className="text-xs font-medium text-zinc-200">Marcus V.</div>
                      <div className="text-sm text-zinc-400 leading-snug">
                        Agreed. Let's convert this to a task and assign it to the Infra team.
                      </div>
                      <div className="pt-1">
                        <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500">
                          ⌘ + T · Convert to task
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-auto h-10 rounded-lg border border-zinc-800 bg-zinc-950/40 flex items-center px-3">
                  <span className="text-xs text-zinc-600">Type to discuss…</span>
                </div>
              </div>

              {/* Board */}
              <div className="col-span-12 md:col-span-8 p-8 bg-black/40">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="h-px w-8 bg-zinc-700" />
                    <div className="text-xs font-medium text-zinc-500">In Progress Board</div>
                  </div>
                  <div className="flex gap-2">
                    <div className="size-3 rounded-full bg-zinc-800" />
                    <div className="size-3 rounded-full bg-zinc-800" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 shadow-lg shadow-black/40">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                          Infrastructure
                        </span>
                        <div className="size-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
                      </div>
                      <div className="text-sm text-zinc-100 font-medium mb-4 leading-snug">
                        Refactor Dashboard API Endpoints
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex -space-x-2">
                          <div className="size-6 rounded-full ring-2 ring-black bg-zinc-700" />
                          <div className="size-6 rounded-full ring-2 ring-black bg-zinc-600" />
                        </div>
                        <div className="text-[10px] text-zinc-500">Due in 2d</div>
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-900/70 border border-zinc-800 shadow-lg shadow-black/30">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                          Design
                        </span>
                        <div className="size-2 rounded-full bg-amber-400" />
                      </div>
                      <div className="text-sm text-zinc-200 font-medium leading-snug">
                        Motion pass on room switcher
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4">
                    <div className="p-4 rounded-xl bg-zinc-900/50 border border-dashed border-zinc-800 h-32 flex items-center justify-center animate-float">
                      <span className="text-xs text-zinc-500 font-medium">
                        Drop message here → Task
                      </span>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-900/70 border border-zinc-800 shadow-lg shadow-black/30">
                      <div className="text-[10px] font-mono text-zinc-500 mb-2">
                        AI SUMMARY · 3 messages
                      </div>
                      <div className="text-xs text-zinc-300 leading-relaxed">
                        Team decided to prioritize the API refactor before the Q3 release. Marcus to
                        own execution.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -top-12 -right-12 size-64 bg-zinc-400/10 blur-[100px] rounded-full pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 size-64 bg-zinc-400/10 blur-[100px] rounded-full pointer-events-none" />
        </div>
      </div>
    </section>
  );
}

const features = [
  {
    title: "Chat to Task",
    body: "Convert any discussion into a structured task with a single click. Context is preserved automatically.",
    icon: <div className="size-4 rounded-sm border border-zinc-400" />,
  },
  {
    title: "Project Rooms",
    body: "Compartmentalized spaces for each stream of work. Every project stays clean and focused.",
    icon: <div className="size-4 border border-zinc-400 rotate-45" />,
  },
  {
    title: "Task Boards",
    body: "High-density Kanban engineered for speed. Drag, drop, and update statuses without friction.",
    icon: (
      <div className="flex gap-0.5">
        <div className="w-1 h-4 bg-zinc-400" />
        <div className="w-1 h-4 bg-zinc-400/60" />
        <div className="w-1 h-4 bg-zinc-400/30" />
      </div>
    ),
  },
  {
    title: "Decision Logs",
    body: "Never lose track of why a choice was made. Pin critical decisions permanently to the timeline.",
    icon: <div className="w-4 h-1 bg-zinc-400 rounded-full" />,
  },
  {
    title: "Activity Timeline",
    body: "A cinematic scroll of every change, comment, and shipped task across the workspace.",
    icon: (
      <div className="flex flex-col gap-0.5">
        <div className="h-px w-4 bg-zinc-400" />
        <div className="h-px w-3 bg-zinc-400/60" />
        <div className="h-px w-2 bg-zinc-400/30" />
      </div>
    ),
  },
  {
    title: "AI Intelligence",
    body: "Automated summaries and action-item extraction. Let the OS synthesize noise into objectives.",
    icon: <div className="size-4 rounded-full border-2 border-zinc-400 border-t-transparent" />,
  },
];

function Features() {
  return (
    <section className="py-32 px-6 border-t border-zinc-900">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-16">
          <div className="max-w-xl">
            <div className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-4">
              Capabilities
            </div>
            <h2 className="text-4xl md:text-5xl font-semibold text-zinc-100 tracking-tight text-balance">
              Engineered for focus.
            </h2>
          </div>
          <p className="text-zinc-400 max-w-sm leading-relaxed">
            JiTe² removes the friction between identifying a problem and tracking its resolution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((f) => (
            <div
              key={f.title}
              className="group p-8 rounded-2xl bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/70 transition-all"
            >
              <div className="size-10 bg-zinc-100/5 rounded-lg border border-zinc-100/10 mb-6 flex items-center justify-center group-hover:bg-zinc-100/10 transition-colors">
                {f.icon}
              </div>
              <h3 className="text-xl font-medium text-zinc-100 mb-3">{f.title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed text-pretty">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const workflow = [
  { n: "01", t: "Talk", d: "Discuss in a project room. Context is preserved automatically." },
  { n: "02", t: "Decide", d: "Pin critical decisions so nothing gets buried in chat." },
  { n: "03", t: "Convert", d: "Extract action items from the message stream into tasks." },
  { n: "04", t: "Execute", d: "Manage progress on integrated boards and activity feeds." },
  { n: "05", t: "Finish", d: "Ship work with a clear audit trail from thought to done." },
];

function Workflow() {
  return (
    <section id="method" className="py-32 px-6 bg-zinc-950/60 border-t border-zinc-900">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-4">
              The Method
            </div>
            <h2 className="text-4xl md:text-5xl font-semibold text-zinc-100 tracking-tight text-balance mb-12">
              A streamlined path from
              <br />
              idea to production.
            </h2>
            <div className="space-y-8">
              {workflow.map((s) => (
                <div key={s.n} className="flex gap-6">
                  <span className="text-xs font-mono text-zinc-600 pt-1 tabular-nums">{s.n}</span>
                  <div>
                    <h4 className="text-zinc-100 font-medium mb-1">{s.t}</h4>
                    <p className="text-sm text-zinc-500 max-w-[44ch] leading-relaxed">{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="w-full aspect-square glass-card rounded-3xl border border-zinc-800 overflow-hidden relative grid place-items-center">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.08),transparent_60%)]" />
              {/* Layered floating task cards */}
              <div className="relative w-4/5 aspect-[4/5]">
                <div className="absolute inset-x-8 top-4 h-40 rounded-xl bg-zinc-900/80 border border-zinc-800 shadow-2xl shadow-black/50 rotate-[-6deg]" />
                <div className="absolute inset-x-4 top-20 h-40 rounded-xl bg-zinc-900 border border-zinc-700 shadow-2xl shadow-black/60 rotate-[3deg] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 font-mono">
                      TASK-042
                    </span>
                    <div className="size-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
                  </div>
                  <div>
                    <div className="text-sm text-zinc-100 font-medium leading-snug mb-2">
                      Wire realtime updates to Kanban
                    </div>
                    <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                      From #core-engine
                    </div>
                  </div>
                </div>
                <div className="absolute inset-x-6 top-52 h-32 rounded-xl bg-zinc-900/60 border border-zinc-800 shadow-2xl shadow-black/40 rotate-[-2deg] animate-float" />
              </div>
            </div>

            <div className="absolute -top-8 -left-8 p-5 glass-card rounded-xl border border-zinc-800 shadow-2xl hidden md:block">
              <div className="flex items-center gap-3 mb-3">
                <div className="size-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
                <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">
                  System Status
                </span>
              </div>
              <div className="text-lg font-medium text-zinc-100">Optimal Velocity</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const audiences = [
  { t: "Startups", d: "Move quickly without complicated systems slowing you down." },
  { t: "Agencies", d: "Manage clients, projects, and internal execution in one place." },
  { t: "Developers", d: "Keep technical discussions and tasks tightly connected." },
  { t: "Freelancers", d: "Organize work without stitching together multiple platforms." },
];

function Audiences() {
  return (
    <section id="audience" className="py-32 px-6 border-t border-zinc-900">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-16">
          <div className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-4">
            Built for
          </div>
          <h2 className="text-4xl md:text-5xl font-semibold text-zinc-100 tracking-tight text-balance">
            Teams that ship together.
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {audiences.map((a) => (
            <div
              key={a.t}
              className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/30 hover:bg-zinc-900/60 transition-colors"
            >
              <div className="text-zinc-100 font-medium mb-2">{a.t}</div>
              <div className="text-sm text-zinc-500 leading-relaxed">{a.d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const testimonials = [
  {
    q: "JiTe² collapsed our stack from four tools to one. The chat-to-task flow alone saves us hours a week.",
    n: "Lena Park",
    r: "Head of Engineering · Fjord Labs",
  },
  {
    q: "It finally feels like our conversations lead somewhere. Decisions don't disappear anymore.",
    n: "Diego Alarcón",
    r: "Founder · Northwake Studio",
  },
  {
    q: "The clearest workspace I've used in years. Fast, calm, and unmistakably premium.",
    n: "Priya Ramanathan",
    r: "Staff Engineer · Meridian",
  },
];

function Testimonials() {
  return (
    <section className="py-32 px-6 bg-zinc-950/60 border-t border-zinc-900">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-16">
          <div className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-4">
            Signal
          </div>
          <h2 className="text-4xl md:text-5xl font-semibold text-zinc-100 tracking-tight text-balance">
            Trusted by teams who move fast.
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <blockquote
              key={t.n}
              className="p-8 rounded-2xl bg-zinc-900/40 border border-zinc-800 flex flex-col gap-8"
            >
              <p className="text-zinc-200 leading-relaxed text-base">"{t.q}"</p>
              <footer className="flex items-center gap-3">
                <div className="size-8 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-900 ring-1 ring-white/10" />
                <div className="text-xs">
                  <div className="text-zinc-200 font-medium">{t.n}</div>
                  <div className="text-zinc-500">{t.r}</div>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

const plans = [
  {
    name: "Free",
    price: "$0",
    tag: "For solo builders",
    features: ["1 workspace", "Up to 3 rooms", "Basic chat & tasks", "Community support"],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$12",
    tag: "Per user / month",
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
    tag: "Per user / month",
    features: ["Everything in Pro", "Advanced permissions", "SSO & audit logs", "Priority support"],
    cta: "Contact sales",
    highlight: false,
  },
];

function Pricing() {
  return (
    <section id="pricing" className="py-32 px-6 border-t border-zinc-900">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-4">
            Pricing
          </div>
          <h2 className="text-4xl md:text-5xl font-semibold text-zinc-100 tracking-tight text-balance">
            Simple, honest pricing.
          </h2>
          <p className="text-zinc-400 mt-4 leading-relaxed">
            Start free. Upgrade when your team grows. Cancel any time.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`p-8 rounded-2xl border flex flex-col ${
                p.highlight
                  ? "bg-zinc-100 text-black border-zinc-100 shadow-[0_0_40px_rgba(255,255,255,0.08)]"
                  : "bg-zinc-900/40 border-zinc-800 text-zinc-300"
              }`}
            >
              <div
                className={`text-xs font-mono uppercase tracking-widest mb-2 ${
                  p.highlight ? "text-black/60" : "text-zinc-500"
                }`}
              >
                {p.name}
              </div>
              <div className="flex items-baseline gap-1 mb-1">
                <span
                  className={`text-4xl font-semibold tracking-tight ${
                    p.highlight ? "text-black" : "text-zinc-100"
                  }`}
                >
                  {p.price}
                </span>
                <span className={`text-sm ${p.highlight ? "text-black/60" : "text-zinc-500"}`}>
                  {p.name === "Free" ? "" : "/ mo"}
                </span>
              </div>
              <div className={`text-xs mb-8 ${p.highlight ? "text-black/60" : "text-zinc-500"}`}>
                {p.tag}
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2 items-start text-sm">
                    <span
                      className={`mt-1 size-1.5 rounded-full shrink-0 ${
                        p.highlight ? "bg-black" : "bg-zinc-500"
                      }`}
                    />
                    <span className={p.highlight ? "text-black/80" : "text-zinc-400"}>{f}</span>
                  </li>
                ))}
              </ul>
              <button
                className={`w-full py-3 rounded-md text-sm font-medium transition-colors ${
                  p.highlight
                    ? "bg-black text-zinc-100 hover:bg-zinc-900"
                    : "bg-zinc-900 text-zinc-200 ring-1 ring-zinc-800 hover:bg-zinc-800"
                }`}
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

function CTA() {
  return (
    <section className="py-32 px-6 border-t border-zinc-900">
      <div className="max-w-4xl mx-auto text-center relative">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05),transparent_70%)]" />
        <h2 className="text-4xl md:text-6xl font-semibold text-zinc-100 tracking-tight text-balance mb-6">
          Build your team's operating system.
        </h2>
        <p className="text-zinc-400 max-w-xl mx-auto mb-10 leading-relaxed">
          Start with a single room. Grow into a workspace your team actually wants to live in.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <button className="px-6 py-3 bg-zinc-100 text-black font-medium rounded-md text-sm hover:bg-white transition-colors">
            Start Building
          </button>
          <button className="px-6 py-3 bg-zinc-900 text-zinc-300 font-medium rounded-md text-sm ring-1 ring-zinc-800 hover:bg-zinc-800 transition-colors">
            Book a demo
          </button>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="py-16 px-6 border-t border-zinc-900 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-16">
          <div className="max-w-[35ch]">
            <div className="mb-6">
              <Logo />
            </div>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Redefining technical collaboration for modern engineering teams, agencies, and
              independent builders.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-12">
            <div className="flex flex-col gap-4">
              <span className="text-xs font-bold text-zinc-200 uppercase tracking-widest">
                Platform
              </span>
              <a href="#" className="text-sm text-zinc-500 hover:text-zinc-100">
                Changelog
              </a>
              <a href="#" className="text-sm text-zinc-500 hover:text-zinc-100">
                Integrations
              </a>
              <a href="#" className="text-sm text-zinc-500 hover:text-zinc-100">
                SDK
              </a>
            </div>
            <div className="flex flex-col gap-4">
              <span className="text-xs font-bold text-zinc-200 uppercase tracking-widest">
                Company
              </span>
              <a href="#" className="text-sm text-zinc-500 hover:text-zinc-100">
                Vision
              </a>
              <a href="#" className="text-sm text-zinc-500 hover:text-zinc-100">
                Security
              </a>
              <a href="#" className="text-sm text-zinc-500 hover:text-zinc-100">
                Privacy
              </a>
            </div>
            <div className="flex flex-col gap-4">
              <span className="text-xs font-bold text-zinc-200 uppercase tracking-widest">
                Contact
              </span>
              <a href="#" className="text-sm text-zinc-500 hover:text-zinc-100">
                Twitter
              </a>
              <a href="#" className="text-sm text-zinc-500 hover:text-zinc-100">
                GitHub
              </a>
              <a href="#" className="text-sm text-zinc-500 hover:text-zinc-100">
                Email
              </a>
            </div>
          </div>
        </div>
        <div className="pt-8 border-t border-zinc-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-[11px] text-zinc-600 font-mono">
          <span>© 2026 JiTe² Work OS · All rights reserved</span>
          <div className="flex gap-6">
            <span>Status: Operational</span>
            <span>v0.1.0-preview</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
