import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket, PauseCircle, PlayCircle, PlusCircle, Repeat, XCircle, Check, Leaf, Info } from 'lucide-react';
import { Card, Button, SectionHeader, Skeleton, ErrorState, EmptyState, Chip, Modal, ConfirmModal, Badge, DemoTag } from '../components/ui';
import { MenuItemRow, OrderTracker, PlanCard, PurchaseModal } from '../components/shared';
import OrderModal from '../components/OrderModal';
import { useApp, useStats } from '../context/AppContext';
import { api } from '../services';
import { PLANS, SLOTS, PASS_RULES, TOPUP_PACK } from '../data/mockData';
import { currentSlot, nextSlot, inr, regularCost, fmtDate, cx } from '../utils/helpers';

function NoPass() {
  const [selected, setSelected] = useState('regular');
  const [buy, setBuy] = useState(false);
  const { state } = useApp();
  const nav = useNavigate();
  const verified = state.profile.verified;
  const regular = regularCost(PASS_RULES.mealCap);
  const plan = PLANS.find((p) => p.id === selected);
  return (
    <div className="space-y-7 animate-fadeUp">
      <div className="rounded-3xl bg-charcoal p-6 text-white sm:p-8">
        <Badge tone="orange"><Ticket size={11} /> Student Meal Pass</Badge>
        <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-4xl">Your mess, upgraded.<br className="hidden sm:block" /> At mess prices.</h1>
        <p className="mt-2 max-w-xl text-white/75">Buy meals in advance, get free delivery in campus slots, and eat from 8 partner kitchens near your college.</p>
      </div>

      <section>
        <SectionHeader title="Choose a plan" subtitle="Cancel or pause anytime. Unused meals roll over (up to 5)." />
        <div className="grid gap-4 md:grid-cols-3">
          {PLANS.map((p) => <PlanCard key={p.id} plan={p} selected={selected === p.id} onSelect={setSelected} />)}
        </div>
        {verified ? (
          <Button size="lg" className="mt-5 w-full sm:w-auto" onClick={() => setBuy(true)}>Activate {plan.name} · {inr(plan.price)}</Button>
        ) : (
          <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-amber-50 p-4 sm:flex-row sm:items-center">
            <p className="flex-1 text-sm text-amber-800">Meal Pass pricing is for verified students. Verify your college details first.</p>
            <Button onClick={() => nav('/profile')}>Verify student status</Button>
          </div>
        )}
      </section>

      <section>
        <SectionHeader title="Same meal, two ways" subtitle={`A ${inr(PASS_RULES.mealCap)} Student Thali, delivered`} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <p className="text-sm font-bold text-muted">Regular order</p>
            <div className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between"><span>Food</span><span>{inr(PASS_RULES.mealCap)}</span></div>
              <div className="flex justify-between"><span>Delivery</span><span>{inr(PASS_RULES.regularDeliveryFee)}</span></div>
              <div className="flex justify-between"><span>Platform fee</span><span>{inr(PASS_RULES.regularPlatformFee)}</span></div>
            </div>
            <p className="mt-3 border-t pt-3 text-2xl font-extrabold">{inr(regular)}</p>
          </Card>
          <Card className="border-2 border-brand p-5">
            <p className="text-sm font-bold text-brand">With Meal Pass Regular</p>
            <div className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between"><span>1 Pass credit</span><span>{inr(PLANS[1].price / PLANS[1].credits)}</span></div>
              <div className="flex justify-between"><span>Delivery in slot</span><span className="font-semibold text-success">FREE</span></div>
              <div className="flex justify-between"><span>Platform fee</span><span className="font-semibold text-success">FREE</span></div>
            </div>
            <p className="mt-3 border-t pt-3 text-2xl font-extrabold">{inr(PLANS[1].price / PLANS[1].credits)} <span className="text-sm font-bold text-success">save {inr(regular - PLANS[1].price / PLANS[1].credits)}</span></p>
          </Card>
        </div>
      </section>
      <PurchaseModal open={buy} onClose={() => setBuy(false)} planId={selected} />
    </div>
  );
}

