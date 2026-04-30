import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/enroll', label: 'Enroll' },
  { to: '/authenticate', label: 'Authenticate' },
  { to: '/status', label: 'Status' },
];

export function Navbar() {
  const { pathname } = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 glass-panel border-b border-border border-t-0 border-l-0 border-r-0">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-7 h-7 rounded flex items-center justify-center bg-primary/20 border border-primary/40 group-hover:border-accent/60 transition-colors">
            <ShieldCheck size={15} className="text-accent" />
          </div>
          <span className="font-semibold text-sm tracking-wider text-foreground">
            MF<span className="text-accent">BAS</span>
          </span>
        </Link>

        {/* Links */}
        <div className="flex items-center gap-1">
          {LINKS.map(({ to, label }) => {
            const active = to === '/' ? pathname === '/' : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`
                  px-4 py-1.5 rounded-md text-xs font-medium tracking-wide transition-all
                  ${active
                    ? 'text-accent bg-accent/10 border border-accent/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-surface-elevated/60'
                  }
                `}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
