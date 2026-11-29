import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import { Home, Ticket, Compass, Gift, User, Coins, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { cx } from '../utils/helpers';
import { DemoTag } from './ui';
import { isLive } from '../services';

const NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/pass', label: 'Meal Pass', icon: Ticket },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/benefits', label: 'Benefits', icon: Gift },
  { to: '/profile', label: 'Profile', icon: User },
];

export function Brand({ light }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-lg font-black text-white shadow-sm shadow-brand/40">M</span>
      <div className="leading-tight">
        <div className={cx('text-[15px] font-extrabold tracking-tight', light ? 'text-white' : 'text-charcoal')}>
          <span className="text-brand">swiggy</span> meal pass
        </div>
        <div className={cx('text-[10px] font-semibold uppercase tracking-[.14em]', light ? 'text-white/70' : 'text-muted')}>for students</div>
      </div>
    </div>
  );
}

function Toasts() {
  const { toasts } = useApp();
  const icon = { success: CheckCircle2, error: AlertCircle, info: Info };
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex flex-col items-center gap-2 px-4 lg:left-auto lg:right-6 lg:top-6 lg:items-end">
      {toasts.map((t) => {
        const I = icon[t.tone] || Info;
        return (
          <div key={t.id} role="status" className="pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-xl bg-charcoal px-4 py-3 text-sm font-medium text-white shadow-lift animate-fadeUp">
            <I size={18} className={t.tone === 'error' ? 'text-red-400' : t.tone === 'info' ? 'text-sky-300' : 'text-success'} />
            {t.message}
          </div>
        );
      })}
    </div>
  );
}

export default function Layout() {
  const { state } = useApp();
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const credits = state.pass?.credits;

  return (
    <div className="min-h-screen bg-canvas">
      <Toasts />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-gray-100 bg-white px-4 py-6 lg:flex">
        <div className="px-2"><Brand /></div>
        <nav className="mt-8 flex flex-col gap-1">
          {NAV.map(({ to, label, icon: I, end }) => (
            <NavLink
              key={to} to={to} end={end}
              className={({ isActive }) => cx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition', isActive ? 'bg-brand-light text-brand-dark' : 'text-muted hover:bg-gray-50 hover:text-charcoal')}
            >
              <I size={19} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          {state.pass && (
            <Link to="/pass" className="block rounded-2xl bg-gradient-to-br from-brand to-orange-500 p-4 text-white">
              <div className="text-xs font-semibold opacity-80">Pass credits left</div>
              <div className="text-2xl font-extrabold">{credits} <span className="text-sm font-semibold opacity-80">/ {state.pass.total}</span></div>
              {state.pass.paused && <div className="mt-1 text-xs font-semibold">⏸ Paused</div>}
            </Link>
          )}
          <div className="rounded-xl bg-canvas p-3 text-[11px] leading-snug text-muted">
            <DemoTag>{isLive ? 'Live' : 'Demo mode'}</DemoTag>
            <p className="mt-1.5">Concept prototype for Swiggy Food for Thought 2.0. Not an official Swiggy product; orders and payments are simulated.</p>
          </div>
        </div>
      </aside>

      {/* Mobile / tablet top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-100 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <Brand />
        <div className="flex items-center gap-2">
          {!isLive && <DemoTag>Demo</DemoTag>}
          <Link to="/benefits" className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
            <Coins size={14} /> {state.coins}
          </Link>
        </div>
      </header>

      <main className="pb-28 lg:pb-12 lg:pl-64">
        <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 lg:px-10 lg:py-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile / tablet bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {NAV.map(({ to, label, icon: I, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => cx('flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition', isActive ? 'text-brand' : 'text-muted')}>
              {({ isActive }) => (
                <>
                  <span className={cx('flex h-8 w-12 items-center justify-center rounded-full transition', isActive && 'bg-brand-light')}>
                    <I size={20} strokeWidth={isActive ? 2.4 : 2} />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
