import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, Ticket, Check, ChefHat, Bike, PackageCheck, ReceiptText, CalendarClock, X, Smartphone, CreditCard, CheckCircle2 } from 'lucide-react';
import { Card, Badge, Button, VegDot, FoodImage, Modal, DemoTag, ConfirmModal } from './ui';
import { useApp } from '../context/AppContext';
import { api } from '../services';
import { PASS_RULES, PLANS } from '../data/mockData';
import { cx, inr, regularCost } from '../utils/helpers';

export function RestaurantCard({ r }) {
  const { state, dispatch, toast } = useApp();
  const fav = state.favourites.includes(r.id);
  const minPass = Math.min(...r.menu.map((m) => m.price));
  return (
    <Card className="group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift">
      <Link to={`/discover/${r.id}`} className="block">
        <div className="relative">
          <FoodImage src={r.image} emoji={r.emoji} tint={r.tint} className="h-36 w-full transition group-hover:scale-[1.02]" alt={r.name} />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent" />
          <span className="absolute bottom-2 left-3 text-sm font-extrabold text-white">Items from {inr(minPass)}</span>
          {r.passPartner && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-lg bg-brand px-2 py-1 text-[11px] font-bold text-white shadow">
              <Ticket size={12} /> PASS PARTNER
            </span>
          )}
        </div>
      </Link>
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/discover/${r.id}`} className="min-w-0">
            <p className="truncate font-bold text-charcoal">{r.name}</p>
            <p className="truncate text-xs text-muted">{r.cuisines.join(', ')} · {r.distance} km</p>
          </Link>
          <button
            onClick={() => { dispatch({ type: 'FAV', id: r.id }); toast(fav ? 'Removed from favourites' : 'Saved to favourites', 'info'); }}
            className={cx('shrink-0 rounded-full p-1.5 text-lg leading-none transition', fav ? 'text-brand' : 'text-gray-300 hover:text-gray-400')}
            aria-label={fav ? 'Remove favourite' : 'Add favourite'}
          >
            {fav ? '♥' : '♡'}
          </button>
        </div>
        <div className="mt-2 flex items-center gap-3 text-xs font-semibold text-charcoal">
          <span className="inline-flex items-center gap-1 rounded-md bg-success px-1.5 py-0.5 text-white"><Star size={11} fill="currentColor" /> {r.rating}</span>
          <span className="inline-flex items-center gap-1 text-muted"><Clock size={12} /> {r.eta} min</span>
          {r.veg && <Badge tone="green">Pure veg</Badge>}
        </div>
      </div>
    </Card>
  );
}

export function MenuItemRow({ item, restaurant, onOrder, compact }) {
  const eligible = restaurant.passPartner && item.price <= PASS_RULES.mealCap;
  const topUp = restaurant.passPartner ? Math.max(0, item.price - PASS_RULES.mealCap) : 0;
  return (
    <div className="flex items-center gap-3 py-3">
      <div className={cx('flex shrink-0 items-center justify-center rounded-2xl bg-brand-light', compact ? 'h-12 w-12 text-2xl' : 'h-16 w-16 text-3xl')}>{item.emoji}</div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <VegDot veg={item.veg} />
          {item.bestseller && <span className="text-[10px] font-bold uppercase text-brand">★ Bestseller</span>}
        </div>
        <p className="truncate font-semibold text-charcoal">{item.name}</p>
        {!compact && <p className="truncate text-xs text-muted">{item.desc}</p>}
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-sm">
          <span className="font-bold">{inr(item.price)}</span>
          {eligible && <Badge tone="orange"><Ticket size={10} /> 1 credit</Badge>}
          {topUp > 0 && <Badge tone="grey">1 credit + {inr(topUp)}</Badge>}
          {compact && restaurant && <span className="truncate text-xs text-muted">· {restaurant.name}</span>}
        </div>
      </div>
      <Button size="sm" variant={eligible ? 'primary' : 'outline'} onClick={() => onOrder(item, restaurant)}>
        {eligible ? 'Use credit' : 'Order'}
      </Button>
    </div>
  );
}

const STAGES = [
  { id: 'placed', label: 'Confirmed', icon: ReceiptText },
  { id: 'preparing', label: 'Preparing', icon: ChefHat },
  { id: 'out', label: 'On the way', icon: Bike },
  { id: 'delivered', label: 'Delivered', icon: PackageCheck },
];

export function OrderTracker({ order }) {
  const { dispatch, toast } = useApp();
  const [confirm, setConfirm] = useState(false);
  if (order.status === 'scheduled') {
    return (
      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-xl">{order.emoji}</div>
          <div className="min-w-0">
            <p className="truncate font-bold text-charcoal">{order.itemName}</p>
            <p className="flex items-center gap-1 text-xs text-muted"><CalendarClock size={12} /> {order.scheduledFor}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => { dispatch({ type: 'ORDER_STATUS', id: order.id, status: 'placed' }); toast('Demo: slot started, kitchen notified', 'info'); }}>
            Start now <DemoTag className="ml-0.5">demo</DemoTag>
          </Button>
          <Button size="sm" variant="danger" onClick={() => setConfirm(true)}><X size={14} /> Cancel</Button>
        </div>
        <ConfirmModal
          open={confirm} onClose={() => setConfirm(false)} danger confirmLabel="Cancel meal"
          title="Cancel this scheduled meal?"
          body={order.usedCredit ? 'Your Pass credit will be returned straight away.' : 'Your payment will be refunded to the original method.'}
          onConfirm={() => { dispatch({ type: 'CANCEL_ORDER', id: order.id }); setConfirm(false); toast(order.usedCredit ? 'Cancelled — 1 credit returned' : 'Cancelled — refund initiated', 'info'); }}
        />
      </Card>
    );
  }
  const idx = STAGES.findIndex((s) => s.id === order.status);
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted">Order #{order.id} · <DemoTag>live tracking sim</DemoTag></p>
          <p className="truncate font-bold text-charcoal">{order.emoji} {order.itemName}</p>
          <p className="text-xs text-muted">{order.restaurantName}</p>
        </div>
        <Badge tone={order.status === 'delivered' ? 'green' : 'orange'}>{STAGES[idx]?.label}</Badge>
      </div>
      <div className="mt-4 flex items-center">
        {STAGES.map((s, i) => {
          const I = s.icon;
          const done = i <= idx;
          return (
            <div key={s.id} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center">
                <span className={cx('flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-500', done ? 'bg-brand text-white' : 'bg-gray-100 text-gray-400', i === idx && order.status !== 'delivered' && 'ring-4 ring-brand/20')}>
                  {i < idx ? <Check size={16} /> : <I size={16} />}
                </span>
                <span className={cx('mt-1 hidden text-[10px] font-semibold sm:block', done ? 'text-charcoal' : 'text-gray-400')}>{s.label}</span>
              </div>
              {i < STAGES.length - 1 && <div className={cx('mx-1 h-1 flex-1 rounded-full transition-colors duration-500', i < idx ? 'bg-brand' : 'bg-gray-100')} />}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function PlanCard({ plan, current, onSelect, selected }) {
  const per = plan.price / plan.credits;
  const regular = regularCost(PASS_RULES.mealCap);
  const savePct = Math.round((1 - per / regular) * 100);
  return (
    <button
      type="button"
      onClick={() => onSelect(plan.id)}
      className={cx(
        'relative flex h-full w-full flex-col rounded-2xl border-2 bg-white p-4 text-left transition hover:shadow-lift',
        selected ? 'border-brand shadow-lift' : 'border-transparent shadow-card',
      )}
    >
      {plan.popular && <span className="absolute -top-2.5 right-4 rounded-full bg-charcoal px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Most popular</span>}
      <div className="flex items-center justify-between">
        <p className="font-extrabold text-charcoal">{plan.name}</p>
        {current && <Badge tone="green">Current</Badge>}
        {selected && !current && <CheckCircle2 size={20} className="text-brand" />}
      </div>
      <p className="text-xs text-muted">{plan.tagline}</p>
      <p className="mt-3 text-2xl font-extrabold text-charcoal">{inr(plan.price)}<span className="text-sm font-semibold text-muted"> /month</span></p>
      <p className="text-xs font-semibold text-success">{inr(per)} per meal · save ~{savePct}%</p>
      <ul className="mt-3 space-y-1.5 text-sm text-charcoal">
        {plan.perks.map((p) => (
          <li key={p} className="flex items-start gap-2"><Check size={15} className="mt-0.5 shrink-0 text-success" /> {p}</li>
        ))}
      </ul>
    </button>
  );
}

/** Simulated purchase flow: choose method → processing → success. */
export function PurchaseModal({ open, onClose, planId, mode = 'buy', onDone }) {
  const { state, dispatch, toast } = useApp();
  const [method, setMethod] = useState('upi');
  const [upi, setUpi] = useState('');
  const [err, setErr] = useState('');
  const [phase, setPhase] = useState('pay');
  const plan = PLANS.find((p) => p.id === planId);
  const isTopup = mode === 'topup';
  const amount = isTopup ? 549 : plan?.price;

  const reset = () => { setPhase('pay'); setErr(''); };
  const close = () => { reset(); onClose(); };

  async function pay() {
    if (method === 'upi' && !/^[\w.-]{2,}@[a-z]{2,}$/i.test(upi.trim())) {
      setErr('Enter a valid UPI ID, e.g. ananya@okaxis');
      return;
    }
    setErr('');
    setPhase('processing');
    try {
      await api.purchasePass({ planId, mode }, { simulateErrors: state.settings.simulateErrors });
      if (isTopup) dispatch({ type: 'TOPUP' });
      else dispatch({ type: 'BUY_PASS', planId });
      setPhase('done');
      toast(isTopup ? '5 credits added' : `${plan.name} activated 🎉`);
      onDone?.();
    } catch (e) {
      setPhase('pay');
      setErr(e.message);
      toast('Payment failed — you were not charged', 'error');
    }
  }

  if (!plan && !isTopup) return null;
  return (
    <Modal
      open={open}
      onClose={phase === 'processing' ? undefined : close}
      title={phase === 'done' ? 'Payment successful' : isTopup ? 'Add 5 Pass credits' : `Activate ${plan.name}`}
      footer={
        phase === 'done' ? (
          <Button className="w-full" onClick={close}>Start ordering</Button>
        ) : (
          <div>
            <Button size="lg" className="w-full" onClick={pay} loading={phase === 'processing'}>
              {phase === 'processing' ? 'Processing…' : `Pay ${inr(amount)}`}
            </Button>
            <p className="mt-2 text-center text-[11px] text-muted">Simulated payment — no money moves.</p>
          </div>
        )
      }
    >
      {phase === 'done' ? (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 animate-pop"><CheckCircle2 size={48} className="text-success" /></div>
          <p className="text-lg font-extrabold">{isTopup ? '+5 credits added' : 'Your Meal Pass is live!'}</p>
          <p className="mt-1 text-sm text-muted">{isTopup ? 'They’re valid until your cycle renews.' : `${plan.credits} Pass Meals ready to use. Free delivery in every batched slot.`}</p>
          <DemoTag className="mt-4">Simulated transaction</DemoTag>
        </div>
      ) : (
        <div>
          <div className="rounded-2xl bg-canvas p-4">
            <p className="text-sm text-muted">{isTopup ? 'Top-up pack' : 'Monthly plan'}</p>
            <p className="text-lg font-extrabold">{isTopup ? '5 Pass Meals' : `${plan.name} · ${plan.credits} meals`}</p>
            <p className="text-sm text-muted">{isTopup ? `${inr(110)} per meal` : `Renews in 30 days · cancel anytime`}</p>
          </div>
          <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-muted">Payment method</p>
          <div className="grid grid-cols-2 gap-2">
            {[{ id: 'upi', label: 'UPI', icon: Smartphone }, { id: 'card', label: 'Saved card', icon: CreditCard }].map(({ id, label, icon: I }) => (
              <button key={id} type="button" onClick={() => setMethod(id)} className={cx('flex items-center gap-2 rounded-xl border p-3 text-sm font-semibold', method === id ? 'border-brand bg-brand-light' : 'border-gray-200')}>
                <I size={18} /> {label}
              </button>
            ))}
          </div>
          {method === 'upi' ? (
            <div className="mt-3">
              <input value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="yourname@okaxis"
                className={cx('h-11 w-full rounded-xl border px-3.5 text-sm outline-none focus:ring-2', err ? 'border-red-300 focus:ring-red-100' : 'border-gray-200 focus:border-brand focus:ring-brand/15')} />
            </div>
          ) : (
            <p className="mt-3 rounded-xl border border-gray-200 p-3 text-sm text-muted">Demo card •••• 4242 (no real card is stored)</p>
          )}
          {err && <p className="mt-2 text-xs font-medium text-red-600">{err}</p>}
        </div>
      )}
    </Modal>
  );
}
