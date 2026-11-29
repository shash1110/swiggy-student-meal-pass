import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ticket, CalendarPlus, Compass, Gift, ChevronRight, Flame, PiggyBank, X, Lightbulb, Sparkles, Clock } from 'lucide-react';
import { Card, Button, SectionHeader, Skeleton, ErrorState, CreditRing, Badge, EmptyState } from '../components/ui';
import { MenuItemRow, OrderTracker, RestaurantCard } from '../components/shared';
import OrderModal from '../components/OrderModal';
import { useApp, useStats } from '../context/AppContext';
import { api } from '../services';
import { PLANS } from '../data/mockData';
import { currentSlot, nextSlot, greeting, inr } from '../utils/helpers';

export default function Home() {
  const { state, dispatch } = useApp();
  const stats = useStats();
  const nav = useNavigate();
  const [picks, setPicks] = useState(null);
  const [nearby, setNearby] = useState(null);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);
  const pass = state.pass;
  const plan = pass && PLANS.find((p) => p.id === pass.planId);
  const live = currentSlot();
  const upcoming = nextSlot();
  const slotForPicks = live?.id || upcoming.slot.id;
  const first = state.profile.name.split(' ')[0];

  const load = () => {
    setError('');
    setPicks(null);
    setNearby(null);
    const opts = { simulateErrors: state.settings.simulateErrors };
    Promise.all([
      api.getPassMenu({ slot: slotForPicks, diet: state.prefs.diet }, opts),
      api.searchRestaurants({ filters: { passOnly: true }, sort: 'distance' }, opts),
    ])
      .then(([menu, rs]) => {
        const liked = state.prefs.cuisines;
        const scored = menu
          .map((m) => ({ ...m, score: (m.bestseller ? 2 : 0) + (liked.length && rs.find((r) => r.id === m.restaurant.id)?.cuisines.some((c) => liked.includes(c)) ? 3 : 0) + m.restaurant.rating }))
          .sort((a, b) => b.score - a.score);
        setPicks(scored.slice(0, 4));
        setNearby(rs.slice(0, 3));
      })
      .catch((e) => setError(e.message));
  };
  useEffect(load, [state.settings.simulateErrors, state.prefs.diet, state.prefs.cuisines.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const active = useMemo(() => state.orders.filter((o) => ['placed', 'preparing', 'out', 'scheduled'].includes(o.status)), [state.orders]);
  const justDelivered = state.orders.find((o) => o.status === 'delivered' && o.statusAt && Date.now() - o.statusAt < 60000);

  const openOrder = (item, restaurant) => setOrder({ item, restaurant: restaurant.passPartner !== undefined ? restaurant : { ...restaurant, passPartner: true } });

  return (
    <div className="space-y-7 animate-fadeUp">
      {/* Greeting */}
      <div>
        <p className="text-sm font-semibold text-muted">{greeting()}{first ? `, ${first}` : ''} 👋</p>
        <h1 className="text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl">
          {live ? <>The <span className="text-brand">{live.label}</span> slot is open</> : <>Next slot: <span className="text-brand">{upcoming.day} {upcoming.slot.label}</span></>}
        </h1>
        <p className="text-sm text-muted">{live ? `Order by ${live.end > 24 ? '1 AM' : `${live.end - 12} PM`} for free batched delivery.` : `${upcoming.slot.window} · schedule a meal now and it’s delivered free.`}</p>
      </div>

      {state.settings.showGuide && (
        <Card className="relative flex gap-3 border border-brand/20 bg-brand-light/60 p-4">
          <Lightbulb className="mt-0.5 shrink-0 text-brand" size={20} />
          <div className="pr-6 text-sm text-charcoal">
            <p className="font-bold">Demo guide</p>
            <p className="text-muted">Try this journey: <b>Use a credit</b> on a Pass Meal → watch the live tracker → check your savings in <b>Benefits</b> → redeem Campus Coins.</p>
          </div>
          <button className="absolute right-3 top-3 text-muted hover:text-charcoal" aria-label="Dismiss guide" onClick={() => dispatch({ type: 'SETTINGS', patch: { showGuide: false } })}><X size={16} /></button>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* Pass hero */}
        {pass ? (
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand via-orange-500 to-orange-600 p-5 text-white shadow-lift sm:p-6">
            <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-white/10" />
            <div className="relative flex items-center gap-5">
              <CreditRing used={pass.credits} total={pass.total}>
                <span className="text-3xl font-extrabold leading-none">{pass.credits}</span>
                <span className="text-[10px] font-semibold uppercase tracking-wide opacity-85">meals left</span>
              </CreditRing>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[.14em] opacity-85"><Ticket size={13} /> {plan.name}</p>
                <p className="mt-1 text-xl font-extrabold leading-tight sm:text-2xl">{pass.paused ? 'Your pass is paused' : `Saved ${inr(stats.saved)} so far`}</p>
                <p className="mt-0.5 text-sm opacity-90">Renews {new Date(pass.renewsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {inr(stats.creditValue)}/meal</p>
              </div>
            </div>
            <div className="relative mt-5 flex gap-2">
              <Button variant="light" className="flex-1" onClick={() => nav('/pass')} disabled={pass.paused}>
                <Ticket size={16} /> Use a credit
              </Button>
              <Button variant="glass" onClick={() => nav('/pass')}>Manage</Button>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-charcoal p-6 text-white shadow-lift">
            <Badge tone="orange"><Sparkles size={11} /> New for students</Badge>
            <p className="mt-3 text-2xl font-extrabold leading-tight">Eat on Swiggy every day for {inr(PLANS[1].price / PLANS[1].credits)}/meal</p>
            <p className="mt-1 text-sm text-white/75">Prepaid Pass Meals with free delivery in batched campus slots.</p>
            <Button className="mt-5" onClick={() => nav('/pass')}>See plans <ChevronRight size={16} /></Button>
          </div>
        )}

        {/* Stats + quick actions */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4">
            <Flame className="text-brand" size={20} />
            <p className="mt-2 text-2xl font-extrabold">{stats.streak} <span className="text-sm font-semibold text-muted">days</span></p>
            <p className="text-xs text-muted">Meal streak</p>
          </Card>
          <Card className="p-4">
            <PiggyBank className="text-success" size={20} />
            <p className="mt-2 text-2xl font-extrabold">{stats.passMeals}</p>
            <p className="text-xs text-muted">Pass meals eaten</p>
          </Card>
          {[
            { icon: CalendarPlus, label: 'Schedule a meal', to: '/pass' },
            { icon: Compass, label: 'Discover food', to: '/discover' },
            { icon: Gift, label: `Rewards · ${state.coins} coins`, to: '/benefits' },
            { icon: Clock, label: 'Order history', to: '/profile#history' },
          ].map(({ icon: I, label, to }) => (
            <Link key={label} to={to} className="flex items-center gap-2 rounded-2xl bg-white p-3 text-sm font-semibold text-charcoal shadow-card transition hover:text-brand">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand"><I size={17} /></span>
              <span className="leading-tight">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Active orders */}
      {(active.length > 0 || justDelivered) && (
        <section>
          <SectionHeader title="Your meals" subtitle="Live and scheduled" />
          <div className="grid gap-3 md:grid-cols-2">
            {active.map((o) => <OrderTracker key={o.id} order={o} />)}
            {justDelivered && !active.includes(justDelivered) && <OrderTracker order={justDelivered} />}
          </div>
        </section>
      )}

      {/* Picks */}
      <section>
        <SectionHeader
          title={`Pass picks for ${live ? live.label.toLowerCase() : `${upcoming.day.toLowerCase()} ${upcoming.slot.label.toLowerCase()}`}`}
          subtitle={state.prefs.cuisines.length ? `Based on your love for ${state.prefs.cuisines.slice(0, 2).join(' & ')}` : 'Bestsellers near your campus'}
          action={<Link to="/pass" className="text-sm font-bold text-brand">See all</Link>}
        />
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : !picks ? (
          <Card className="divide-y divide-gray-100 px-4">{[0, 1, 2].map((i) => <div key={i} className="flex gap-3 py-3"><Skeleton className="h-12 w-12" /><div className="flex-1 space-y-2"><Skeleton className="h-3 w-1/2" /><Skeleton className="h-3 w-1/3" /></div></div>)}</Card>
        ) : picks.length === 0 ? (
          <EmptyState emoji="🥲" title="No Pass Meals match your preferences" body="Try changing your diet preference in Profile." />
        ) : (
          <Card className="grid grid-cols-1 divide-y divide-gray-100 px-4 md:grid-cols-2 md:gap-x-6 md:divide-y-0">
            {picks.map((m) => (
              <div key={m.id} className="min-w-0 md:border-b md:border-gray-100">
                <MenuItemRow compact item={m} restaurant={{ ...m.restaurant, passPartner: true }} onOrder={openOrder} />
              </div>
            ))}
          </Card>
        )}
      </section>

      {/* Nearby partners */}
      <section>
        <SectionHeader title="Pass partners near campus" action={<Link to="/discover" className="text-sm font-bold text-brand">Explore</Link>} />
        {!nearby && !error ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-56" />)}</div>
        ) : nearby ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{nearby.map((r) => <RestaurantCard key={r.id} r={r} />)}</div>
        ) : null}
      </section>

      {/* Ecosystem offers */}
      <section className="grid gap-3 sm:grid-cols-2">
        <Card className="flex items-center gap-4 bg-gradient-to-r from-violet-50 to-white p-4">
          <span className="text-3xl">🛒</span>
          <div className="flex-1">
            <p className="font-bold text-charcoal">Exam-week Instamart kit</p>
            <p className="text-sm text-muted">Redeem 120 coins for ₹50 off snacks & stationery.</p>
          </div>
          <Link to="/benefits" className="text-brand" aria-label="Go to rewards"><ChevronRight /></Link>
        </Card>
        <Card className="flex items-center gap-4 bg-gradient-to-r from-sky-50 to-white p-4">
          <span className="text-3xl">🎓</span>
          <div className="flex-1">
            <p className="font-bold text-charcoal">Graduate to Swiggy One</p>
            <p className="text-sm text-muted">Pass streaks unlock a discounted One membership after college.</p>
          </div>
          <Badge tone="grey">Concept</Badge>
        </Card>
      </section>

      <OrderModal open={!!order} onClose={() => setOrder(null)} item={order?.item} restaurant={order?.restaurant} />
    </div>
  );
}
