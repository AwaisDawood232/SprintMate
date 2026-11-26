import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  FolderKanban,
  ShieldCheck,
  Layers,
  BarChart3,
  Users,
  MessageSquare,
  Smartphone,
  Palette,
  ArrowRight,
  Sun,
  Moon,
  Check,
} from "lucide-react";
import useTheme from "../hooks/useTheme";
import Logo from "../components/common/Logo";
import Reveal from "../components/common/Reveal";
import CountUp from "../components/common/CountUp";

const FEATURES = [
  {
    icon: FolderKanban,
    title: "Kanban boards",
    text: "Drag issues between To Do, In Progress, In Review and Done. Changes save instantly.",
  },
    { icon: BarChart3, title: 'Custom dashboards', text: 'Build your own dashboards with sprint, burndown, filter and activity widgets.' },
  {
    icon: Layers,
    title: "Epics, stories, tasks, bugs",
    text: "A real issue hierarchy with automatic keys like SM-12 and subtasks under every story.",
  },
  {
    icon: Users,
    title: "Teams and roles",
    text: "Invite people to a project as admin, member or viewer, each with the right permissions.",
  },
  {
    icon: BarChart3,
    title: "Reports",
    text: "Status, priority and workload charts plus an overdue list to see how the project is doing.",
  },
  {
    icon: MessageSquare,
    title: "Comments and history",
    text: "Discuss every issue and see exactly who changed what and when.",
  },
  {
    icon: ShieldCheck,
    title: "Secure sign-in",
    text: "Email verification codes, password recovery, Google login and hashed passwords.",
  },
  {
    icon: Palette,
    title: "Light and dark mode",
    text: "A clean Jira-style interface that remembers your theme.",
  },
  {
    icon: Smartphone,
    title: "Works on every screen",
    text: "Responsive layout with a mobile drawer, bottom-sheet popups and scrolling boards.",
  },
];

const STEPS = [
  ["Create a project", "Pick a name and a key, and you become its admin."],
  ["Invite your team", "Add teammates and choose what each person can do."],
  [
    "Plan and track work",
    "Create issues, move them across the board and watch the reports.",
  ],
];

const MOCK = [
  {
    name: "To Do",
    color: "bg-slate-400",
    cards: ["Quick create inside a column", "Filter board by assignee"],
  },
  {
    name: "In Progress",
    color: "bg-blue-500",
    cards: ["Drag and drop issues", "Fix reset link on mobile"],
  },
  {
    name: "Done",
    color: "bg-green-500",
    cards: ["Register with email code", "Login with Google"],
  },
];

