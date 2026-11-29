import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { BadgeCheck, Pencil, GraduationCap, MapPin, Mail, Phone, Server, FlaskConical, RotateCcw, Bell, Utensils, ShieldAlert, Ticket } from 'lucide-react';
import { Card, Button, SectionHeader, Modal, Field, inputCls, Toggle, Chip, Badge, EmptyState, ConfirmModal, DemoTag } from '../components/ui';
import { useApp } from '../context/AppContext';
import { COLLEGES, CUISINES } from '../data/mockData';
import { api, isLive } from '../services';
import { inr, fmtDate, cx } from '../utils/helpers';

function EditProfile({ open, onClose }) {
  const { state, dispatch, toast } = useApp();
  const [f, setF] = useState(state.profile);
  const [e, setE] = useState({});
  useEffect(() => { if (open) { setF(state.profile); setE({}); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k) => (ev) => { setF((x) => ({ ...x, [k]: ev.target.value })); setE((x) => ({ ...x, [k]: undefined })); };
  function save() {
    const errs = {};
    if (f.name.trim().length < 2) errs.name = 'Enter your full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) errs.email = 'Enter a valid email';
    if (!/^[6-9]\d{9}$/.test(f.phone.trim())) errs.phone = 'Enter a 10-digit Indian mobile number';
    if (!f.college) errs.college = 'Select your college';
    setE(errs);
    if (Object.keys(errs).length) return;
    const collegeChanged = f.college !== state.profile.college || f.email !== state.profile.email;
    dispatch({ type: 'PROFILE', patch: { ...f, verified: collegeChanged ? false : f.verified } });
    toast(collegeChanged ? 'Saved. Please re-verify your student status' : 'Profile updated', collegeChanged ? 'info' : 'success');
    onClose();
  }
  return (
    <Modal open={open} onClose={onClose} title="Edit profile" footer={<div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button><Button className="flex-1" onClick={save}>Save changes</Button></div>}>
      <div className="grid gap-4">
        <Field label="Full name" error={e.name}><input className={inputCls(e.name)} value={f.name} onChange={set('name')} /></Field>
        <Field label="College" error={e.college}>
          <select className={inputCls(e.college)} value={f.college} onChange={set('college')}>
            <option value="">Select college</option>
            {COLLEGES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="College email" error={e.email}><input className={inputCls(e.email)} value={f.email} onChange={set('email')} /></Field>
        <Field label="Mobile" error={e.phone}><input className={inputCls(e.phone)} inputMode="numeric" maxLength={10} value={f.phone} onChange={set('phone')} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Course"><input className={inputCls()} value={f.course} onChange={set('course')} /></Field>
          <Field label="Year"><input className={inputCls()} value={f.year} onChange={set('year')} /></Field>
        </div>
        <Field label="Hostel / delivery point"><input className={inputCls()} value={f.hostel} onChange={set('hostel')} /></Field>
      </div>
    </Modal>
  );
}

export default function Profile() {
  const { state, dispatch, toast } = useApp();
  const { hash } = useLocation();
  const nav = useNavigate();
  const [edit, setEdit] = useState(false);
  const [reset, setReset] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const p = state.profile;
  const college = COLLEGES.find((c) => c.id === p.college);
  const orders = showAll ? state.orders : state.orders.slice(0, 6);

  useEffect(() => {
    if (hash === '#history') setTimeout(() => document.getElementById('history')?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, [hash]);

  async function reverify() {
    if (!p.email || !p.college) { setEdit(true); return; }
    setVerifying(true);
    try {
      const r = await api.verifyStudent(p, { simulateErrors: state.settings.simulateErrors });
      dispatch({ type: 'PROFILE', patch: { verified: true, verifyMethod: r.method } });
      toast('Student status verified');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setVerifying(false);
    }
  }

  const prefs = state.prefs;
  const setPref = (patch) => dispatch({ type: 'PREFS', patch });

  return (
    <div className="space-y-7 animate-fadeUp">
      <h1 className="text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl">Profile</h1>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-orange-400 text-2xl font-extrabold text-white">
              {(p.name || 'S').split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-xl font-extrabold text-charcoal">{p.name || 'Guest student'}</p>
                {p.verified ? <Badge tone="green"><BadgeCheck size={12} /> Verified student</Badge> : <Badge tone="red"><ShieldAlert size={12} /> Not verified</Badge>}
              </div>
              <p className="text-sm text-muted">{[p.course, p.year].filter(Boolean).join(' · ') || 'Add your course details'}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setEdit(true)}><Pencil size={14} /> <span className="hidden sm:inline">Edit</span></Button>
          </div>
          <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            {[
              { icon: GraduationCap, v: college?.name || '—' },
              { icon: MapPin, v: p.hostel || 'No delivery point set' },
              { icon: Mail, v: p.email || '—' },
              { icon: Phone, v: p.phone ? `+91 ${p.phone}` : '—' },
            ].map(({ icon: I, v }, i) => (
              <div key={i} className="flex items-center gap-2.5 rounded-xl bg-canvas px-3 py-2.5"><I size={16} className="shrink-0 text-muted" /><span className="truncate">{v}</span></div>
            ))}
          </div>
          {!p.verified && (
            <div className="mt-4 flex flex-col gap-3 rounded-xl bg-amber-50 p-3 sm:flex-row sm:items-center">
              <p className="flex-1 text-sm text-amber-800">Verify your student status to buy or renew a Meal Pass.</p>
              <Button size="sm" onClick={reverify} loading={verifying}>Verify now</Button>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <p className="flex items-center gap-2 font-bold text-charcoal"><Ticket size={18} className="text-brand" /> Meal Pass</p>
          {state.pass ? (
            <>
              <p className="mt-2 text-3xl font-extrabold">{state.pass.credits}<span className="text-sm font-semibold text-muted"> meals left</span></p>
              <p className="text-sm text-muted">Renews {fmtDate(state.pass.renewsAt)}{state.pass.paused ? ' · paused' : ''}</p>
              <Link to="/pass"><Button variant="outline" size="sm" className="mt-4 w-full">Manage pass</Button></Link>
            </>
          ) : (
            <>
              <p className="mt-2 text-sm text-muted">No active pass.</p>
              <Link to="/pass"><Button size="sm" className="mt-4 w-full">See plans</Button></Link>
            </>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <p className="flex items-center gap-2 font-bold text-charcoal"><Utensils size={18} className="text-brand" /> Food preferences</p>
          <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wide text-muted">Diet</p>
          <div className="flex flex-wrap gap-2">
            {[['any', 'Veg + Non-veg'], ['veg', 'Vegetarian'], ['nonveg', 'Non-veg lover']].map(([id, l]) => (
              <Chip key={id} active={prefs.diet === id} onClick={() => { setPref({ diet: id }); toast('Preference saved', 'info'); }}>{l}</Chip>
            ))}
          </div>
          <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wide text-muted">Spice level</p>
          <div className="flex flex-wrap gap-2">
            {['mild', 'medium', 'spicy'].map((s) => <Chip key={s} active={prefs.spice === s} onClick={() => setPref({ spice: s })}>{s === 'mild' ? '🌶' : s === 'medium' ? '🌶🌶' : '🌶🌶🌶'} {s}</Chip>)}
          </div>
          <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wide text-muted">Favourite cuisines (used for recommendations)</p>
          <div className="flex flex-wrap gap-2">
            {CUISINES.map((c) => {
              const on = prefs.cuisines.includes(c);
              return <Chip key={c} active={on} onClick={() => setPref({ cuisines: on ? prefs.cuisines.filter((x) => x !== c) : [...prefs.cuisines, c] })}>{c}</Chip>;
            })}
          </div>
          <div className="mt-5">
            <div className="flex justify-between text-xs font-bold uppercase tracking-wide text-muted"><span>Monthly food budget</span><span className="text-charcoal">{inr(prefs.budget)}</span></div>
            <input type="range" min={2000} max={12000} step={500} value={prefs.budget} onChange={(e) => setPref({ budget: Number(e.target.value) })} className="mt-2 w-full accent-[#FC8019]" aria-label="Monthly food budget" />
            <div className="flex justify-between text-[11px] text-muted"><span>₹2,000</span><span>₹12,000</span></div>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <p className="flex items-center gap-2 font-bold text-charcoal"><Bell size={18} className="text-brand" /> Notifications</p>
            {[
              ['slotReminders', 'Slot reminders', '30 min before lunch & dinner slots'],
              ['offers', 'Student offers', 'Rewards and partner deals'],
              ['weeklySummary', 'Weekly savings summary', 'Every Sunday evening'],
            ].map(([k, l, d]) => (
              <div key={k} className="mt-4 flex items-center justify-between gap-3">
                <div><p className="text-sm font-semibold">{l}</p><p className="text-xs text-muted">{d}</p></div>
                <Toggle label={l} checked={state.notifications[k]} onChange={(v) => { dispatch({ type: 'NOTIFS', patch: { [k]: v } }); toast(`${l} ${v ? 'on' : 'off'}`, 'info'); }} />
              </div>
            ))}
          </Card>

          <Card className="p-5">
            <p className="flex items-center gap-2 font-bold text-charcoal"><Server size={18} className="text-brand" /> Integration status</p>
            <div className="mt-3 space-y-2 text-sm">
              {['Restaurant discovery', 'Menu discovery', 'Recommendations', 'Ordering & tracking', 'Payments'].map((x) => (
                <div key={x} className="flex items-center justify-between rounded-xl bg-canvas px-3 py-2">
                  <span>{x}</span>
                  {isLive ? <Badge tone="green">Swiggy MCP</Badge> : <DemoTag>Simulated</DemoTag>}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">Data source: <b>{api.label}</b>. The service layer is ready for Swiggy MCP; see <code className="rounded bg-gray-100 px-1">src/services/mcpProvider.js</code>.</p>
          </Card>
        </div>
      </div>

      <section id="history" className="scroll-mt-20">
        <SectionHeader title="Order history" subtitle={`${state.orders.length} orders`} />
        {state.orders.length === 0 ? (
          <EmptyState emoji="🧾" title="No orders yet" body="Use a Pass credit or order from Discover." action={<Button size="sm" onClick={() => nav('/pass')}>Order a Pass Meal</Button>} />
        ) : (
          <Card className="divide-y divide-gray-100">
            {orders.map((o) => (
              <div key={o.id} className="flex items-center gap-3 p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-lg">{o.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{o.itemName}</p>
                  <p className="truncate text-xs text-muted">{o.restaurantName} · {fmtDate(o.createdAt)} · #{o.id}{o.sample ? ' · sample' : ''}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">{o.usedCredit ? (o.topUp ? `1 cr + ${inr(o.topUp)}` : '1 credit') : inr(o.paid)}</p>
                  <p className={cx('text-[11px] font-semibold capitalize', o.status === 'delivered' ? 'text-success' : o.status === 'cancelled' ? 'text-red-500' : 'text-brand')}>{o.status === 'out' ? 'On the way' : o.status}</p>
                </div>
              </div>
            ))}
            {state.orders.length > 6 && (
              <button onClick={() => setShowAll((s) => !s)} className="w-full p-3 text-sm font-bold text-brand">{showAll ? 'Show less' : `Show all ${state.orders.length}`}</button>
            )}
          </Card>
        )}
      </section>

      <Card className="p-5">
        <p className="flex items-center gap-2 font-bold text-charcoal"><FlaskConical size={18} className="text-violet-600" /> Demo settings</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div><p className="text-sm font-semibold">Simulate network errors</p><p className="text-xs text-muted">Shows error and retry states across the app</p></div>
          <Toggle label="Simulate network errors" checked={state.settings.simulateErrors} onChange={(v) => { dispatch({ type: 'SETTINGS', patch: { simulateErrors: v } }); toast(v ? 'Network errors ON' : 'Network errors OFF', 'info'); }} />
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div><p className="text-sm font-semibold">Show demo guide on Home</p><p className="text-xs text-muted">Suggested walkthrough for judges</p></div>
          <Toggle label="Show demo guide" checked={state.settings.showGuide} onChange={(v) => dispatch({ type: 'SETTINGS', patch: { showGuide: v } })} />
        </div>
        <Button variant="danger" className="mt-5" onClick={() => setReset(true)}><RotateCcw size={15} /> Reset demo &amp; restart onboarding</Button>
      </Card>

      <p className="pb-2 text-center text-xs text-muted">Swiggy Meal Pass is a student concept prototype for the Swiggy Food for Thought 2.0 case competition. It is not an official Swiggy product.</p>

      <EditProfile open={edit} onClose={() => setEdit(false)} />
      <ConfirmModal open={reset} onClose={() => setReset(false)} danger title="Reset all demo data?" confirmLabel="Reset"
        body="This clears your profile, pass, orders and coins from this browser and takes you back to onboarding."
        onConfirm={() => { dispatch({ type: 'RESET' }); setReset(false); nav('/welcome', { replace: true }); }} />
    </div>
  );
}
