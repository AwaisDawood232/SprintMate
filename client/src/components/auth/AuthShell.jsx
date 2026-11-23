import Logo from '../common/Logo';

// Decorative isometric illustration shown at the bottom corners on large screens.
function Illustration({ flip }) {
  return (
    <svg
      viewBox="0 0 440 340"
      aria-hidden="true"
      className={`hidden lg:block absolute bottom-0 w-[360px] xl:w-[440px] pointer-events-none ${flip ? 'right-0 -scale-x-100' : 'left-0'}`}
    >
      <defs>
        <linearGradient id="plat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0c66e4" /><stop offset="1" stopColor="#00c7e6" />
        </linearGradient>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#579dff" stopOpacity=".45" /><stop offset="1" stopColor="#cce0ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points="0,210 220,270 440,210 440,340 0,340" fill="url(#fade)" />
      <polygon points="0,150 170,195 170,340 0,340" fill="url(#plat)" />
      <g transform="translate(150 110)">
        <rect width="150" height="100" rx="8" fill="#fff" stroke="#dfe1e6" />
        <rect x="14" y="16" width="64" height="8" rx="4" fill="#0c66e4" />
        <rect x="14" y="38" width="120" height="6" rx="3" fill="#dfe1e6" />
        <rect x="14" y="54" width="96" height="6" rx="3" fill="#dfe1e6" />
        <circle cx="130" cy="80" r="9" fill="#f5a623" />
      </g>
      <g transform="translate(250 170)">
        <rect width="130" height="86" rx="8" fill="#fff" stroke="#dfe1e6" />
        <rect x="14" y="14" width="50" height="8" rx="4" fill="#7c3aed" />
        <rect x="14" y="34" width="100" height="6" rx="3" fill="#dfe1e6" />
        <circle cx="112" cy="66" r="8" fill="#22a06b" />
      </g>
    </svg>
  );
}

// Shared Atlassian-style layout for login, register, verify and reset pages.
export default function AuthShell({ title, children }) {
  return (
    <div className="light relative min-h-screen bg-[#fafbfc] flex items-start sm:items-center justify-center p-4 overflow-hidden">
      <Illustration />
      <Illustration flip />
      <div className="relative z-10 w-full max-w-110 bg-white rounded-md shadow-[0_0_8px_rgba(9,30,66,0.16)] px-6 sm:px-10 py-10 my-4 sm:my-8">
        <div className="flex justify-center"><Logo size={34} /></div>
        {title && <h1 className="text-center text-base font-bold text-fg mt-6 mb-5">{title}</h1>}
        {children}
        <div className="border-t border-line mt-6 pt-5 text-center">
          <Logo size={22} className="opacity-60" />
          <p className="text-xs text-muted mt-2">One workspace for sprints, boards and teams.</p>
        </div>
      </div>
    </div>
  );
}