// Static preview of the board used in the hero section.
function BoardPreview() {
  return (
    <div className="rounded-xl border border-line bg-surface shadow-2xl p-3 sm:p-4 animate-float">
      <div className="flex items-center gap-1.5 mb-3">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
        <span className="ml-3 text-xs text-muted">SprintMate Demo / Board</span>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {MOCK.map((col) => (
          <div key={col.name} className="rounded-lg bg-surface-2 p-2">
            <p className="flex items-center gap-1.5 text-[10px] sm:text-xs font-semibold uppercase text-muted mb-2">
              <span className={`h-2 w-2 rounded-full ${col.color}`} />
              {col.name}
            </p>
            <div className="space-y-2">
              {col.cards.map((c) => (
                <div
                  key={c}
                  className="rounded-md bg-surface border border-line p-2 text-[10px] sm:text-xs shadow-sm"
                >
                  <p className="font-medium leading-snug">{c}</p>
                  <div className="mt-2 flex items-center justify-between text-muted">
                    <span>DEMO-{c.length}</span>
                    <span className="h-4 w-4 rounded-full bg-brand" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Public landing page that introduces SprintMate to visitors.
export default function Landing() {
  const user = useSelector((s) => s.auth.user);
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
        <div className="max-w-6xl mx-auto h-16 px-4 flex items-center gap-3">
          <Logo size={30} />
          <nav className="hidden md:flex gap-6 ml-8 text-sm text-muted">
            <a href="#features" className="hover:text-fg">
              Features
            </a>
            <a href="#how" className="hover:text-fg">
              How it works
            </a>
            <a href="#roadmap" className="hover:text-fg">
              Roadmap
            </a>
          </nav>
          <div className="flex-1" />
          <button
            onClick={toggleTheme}
            className="p-2 rounded-md text-muted hover:bg-surface-2"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user ? (
            <Link
              to="/"
              className="h-9 px-4 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold flex items-center"
            >
              Open app
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden sm:flex h-9 px-4 rounded-md text-sm font-semibold items-center hover:bg-surface-2"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="h-9 px-4 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold flex items-center"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl animate-float" />
        <div className="absolute top-20 -right-32 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl animate-float [animation-delay:2s]" />
        <div className="relative max-w-6xl mx-auto px-4 py-14 sm:py-24 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-block rounded-full bg-brand/15 text-brand text-xs font-semibold px-3 py-1">
              Built with the MERN stack
            </span>
            <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold leading-tight">
              Plan sprints. Track issues.{" "}
              <span className="bg-linear-to-r from-blue-500 via-violet-500 to-blue-500 bg-size-[200%_200%] animate-gradient bg-clip-text text-transparent">
                Ship together.
              </span>
            </h1>
            <p className="mt-4 text-muted text-base sm:text-lg max-w-xl">
              SprintMate is a project management tool for software teams, with
              boards, epics, roles and reports in one clean workspace.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to={user ? "/" : "/register"}
                className="h-11 px-6 rounded-md bg-brand hover:bg-brand-hover text-white font-semibold flex items-center gap-2"
              >
                {user ? "Open your workspace" : "Create free account"}{" "}
                <ArrowRight size={18} />
              </Link>
              {!user && (
                <Link
                  to="/login"
                  className="h-11 px-6 rounded-md border border-field font-semibold flex items-center hover:bg-surface-2"
                >
                  Log in
                </Link>
              )}
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              {[
                "Free to use",
                "Email verified accounts",
                "Mobile friendly",
              ].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check size={16} className="text-green-500" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <BoardPreview />
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 rounded-2xl border border-line bg-surface p-6 text-center">
          {[
            [8, "+", "Core features"],
            [5, "", "Issue types"],
            [3, "", "Project roles"],
            [100, "%", "Responsive"],
          ].map(([n, s, label]) => (
            <div key={label}>
              <p className="text-3xl font-extrabold text-brand">
                <CountUp value={n} suffix={s} />
              </p>
              <p className="text-sm text-muted">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="features"
        className="max-w-6xl mx-auto px-4 py-14 scroll-mt-16"
      >
        <h2 className="text-2xl sm:text-3xl font-bold text-center">
          Everything a team needs to move work forward
        </h2>
        <p className="text-muted text-center mt-2 mb-10">
          Inspired by the tools professionals use every day.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 70}>
              <div className="h-full rounded-xl border border-line bg-surface p-5 hover:-translate-y-1 hover:shadow-lg transition">
                <span className="h-10 w-10 rounded-lg bg-brand/15 text-brand flex items-center justify-center mb-3">
                  <Icon size={20} />
                </span>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted mt-1">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section
        id="how"
        className="bg-surface-2/50 border-y border-line scroll-mt-16"
      >
        <div className="max-w-6xl mx-auto px-4 py-14">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10">
            How it works
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map(([title, text], i) => (
              <div key={title} className="text-center">
                <span className="mx-auto h-12 w-12 rounded-full bg-brand text-white text-lg font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <h3 className="font-semibold mt-3">{title}</h3>
                <p className="text-sm text-muted mt-1">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="roadmap"
        className="max-w-6xl mx-auto px-4 py-14 scroll-mt-16"
      >
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">
          Roadmap
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl mx-auto">
          {[
            ["Authentication", true],
            ["Projects and roles", true],
            ["Issues and board", true],
            ["Reports", true],
            ['Sprints and backlog', true],
            ["Real-time notifications", true],
            ["Advanced search", true],
            ["Deployment", false],
          ].map(([name, done]) => (
            <div
              key={name}
              className="flex items-center justify-between rounded-lg border border-line bg-surface px-4 py-3 text-sm"
            >
              <span>{name}</span>
              <span
                className={`text-xs font-semibold rounded px-2 py-0.5 ${done ? "bg-green-500/20 text-green-500" : "bg-slate-500/25 text-muted"}`}
              >
                {done ? "Live" : "Soon"}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="rounded-2xl bg-linear-to-r from-blue-700 via-indigo-600 to-violet-600 text-white p-8 sm:p-12 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold">
            Ready to organise your next sprint?
          </h2>
          <p className="text-white/80 mt-2">
            Create an account in under a minute.
          </p>
          <Link
            to={user ? "/" : "/register"}
            className="inline-flex mt-6 h-11 px-6 rounded-md bg-white text-blue-700 font-semibold items-center hover:bg-white/90"
          >
            {user ? "Go to workspace" : "Get started"}
          </Link>
        </div>
      </section>

      <footer className="border-t border-line py-6 text-center text-sm text-muted">
        <Logo size={22} className="opacity-70" />
        <p className="mt-2">
          © {new Date().getFullYear()} SprintMate. Built with MongoDB, Express,
          React and Node.
        </p>
      </footer>
    </div>
  );
}
