import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Coins, PiggyBank, Flame, Utensils, Copy, Gift, CheckCircle2, Ticket } from 'lucide-react';
import { Card, Button, SectionHeader, EmptyState, Modal, Badge, DemoTag, Skeleton } from '../components/ui';
import { useApp, useStats } from '../context/AppContext';
import { api } from '../services';
import { inr, fmtDate, timeAgo, cx } from '../utils/helpers';

export default function Benefits() {
  const { state, dispatch, toast } = useApp();
  const stats = useStats();
  const [rewards, setRewards] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [voucher, setVoucher] = useState(null);
  useEffect(() => { api.getRewards().then(setRewards); }, []);

  const budget = state.prefs.budget;
  const budgetPct = Math.min(100, Math.round((stats.spent / budget) * 100));
  const maxWeek = Math.max(1, ...stats.weeks.map((w) => w.saved));
  const history = state.orders.filter((o) => o.status !== 'scheduled').slice(0, 8);
  const referral = `${(state.profile.name.split(' ')[0] || 'CAMPUS').toUpperCase().slice(0, 6)}${String(state.profile.phone || '2026').slice(-3)}`;

  function redeem(r) {
    const code = `${r.service.slice(0, 3).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    dispatch({ type: 'REDEEM', reward: r, code });
    setConfirm(null);
    setVoucher({ ...r, code });
    toast(`Redeemed: ${r.title}`);
  }

  const copy = async (text, msg) => {
    try { await navigator.clipboard.writeText(text); toast(msg, 'info'); } catch { toast('Copy not available in this browser', 'error'); }
  };

  return (
    <div className="space-y-7 animate-fadeUp">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl">Student benefits</h1>
        <p className="text-sm text-muted">Every Pass Meal saves money and earns Campus Coins across Swiggy.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: PiggyBank, label: 'Total saved', value: inr(stats.saved), tone: 'text-success bg-green-50' },
          { icon: Utensils, label: 'Pass meals', value: stats.passMeals, tone: 'text-brand bg-brand-light' },
          { icon: Flame, label: 'Day streak', value: stats.streak, tone: 'text-red-500 bg-red-50' },
          { icon: Coins, label: 'Campus Coins', value: state.coins, tone: 'text-amber-600 bg-amber-50' },
        ].map(({ icon: I, label, value, tone }) => (
          <Card key={label} className="p-4">
            <span className={cx('flex h-9 w-9 items-center justify-center rounded-xl', tone)}><I size={18} /></span>
            <p className="mt-3 text-2xl font-extrabold text-charcoal">{value}</p>
            <p className="text-xs font-semibold text-muted">{label}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <p className="font-bold text-charcoal">Savings per week</p>
          <p className="text-xs text-muted">vs. ordering the same meals without the Pass</p>
          {stats.passMeals === 0 ? (
            <div className="mt-4"><EmptyState emoji="📊" title="No savings yet" body="Use your first Pass credit to start tracking." /></div>
          ) : (
            <div className="mt-5 flex h-44 items-end gap-3">
              {stats.weeks.map((w) => (
                <div key={w.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-xs font-bold text-charcoal">{inr(w.saved)}</span>
                  <div className="w-full max-w-[56px] rounded-t-xl bg-gradient-to-t from-brand to-orange-300 transition-all duration-700" style={{ height: `${Math.max(4, (w.saved / maxWeek) * 75)}%` }} title={`${w.meals} meals`} />
                  <span className="text-[11px] font-semibold text-muted">{w.label}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-bold text-charcoal">Monthly food budget</p>
              <p className="text-xs text-muted">Set in Profile → Preferences</p>
            </div>
            <Badge tone={budgetPct > 90 ? 'red' : 'green'}>{budgetPct}% used</Badge>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-charcoal">{inr(stats.spent)} <span className="text-base font-semibold text-muted">/ {inr(budget)}</span></p>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-100">
            <div className={cx('h-full rounded-full transition-all duration-700', budgetPct > 90 ? 'bg-red-500' : 'bg-success')} style={{ width: `${budgetPct}%` }} />
          </div>
          <p className="mt-3 text-sm text-muted">
            {stats.passMeals > 0 ? <>Your Pass meals average <b className="text-charcoal">{inr(stats.creditValue)}</b>, about the price of a mess meal plus chai.</> : 'Spending on Pass meals and regular orders shows here.'}
          </p>
          <Link to="/profile" className="mt-3 inline-block text-sm font-bold text-brand">Edit budget</Link>
        </Card>
      </div>

      <section>
        <SectionHeader title="Redeem Campus Coins" subtitle="10 coins per Pass Meal · 2× on Hostel Saver" action={<Badge tone="orange" className="text-xs"><Coins size={12} /> {state.coins}</Badge>} />
        {!rewards ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36" />)}</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rewards.map((r) => {
              const short = state.coins < r.cost;
              const needsPass = r.grantsCredit && !state.pass;
              return (
                <Card key={r.id} className="flex flex-col p-4">
                  <div className="flex items-start justify-between">
                    <span className="text-3xl">{r.emoji}</span>
                    <Badge tone={r.service === 'Food' || r.service === 'Meal Pass' ? 'orange' : 'grey'}>Swiggy {r.service}</Badge>
                  </div>
                  <p className="mt-2 font-bold text-charcoal">{r.title}</p>
                  <p className="flex-1 text-sm text-muted">{r.desc}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="flex items-center gap-1 text-sm font-extrabold text-amber-600"><Coins size={15} /> {r.cost}</span>
                    <Button size="sm" disabled={short || needsPass} onClick={() => setConfirm(r)}>
                      {needsPass ? 'Needs a pass' : short ? `${r.cost - state.coins} more` : 'Redeem'}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section>
          <SectionHeader title="Your vouchers" />
          {state.redeemed.length === 0 ? (
            <EmptyState emoji="🎟️" title="No vouchers yet" body="Redeemed rewards show up here with their codes." />
          ) : (
            <Card className="divide-y divide-gray-100">
              {state.redeemed.map((v, i) => (
                <div key={`${v.code}-${i}`} className="flex items-center gap-3 p-3.5">
                  <span className="text-2xl">{v.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{v.title}</p>
                    <p className="text-xs text-muted">{fmtDate(v.at)} · <span className="font-mono">{v.code}</span></p>
                  </div>
                  <button onClick={() => copy(v.code, 'Code copied')} className="rounded-lg p-2 text-muted hover:bg-gray-100" aria-label="Copy code"><Copy size={16} /></button>
                </div>
              ))}
            </Card>
          )}
        </section>

        <section>
          <SectionHeader title="Usage history" action={<Link to="/profile#history" className="text-sm font-bold text-brand">All orders</Link>} />
          {history.length === 0 ? (
            <EmptyState emoji="🧾" title="No orders yet" body="Your Pass and regular orders will appear here." action={<Link to="/pass"><Button size="sm">Use your first credit</Button></Link>} />
          ) : (
            <Card className="divide-y divide-gray-100">
              {history.map((o) => (
                <div key={o.id} className="flex items-center gap-3 p-3.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-lg">{o.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{o.itemName}</p>
                    <p className="truncate text-xs text-muted">{o.restaurantName} · {timeAgo(o.createdAt)}</p>
                  </div>
                  {o.status === 'cancelled' ? <Badge tone="red">Cancelled</Badge> : o.usedCredit ? <Badge><Ticket size={10} /> Credit</Badge> : <span className="text-sm font-bold">{inr(o.paid)}</span>}
                </div>
              ))}
            </Card>
          )}
        </section>
      </div>

      <Card className="flex flex-col gap-4 bg-charcoal p-5 text-white sm:flex-row sm:items-center">
        <Gift className="shrink-0 text-brand" size={32} />
        <div className="flex-1">
          <p className="font-bold">Invite your hostel, get 50 coins each</p>
          <p className="text-sm text-white/70">Batched slots get cheaper for Swiggy the more students on your floor join.</p>
        </div>
        <button onClick={() => copy(`Join me on Swiggy Meal Pass! Use code ${referral}`, 'Invite message copied')} className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-white/40 px-4 py-2.5 font-mono text-sm font-bold hover:bg-white/10">
          {referral} <Copy size={15} />
        </button>
      </Card>

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Redeem reward?"
        footer={<div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setConfirm(null)}>Cancel</Button><Button className="flex-1" onClick={() => redeem(confirm)}>Spend {confirm?.cost} coins</Button></div>}>
        {confirm && (
          <div className="flex items-center gap-3">
            <span className="text-4xl">{confirm.emoji}</span>
            <div><p className="font-bold">{confirm.title}</p><p className="text-sm text-muted">{confirm.desc}</p><p className="mt-1 text-xs text-muted">Balance after: {state.coins - confirm.cost} coins</p></div>
          </div>
        )}
      </Modal>
      <Modal open={!!voucher} onClose={() => setVoucher(null)} title="Reward unlocked" footer={<Button className="w-full" onClick={() => setVoucher(null)}>Done</Button>}>
        {voucher && (
          <div className="flex flex-col items-center py-4 text-center">
            <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 animate-pop"><CheckCircle2 size={44} className="text-success" /></div>
            <p className="text-lg font-extrabold">{voucher.title}</p>
            {voucher.grantsCredit ? <p className="mt-1 text-sm text-muted">+1 credit added to your pass.</p> : (
              <button onClick={() => copy(voucher.code, 'Code copied')} className="mt-3 flex items-center gap-2 rounded-xl border-2 border-dashed border-brand px-4 py-2 font-mono text-lg font-bold text-brand">{voucher.code} <Copy size={16} /></button>
            )}
            <DemoTag className="mt-4">Demo voucher: not redeemable</DemoTag>
          </div>
        )}
      </Modal>
    </div>
  );
}