export default function MealPass() {
  const { state, dispatch, toast } = useApp();
  const stats = useStats();
  const pass = state.pass;
  const live = currentSlot();
  const [slot, setSlot] = useState(live?.id || nextSlot().slot.id);
  const [vegOnly, setVegOnly] = useState(state.prefs.diet === 'veg');
  const [menu, setMenu] = useState(null);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);
  const [modal, setModal] = useState(null); // 'topup' | 'pause' | 'change' | 'cancel'
  const [newPlan, setNewPlan] = useState(pass?.planId);

  const load = () => {
    setMenu(null);
    setError('');
    api.getPassMenu({ slot, diet: vegOnly ? 'veg' : 'any' }, { simulateErrors: state.settings.simulateErrors })
      .then(setMenu)
      .catch((e) => setError(e.message));
  };
  useEffect(() => { if (pass) load(); }, [slot, vegOnly, state.settings.simulateErrors, !!pass]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!pass) return <NoPass />;

  const plan = PLANS.find((p) => p.id === pass.planId);
  const pending = pass.pendingPlanId && PLANS.find((p) => p.id === pass.pendingPlanId);
  const scheduled = state.orders.filter((o) => o.status === 'scheduled');
  const usedPct = Math.round(((pass.total - pass.credits) / pass.total) * 100);
  const daysLeft = Math.max(0, Math.ceil((pass.renewsAt - Date.now()) / 86400000));

  return (
    <div className="space-y-7 animate-fadeUp">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl">Meal Pass</h1>
          <p className="text-sm text-muted">Pick a slot, tap a meal, done. One credit per meal.</p>
        </div>
        {pass.paused && <Badge tone="red" className="text-xs">⏸ Paused: credits are frozen</Badge>}
      </div>

      {/* Summary */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[.14em] text-brand"><Ticket size={13} /> {plan.name}</p>
              <p className="mt-1 text-3xl font-extrabold text-charcoal">{pass.credits}<span className="text-base font-semibold text-muted"> of {pass.total} meals left</span></p>
              <p className="text-sm text-muted">Renews {fmtDate(pass.renewsAt)} ({daysLeft} days) · up to {PASS_RULES.rollover} unused meals roll over</p>
              {pending && <p className="mt-1 text-sm font-semibold text-brand">Switching to {pending.name} at renewal</p>}
            </div>
            <div className="rounded-2xl bg-green-50 px-4 py-2 text-right">
              <p className="text-xs font-semibold text-green-700">Saved this cycle</p>
              <p className="text-xl font-extrabold text-green-700">{inr(stats.saved)}</p>
            </div>
          </div>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-gray-100">
            <div className="h-full rounded-full bg-gradient-to-r from-brand to-orange-400 transition-all" style={{ width: `${usedPct}%` }} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Button variant="outline" size="sm" onClick={() => setModal('topup')}><PlusCircle size={15} /> Add 5 meals</Button>
            <Button variant="outline" size="sm" onClick={() => setModal('pause')}>{pass.paused ? <><PlayCircle size={15} /> Resume</> : <><PauseCircle size={15} /> Pause</>}</Button>
            <Button variant="outline" size="sm" onClick={() => { setNewPlan(pass.pendingPlanId || pass.planId); setModal('change'); }}><Repeat size={15} /> Change plan</Button>
            <Button variant="danger" size="sm" onClick={() => setModal('cancel')}><XCircle size={15} /> Cancel</Button>
          </div>
        </Card>
        <Card className="p-5">
          <p className="font-bold text-charcoal">How a credit works</p>
          <ul className="mt-3 space-y-2.5 text-sm text-muted">
            <li className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-success" /> Any Pass Meal up to {inr(PASS_RULES.mealCap)}; pay only the difference above it</li>
            <li className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-success" /> Free delivery inside a batched slot</li>
            <li className="flex gap-2"><Info size={16} className="mt-0.5 shrink-0 text-brand" /> Outside a slot: {inr(PASS_RULES.offSlotFee)} delivery</li>
            <li className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-success" /> Cancel a scheduled meal, get the credit back</li>
          </ul>
        </Card>
      </div>

      {scheduled.length > 0 && (
        <section>
          <SectionHeader title="Scheduled meals" subtitle="Delivered in the batched slot you picked" />
          <div className="grid gap-3 md:grid-cols-2">{scheduled.map((o) => <OrderTracker key={o.id} order={o} />)}</div>
        </section>
      )}

      {/* Slot picker + menu */}
      <section>
        <SectionHeader title="Today’s Pass menu" subtitle="From partner kitchens within 3 km" />
        <div className="mb-4 grid grid-cols-3 gap-2 sm:max-w-xl">
          {SLOTS.map((s) => (
            <button key={s.id} onClick={() => setSlot(s.id)} className={cx('rounded-2xl border-2 p-3 text-left transition', slot === s.id ? 'border-brand bg-white shadow-card' : 'border-transparent bg-white/60 hover:bg-white')}>
              <p className="text-lg">{s.emoji}</p>
              <p className="text-sm font-bold text-charcoal">{s.label}</p>
              <p className="text-[11px] text-muted">{s.window}</p>
              {live?.id === s.id && <p className="mt-1 text-[10px] font-bold uppercase text-success">● Open now</p>}
            </button>
          ))}
        </div>
        <div className="mb-3 flex gap-2">
          <Chip active={vegOnly} onClick={() => setVegOnly((v) => !v)}><Leaf size={14} /> Veg only</Chip>
        </div>
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : !menu ? (
          <Card className="px-4">{[0, 1, 2, 3].map((i) => <div key={i} className="flex gap-3 py-3"><Skeleton className="h-16 w-16" /><div className="flex-1 space-y-2"><Skeleton className="h-3 w-1/2" /><Skeleton className="h-3 w-1/4" /></div></div>)}</Card>
        ) : menu.length === 0 ? (
          <EmptyState emoji="🌙" title="Nothing on the menu for this slot" body="Try another slot or turn off Veg only." />
        ) : (
          <Card className="grid grid-cols-1 divide-y divide-gray-100 px-4 lg:grid-cols-2 lg:gap-x-8 lg:divide-y-0">
            {menu.map((m) => (
              <div key={m.id} className="min-w-0 lg:border-b lg:border-gray-100">
                <MenuItemRow item={m} restaurant={{ ...m.restaurant, passPartner: true }} onOrder={(item, r) => setOrder({ item, restaurant: r })} />
                <p className="-mt-2 mb-2 pl-[76px] text-xs text-muted">{m.restaurant.name} · {m.restaurant.eta} min · ★ {m.restaurant.rating}</p>
              </div>
            ))}
          </Card>
        )}
      </section>

      <OrderModal open={!!order} onClose={() => setOrder(null)} item={order?.item} restaurant={order?.restaurant} />
      <PurchaseModal open={modal === 'topup'} onClose={() => setModal(null)} mode="topup" planId={pass.planId} />
      <ConfirmModal
        open={modal === 'pause'} onClose={() => setModal(null)}
        title={pass.paused ? 'Resume your pass?' : 'Pause your pass?'}
        body={pass.paused ? 'Your credits become usable again straight away.' : 'Going home for the holidays? Pausing freezes your credits and extends your renewal date, so you don’t lose meals.'}
        confirmLabel={pass.paused ? 'Resume' : 'Pause pass'}
        onConfirm={() => { dispatch({ type: 'PAUSE', paused: !pass.paused }); setModal(null); toast(pass.paused ? 'Pass resumed' : 'Pass paused. Credits frozen', 'info'); }}
      />
      <ConfirmModal
        open={modal === 'cancel'} onClose={() => setModal(null)} danger
        title="Cancel Meal Pass?"
        body={`You have ${pass.credits} meals left. In this demo, cancelling removes the pass immediately; in the real product, unused credits would stay usable until ${fmtDate(pass.renewsAt)}.`}
        confirmLabel="Cancel pass"
        onConfirm={() => { dispatch({ type: 'CANCEL_PASS' }); setModal(null); toast('Meal Pass cancelled', 'info'); }}
      />
      <Modal
        open={modal === 'change'} onClose={() => setModal(null)} wide title="Change plan"
        footer={
          <Button className="w-full" onClick={() => { dispatch({ type: 'CHANGE_PLAN', planId: newPlan }); setModal(null); toast(newPlan === pass.planId ? 'Keeping your current plan' : 'Plan change scheduled for renewal', 'info'); }}>
            {newPlan === pass.planId ? 'Keep current plan' : `Switch to ${PLANS.find((p) => p.id === newPlan)?.name} at renewal`}
          </Button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {PLANS.map((p) => <PlanCard key={p.id} plan={p} current={p.id === pass.planId} selected={p.id === newPlan} onSelect={setNewPlan} />)}
        </div>
        <p className="mt-3 text-xs text-muted">Changes apply from your next cycle so you never lose paid meals. <DemoTag>Simulated</DemoTag></p>
      </Modal>
      <p className="text-center text-xs text-muted">Top-up pack: {TOPUP_PACK.credits} meals for {inr(TOPUP_PACK.price)}.</p>
    </div>
  );
}
