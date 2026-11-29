import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle, RefreshCw, FlaskConical } from 'lucide-react';
import { cx } from '../utils/helpers';

export function Button({ variant = 'primary', size = 'md', className, loading, children, ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40';
  const variants = {
    primary: 'bg-brand text-white hover:bg-brand-dark shadow-sm shadow-brand/30',
    dark: 'bg-charcoal text-white hover:bg-black',
    light: 'bg-white text-charcoal hover:bg-white/90',
    glass: 'bg-charcoal/30 text-white hover:bg-charcoal/50',
    outline: 'border border-gray-200 bg-white text-charcoal hover:border-brand hover:text-brand',
    ghost: 'text-brand hover:bg-brand-light',
    danger: 'bg-red-50 text-red-600 hover:bg-red-100',
    success: 'bg-success text-white hover:brightness-95',
  };
  const sizes = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-4 text-sm', lg: 'h-12 px-6 text-base' };
  return (
    <button className={cx(base, variants[variant], sizes[size], className)} disabled={loading || props.disabled} {...props}>
      {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}

export const Card = ({ className, children, ...p }) => (
  <div className={cx('rounded-2xl bg-white shadow-card', className)} {...p}>{children}</div>
);

export function Badge({ tone = 'orange', className, children }) {
  const tones = {
    orange: 'bg-brand-light text-brand-dark',
    green: 'bg-green-50 text-green-700',
    grey: 'bg-gray-100 text-muted',
    dark: 'bg-charcoal text-white',
    red: 'bg-red-50 text-red-600',
  };
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold', tones[tone], className)}>{children}</span>;
}

export function Chip({ active, onClick, children, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition',
        active ? 'border-brand bg-brand-light text-brand-dark' : 'border-gray-200 bg-white text-charcoal hover:border-gray-300',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function VegDot({ veg }) {
  return (
    <span title={veg ? 'Veg' : 'Non-veg'} className={cx('inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border', veg ? 'border-success' : 'border-red-600')}>
      <span className={cx('h-1.5 w-1.5 rounded-full', veg ? 'bg-success' : 'bg-red-600')} />
    </span>
  );
}

export function Modal({ open, onClose, title, children, footer, wide }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);
  if (!open) return null;
  // Portal to <body> so animated (transformed) page wrappers can't trap the fixed overlay.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-charcoal/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cx('relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white animate-slideUp sm:rounded-3xl sm:animate-fadeUp', wide ? 'sm:max-w-2xl' : 'sm:max-w-md')}>
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h3 className="text-base font-bold text-charcoal">{title}</h3>
          <button onClick={onClose} className="rounded-full p-1.5 text-muted hover:bg-gray-100" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="border-t border-gray-100 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmModal({ open, onClose, onConfirm, title, body, confirmLabel = 'Confirm', danger }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose}>Not now</Button>
          <Button variant={danger ? 'danger' : 'primary'} className="flex-1" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      }
    >
      <p className="text-sm leading-relaxed text-muted">{body}</p>
    </Modal>
  );
}

export function EmptyState({ emoji = '🍽️', title, body, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-10 text-center">
      <div className="mb-3 text-4xl">{emoji}</div>
      <p className="font-semibold text-charcoal">{title}</p>
      {body && <p className="mt-1 max-w-xs text-sm text-muted">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-red-100 bg-red-50/60 px-6 py-8 text-center">
      <AlertTriangle className="mb-2 text-red-500" />
      <p className="font-semibold text-charcoal">Couldn’t load this</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RefreshCw size={14} /> Try again
        </Button>
      )}
    </div>
  );
}

export const Skeleton = ({ className }) => <div className={cx('animate-pulse rounded-xl bg-gray-200/70', className)} />;

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx('relative h-6 w-11 shrink-0 rounded-full transition', checked ? 'bg-success' : 'bg-gray-300')}
    >
      <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
    </button>
  );
}

export function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs font-medium text-red-600">{error}</span> : hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export const inputCls = (err) =>
  cx(
    'h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-charcoal outline-none transition placeholder:text-gray-400 focus:ring-2',
    err ? 'border-red-300 focus:ring-red-100' : 'border-gray-200 focus:border-brand focus:ring-brand/15',
  );

export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-extrabold tracking-tight text-charcoal">{title}</h2>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function DemoTag({ children = 'Simulated', className }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-md border border-dashed border-violet-300 bg-violet-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-700', className)}>
      <FlaskConical size={10} /> {children}
    </span>
  );
}

/** Photo with a branded emoji fallback so nothing ever renders broken. */
export function FoodImage({ src, emoji, tint = 'from-orange-100 to-amber-50', className, alt = '' }) {
  const [failed, setFailed] = useState(!src);
  return (
    <div className={cx('relative overflow-hidden bg-gradient-to-br', tint, className)}>
      {!failed ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-5xl">{emoji}</div>
      )}
    </div>
  );
}

export function CreditRing({ used, total, size = 112, stroke = 10, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = total ? used / total : 0;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,.25)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} stroke="#fff" strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">{children}</div>
    </div>
  );
}
