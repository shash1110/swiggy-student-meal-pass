import { useMemo, useState, useEffect } from 'react';
import { CheckCircle2, Ticket, Wallet, Clock, Zap, AlertTriangle } from 'lucide-react';
import { Modal, Button, VegDot, DemoTag, Badge } from './ui';
import { useApp } from '../context/AppContext';
import { api } from '../services';
import { PASS_RULES, SLOTS, ADDONS, PLANS } from '../data/mockData';
import { cx, inr, currentSlot, regularCost } from '../utils/helpers';

function scheduleOptions() {
  const h = new Date().getHours();
  const today = SLOTS.filter((s) => s.start > h).map((s) => ({ key: `today-${s.id}`, day: 'Today', slot: s }));
  const tomorrow = SLOTS.map((s) => ({ key: `tmrw-${s.id}`, day: 'Tomorrow', slot: s }));
  return [...today, ...tomorrow].slice(0, 4);
}

export default function OrderModal({ open, onClose, item, restaurant, onPlaced }) {
  const { state, dispatch, toast } = useApp();
  const pass = state.pass;
  const plan = pass ? PLANS.find((p) => p.id === pass.planId) : null;
  const creditValue = plan ? plan.price / plan.credits : 0;
  const canUseCredit = !!(pass && !pass.paused && pass.credits > 0 && restaurant?.passPartner);
  const live = currentSlot();
  const sched = useMemo(scheduleOptions, [open]);

  const [mode, setMode] = useState('credit');
  const [when, setWhen] = useState('now');
  const [addons, setAddons] = useState([]);
  const [phase, setPhase] = useState('review');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (open) {
      setMode(canUseCredit ? 'credit' : 'pay');
      setWhen('now');
      setAddons([]);
      setPhase('review');
      setError('');
      setResult(null);
    }
  }, [open, item?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!item || !restaurant) return null;

  const addonTotal = ADDONS.filter((a) => addons.includes(a.id)).reduce((s, a) => s + a.price, 0);
  const scheduled = when !== 'now';
  const offSlot = !scheduled && !live;
  const useCredit = mode === 'credit' && canUseCredit;
  const capTopUp = Math.max(0, item.price - PASS_RULES.mealCap);
  const studentDiscount = Math.min(40, Math.round(item.price * 0.1));
  const lines = useCredit
    ? [
        ['Pass Meal (1 credit)', 0, `covers up to ${inr(PASS_RULES.mealCap)}`],
        capTopUp > 0 && ['Top-up above cap', capTopUp],
        addonTotal > 0 && ['Add-ons', addonTotal],
        ['Delivery', offSlot ? PASS_RULES.offSlotFee : 0, offSlot ? 'outside batched slot' : 'free in slot'],
      ].filter(Boolean)
    : [
        ['Item total', item.price + addonTotal],
        ['Delivery', PASS_RULES.regularDeliveryFee],
        ['Platform fee', PASS_RULES.regularPlatformFee],
        ['Student discount', -studentDiscount, '10% off, up to ₹40'],
      ];
  const total = lines.reduce((s, l) => s + l[1], 0);
  const regular = regularCost(item.price) + addonTotal;

  async function place() {
    setPhase('placing');
    setError('');
    try {
      const pick = sched.find((s) => s.key === when);
      const payload = {
        itemId: item.id, itemName: item.name, emoji: item.emoji, veg: item.veg,
        restaurantId: restaurant.id, restaurantName: restaurant.name,
        slot: scheduled ? pick.slot.id : live?.id || 'off-slot',
        scheduledFor: scheduled ? `${pick.day}, ${pick.slot.label} (${pick.slot.window})` : null,
        usedCredit: useCredit,
        topUp: useCredit ? capTopUp + addonTotal : 0,
        offSlot: useCredit && offSlot,
        paid: useCredit ? 0 : total,
        menuPrice: item.price,
        regular,
        addons: ADDONS.filter((a) => addons.includes(a.id)).map((a) => a.name),
      };
      const res = await api.placeOrder(payload, { simulateErrors: state.settings.simulateErrors });
      const order = { ...payload, id: res.orderId, status: scheduled ? 'scheduled' : 'placed', createdAt: Date.now(), statusAt: Date.now() };
      dispatch({ type: 'PLACE_ORDER', order });
      setResult(order);
      setPhase('done');
      toast(scheduled ? 'Meal scheduled' : useCredit ? '1 Pass credit used — order placed' : 'Order placed');
      onPlaced?.(order);
    } catch (e) {
      setError(e.message);
      setPhase('review');
      toast('Order failed — nothing was charged', 'error');
    }
  }

  if (phase === 'done' && result) {
    return (
      <Modal open={open} onClose={onClose} title="Order confirmed" footer={<Button className="w-full" onClick={onClose}>{result.status === 'scheduled' ? 'Done' : 'Track on Home'}</Button>}>
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 animate-pop">
            <CheckCircle2 size={48} className="text-success" />
          </div>
          <p className="text-lg font-extrabold text-charcoal">{result.status === 'scheduled' ? 'Your meal is scheduled!' : 'Your meal is on its way!'}</p>
          <p className="mt-1 text-sm text-muted">{result.itemName} · {result.restaurantName}</p>
          {result.scheduledFor && <Badge className="mt-3" tone="orange"><Clock size={12} /> {result.scheduledFor}</Badge>}
          <div className="mt-5 w-full rounded-2xl bg-canvas p-4 text-left text-sm">
            <div className="flex justify-between"><span className="text-muted">Order ID</span><span className="font-semibold">{result.id}</span></div>
            <div className="mt-1.5 flex justify-between"><span className="text-muted">Paid now</span><span className="font-semibold">{inr(result.usedCredit ? result.topUp + (result.offSlot ? PASS_RULES.offSlotFee : 0) : result.paid)}</span></div>
            {result.usedCredit && (
              <div className="mt-1.5 flex justify-between"><span className="text-muted">Saved vs. regular order</span><span className="font-bold text-success">~{inr(Math.max(0, regular - creditValue - result.topUp - (result.offSlot ? PASS_RULES.offSlotFee : 0)))}</span></div>
            )}
          </div>
          <DemoTag className="mt-4">Simulated order — no food will arrive</DemoTag>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={phase === 'placing' ? undefined : onClose}
      title="Checkout"
      footer={
        <div>
          <Button size="lg" className="w-full" onClick={place} loading={phase === 'placing'}>
            {phase === 'placing' ? 'Placing order…' : useCredit ? (total > 0 ? `Use 1 credit + pay ${inr(total)}` : 'Use 1 Pass credit') : `Pay ${inr(total)}`}
          </Button>
          <p className="mt-2 text-center text-[11px] text-muted">Demo checkout — no real payment or order is made.</p>
        </div>
      }
    >
      {/* Item */}
      <div className="flex items-start gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-light text-2xl">{item.emoji}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5"><VegDot veg={item.veg} /><p className="truncate font-bold text-charcoal">{item.name}</p></div>
          <p className="text-sm text-muted">{restaurant.name} · {restaurant.eta} min</p>
        </div>
        <p className="font-bold text-charcoal">{inr(item.price)}</p>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}

      {/* Payment mode */}
      <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-muted">Pay with</p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button" disabled={!canUseCredit} onClick={() => setMode('credit')}
          className={cx('rounded-xl border p-3 text-left transition disabled:opacity-50', useCredit ? 'border-brand bg-brand-light' : 'border-gray-200')}
        >
          <Ticket size={18} className="text-brand" />
          <p className="mt-1 text-sm font-bold">Pass credit</p>
          <p className="text-[11px] text-muted">
            {!pass ? 'No active pass' : pass.paused ? 'Pass paused' : !restaurant.passPartner ? 'Not a Pass partner' : pass.credits === 0 ? 'No credits left' : `${pass.credits} left`}
          </p>
        </button>
        <button type="button" onClick={() => setMode('pay')} className={cx('rounded-xl border p-3 text-left transition', !useCredit ? 'border-brand bg-brand-light' : 'border-gray-200')}>
          <Wallet size={18} className="text-charcoal" />
          <p className="mt-1 text-sm font-bold">Pay per order</p>
          <p className="text-[11px] text-muted">Student price, UPI</p>
        </button>
      </div>

      {/* Timing */}
      <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-muted">When</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setWhen('now')} className={cx('flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium', when === 'now' ? 'border-brand bg-brand-light text-brand-dark' : 'border-gray-200')}>
          <Zap size={14} /> Now {live ? <span className="text-[11px] text-success">· {live.label} slot open</span> : <span className="text-[11px] text-muted">· off-slot</span>}
        </button>
        {sched.map((s) => (
          <button key={s.key} type="button" onClick={() => setWhen(s.key)} className={cx('rounded-xl border px-3 py-2 text-left text-sm font-medium', when === s.key ? 'border-brand bg-brand-light text-brand-dark' : 'border-gray-200')}>
            {s.slot.emoji} {s.day} {s.slot.label}
          </button>
        ))}
      </div>
      {useCredit && offSlot && (
        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">No batched slot is open right now, so a {inr(PASS_RULES.offSlotFee)} delivery fee applies. Schedule into a slot to make delivery free.</p>
      )}

      {/* Add-ons */}
      <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-muted">Add-ons</p>
      <div className="flex flex-wrap gap-2">
        {ADDONS.map((a) => {
          const on = addons.includes(a.id);
          return (
            <button key={a.id} type="button" onClick={() => setAddons((x) => (on ? x.filter((i) => i !== a.id) : [...x, a.id]))}
              className={cx('rounded-full border px-3 py-1.5 text-sm', on ? 'border-brand bg-brand-light text-brand-dark' : 'border-gray-200')}>
              {on ? '✓ ' : '+ '}{a.name} {inr(a.price)}
            </button>
          );
        })}
      </div>

      {/* Bill */}
      <div className="mt-5 rounded-2xl bg-canvas p-4 text-sm">
        {lines.map(([label, amt, note]) => (
          <div key={label} className="flex justify-between py-1">
            <span className="text-muted">{label}{note && <span className="block text-[11px] text-gray-400">{note}</span>}</span>
            <span className={cx('font-semibold', amt < 0 && 'text-success')}>{amt === 0 ? 'FREE' : amt < 0 ? `−${inr(-amt)}` : inr(amt)}</span>
          </div>
        ))}
        <div className="mt-2 flex justify-between border-t border-gray-200 pt-2 text-base font-extrabold">
          <span>To pay now</span><span>{inr(total)}</span>
        </div>
        <p className="mt-1 text-[11px] text-muted">Same order without the Pass: ~{inr(regular)}</p>
      </div>
    </Modal>
  );
}
