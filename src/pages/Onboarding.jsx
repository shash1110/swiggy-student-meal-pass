import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, ShieldCheck, Ticket, Clock4, PiggyBank, CheckCircle2, GraduationCap, Smartphone } from 'lucide-react';
import { Brand } from '../components/Layout';
import { Button, Field, inputCls, DemoTag } from '../components/ui';
import { PlanCard } from '../components/shared';
import { useApp } from '../context/AppContext';
import { api } from '../services';
import { COLLEGES, PLANS, PROBLEM_STATS, PASS_RULES } from '../data/mockData';
import { cx, inr } from '../utils/helpers';

const STEPS = ['Why', 'Verify', 'Plan', 'Pay'];

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Enter your full name';
  if (!f.college) e.college = 'Select your college';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Enter a valid email address';
  if (!/^[6-9]\d{9}$/.test(f.phone.trim())) e.phone = 'Enter a 10-digit Indian mobile number';
  if (!f.course.trim()) e.course = 'Enter your course';
  if (!f.year) e.year = 'Select your year';
  return e;
}

export default function Onboarding() {
  const { state, dispatch, toast } = useApp();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: '', college: '', email: '', phone: '', course: '', year: '', hostel: '' });
  const [errors, setErrors] = useState({});
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [planId, setPlanId] = useState('regular');
  const [loadSample, setLoadSample] = useState(true);
  const [upi, setUpi] = useState('');
  const [payErr, setPayErr] = useState('');
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState(false);
  const plan = PLANS.find((p) => p.id === planId);
  const opts = { simulateErrors: state.settings.simulateErrors };

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function verify(e) {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setVerifying(true);
    try {
      const r = await api.verifyStudent(form, opts);
      setVerifyResult(r);
      toast('Student status verified');
      setTimeout(() => setStep(2), 700);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setVerifying(false);
    }
  }

  async function pay() {
    if (!/^[\w.-]{2,}@[a-z]{2,}$/i.test(upi.trim())) return setPayErr('Enter a valid UPI ID, e.g. ananya@okaxis');
    setPayErr('');
    setPaying(true);
    try {
      await api.purchasePass({ planId }, opts);
      setDone(true);
    } catch (err) {
      setPayErr(err.message);
      toast('Payment failed — you were not charged', 'error');
    } finally {
      setPaying(false);
    }
  }

  function finish(withPlan) {
    dispatch({
      type: 'ONBOARD',
      profile: { ...form, verified: !!verifyResult, verifyMethod: verifyResult?.method || '' },
      planId: withPlan ? planId : null,
      loadSample: withPlan && loadSample,
    });
    nav('/', { replace: true });
  }

  const college = COLLEGES.find((c) => c.id === form.college);

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* Story panel */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand via-orange-500 to-orange-600 px-6 pb-10 pt-6 text-white lg:flex lg:min-h-screen lg:flex-col lg:px-12 lg:py-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="relative flex items-center justify-between">
          <Brand light />
          <DemoTag className="border-white/40 bg-white/15 text-white">Concept prototype</DemoTag>
        </div>
        <div className="relative mt-8 lg:my-auto">
          <p className="text-sm font-semibold uppercase tracking-[.16em] text-white/80">Swiggy Food for Thought 2.0</p>
          <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">Daily meals.<br />Student budget.</h1>
          <p className="mt-3 max-w-md text-white/90">A prepaid monthly pass that makes everyday Swiggy meals cost about as much as the mess: one credit per meal, free delivery in batched campus slots.</p>
          <div className="mt-6 hidden gap-3 lg:grid lg:grid-cols-3">
            {PROBLEM_STATS.map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/15 p-3 backdrop-blur">
                <p className="text-2xl font-extrabold">{s.value}</p>
                <p className="text-xs leading-snug text-white/85">{s.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 hidden text-[11px] text-white/70 lg:block">Illustrative figures for the demo.</p>
        </div>
      </section>

      {/* Steps */}
      <section className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-8 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-10">
        {!done && (
          <ol className="mb-6 flex items-center gap-2" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li key={s} className="flex flex-1 items-center gap-2">
                <span className={cx('flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold', i < step ? 'bg-success text-white' : i === step ? 'bg-brand text-white' : 'bg-gray-200 text-muted')}>
                  {i < step ? '✓' : i + 1}
                </span>
                <span className={cx('hidden text-sm font-semibold sm:block', i === step ? 'text-charcoal' : 'text-muted')}>{s}</span>
                {i < STEPS.length - 1 && <span className="h-0.5 flex-1 rounded bg-gray-200" />}
              </li>
            ))}
          </ol>
        )}

        <div key={done ? 'done' : step} className="animate-fadeUp">
          {step === 0 && (
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-charcoal">The problem</h2>
              <p className="mt-2 text-muted">Students would order daily, but delivery, platform and surge fees turn a {inr(PASS_RULES.mealCap)} meal into ~{inr(PASS_RULES.mealCap + PASS_RULES.regularDeliveryFee + PASS_RULES.regularPlatformFee)}. So Swiggy becomes a treat, and the mess stays the habit.</p>
              <div className="mt-4 grid gap-3 lg:hidden">
                {PROBLEM_STATS.map((s) => (
                  <div key={s.label} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card">
                    <p className="w-16 shrink-0 text-xl font-extrabold text-brand">{s.value}</p>
                    <p className="text-sm text-muted">{s.label}</p>
                  </div>
                ))}
              </div>
              <h3 className="mt-6 text-lg font-extrabold text-charcoal">How Meal Pass fixes it</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Ticket, t: 'Prepaid credits', d: `1 credit = any Pass Meal up to ${inr(PASS_RULES.mealCap)}` },
                  { icon: Clock4, t: 'Batched slots', d: 'Lunch, dinner & late-night drops = free delivery' },
                  { icon: PiggyBank, t: 'Track savings', d: 'Budget meter, streaks & Campus Coins' },
                ].map(({ icon: I, t, d }) => (
                  <div key={t} className="rounded-2xl bg-white p-4 shadow-card">
                    <I className="text-brand" size={22} />
                    <p className="mt-2 font-bold text-charcoal">{t}</p>
                    <p className="text-sm text-muted">{d}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Button size="lg" className="sm:flex-1" onClick={() => setStep(1)}>Get my Meal Pass <ArrowRight size={18} /></Button>
                <Button size="lg" variant="outline" onClick={() => finish(false)}>Just explore</Button>
              </div>
            </div>
          )}

          {step === 1 && (
            <form onSubmit={verify} noValidate>
              <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-charcoal"><GraduationCap className="text-brand" /> Verify you’re a student</h2>
              <p className="mt-1 text-sm text-muted">Meal Pass pricing is for enrolled students. Use your college email for instant verification.</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Full name" error={errors.name}><input className={inputCls(errors.name)} value={form.name} onChange={set('name')} placeholder="Ananya Sharma" /></Field>
                <Field label="College" error={errors.college}>
                  <select className={inputCls(errors.college)} value={form.college} onChange={set('college')}>
                    <option value="">Select college</option>
                    {COLLEGES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </Field>
                <Field label="College email" error={errors.email} hint={college?.domain ? `Tip: ends with @${college.domain} for instant verification` : undefined}>
                  <input className={inputCls(errors.email)} type="email" value={form.email} onChange={set('email')} placeholder={college?.domain ? `name@${college.domain}` : 'name@college.ac.in'} />
                </Field>
                <Field label="Mobile" error={errors.phone}>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted">+91</span>
                    <input className={cx(inputCls(errors.phone), 'pl-12')} inputMode="numeric" maxLength={10} value={form.phone} onChange={set('phone')} placeholder="98XXXXXXXX" />
                  </div>
                </Field>
                <Field label="Course" error={errors.course}><input className={inputCls(errors.course)} value={form.course} onChange={set('course')} placeholder="B.Com (Hons)" /></Field>
                <Field label="Year" error={errors.year}>
                  <select className={inputCls(errors.year)} value={form.year} onChange={set('year')}>
                    <option value="">Select year</option>
                    {['1st year', '2nd year', '3rd year', '4th year', 'Postgraduate'].map((y) => <option key={y}>{y}</option>)}
                  </select>
                </Field>
                <Field label="Hostel / delivery point (optional)"><input className={inputCls()} value={form.hostel} onChange={set('hostel')} placeholder="Hostel Block C, Room 214" /></Field>
              </div>
              {verifyResult && (
                <p className="mt-4 flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm font-semibold text-green-700">
                  <CheckCircle2 size={18} /> Verified {verifyResult.method === 'college-email' ? 'via college email' : '(ID review simulated)'}
                </p>
              )}
              <div className="mt-6 flex gap-2">
                <Button type="button" size="lg" variant="outline" onClick={() => setStep(0)}><ArrowLeft size={18} /></Button>
                <Button type="submit" size="lg" className="flex-1" loading={verifying}>{verifying ? 'Verifying…' : <>Verify &amp; continue <ShieldCheck size={18} /></>}</Button>
              </div>
              <button type="button" className="mt-3 text-xs font-semibold text-brand hover:underline"
                onClick={() => { setForm({ name: 'Ananya Sharma', college: 'du-north', email: 'ananya.sharma@du.ac.in', phone: '9876543210', course: 'B.Com (Hons)', year: '2nd year', hostel: 'Hostel Block C, Room 214' }); setErrors({}); }}>
                Fill sample details (for judges)
              </button>
            </form>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-charcoal">Pick your monthly pass</h2>
              <p className="mt-1 text-sm text-muted">Same meal outside the Pass: ~{inr(PASS_RULES.mealCap + 49)} with fees. Unused meals roll over (up to {PASS_RULES.rollover}).</p>
              <div className="mt-5 grid gap-3 md:grid-cols-3">
                {PLANS.map((p) => <PlanCard key={p.id} plan={p} selected={planId === p.id} onSelect={setPlanId} />)}
              </div>
              <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl bg-white p-4 shadow-card">
                <input type="checkbox" checked={loadSample} onChange={(e) => setLoadSample(e.target.checked)} className="mt-1 h-4 w-4 accent-[#FC8019]" />
                <span>
                  <span className="block text-sm font-bold text-charcoal">Load 2 weeks of sample activity</span>
                  <span className="block text-xs text-muted">Recommended for demos: fills savings, history and streaks. Untick to start empty.</span>
                </span>
              </label>
              <div className="mt-6 flex gap-2">
                <Button size="lg" variant="outline" onClick={() => setStep(1)}><ArrowLeft size={18} /></Button>
                <Button size="lg" className="flex-1" onClick={() => setStep(3)}>Continue · {inr(plan.price)}</Button>
              </div>
              <button className="mt-3 text-xs font-semibold text-muted hover:text-charcoal" onClick={() => finish(false)}>Skip for now, explore without a pass</button>
            </div>
          )}

          {step === 3 && !done && (
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-charcoal">Pay &amp; activate</h2>
              <div className="mt-4 rounded-2xl bg-white p-4 shadow-card">
                <div className="flex justify-between text-sm"><span className="text-muted">{plan.name} · {plan.credits} meals</span><span className="font-semibold">{inr(plan.price)}</span></div>
                <div className="mt-1 flex justify-between text-sm"><span className="text-muted">Student verification</span><span className="font-semibold text-success">Done</span></div>
                <div className="mt-3 flex justify-between border-t border-gray-100 pt-3 text-lg font-extrabold"><span>Total</span><span>{inr(plan.price)}</span></div>
              </div>
              <Field label="UPI ID" error={payErr}>
                <div className="relative mt-4">
                  <Smartphone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input className={cx(inputCls(payErr), 'pl-10')} value={upi} onChange={(e) => { setUpi(e.target.value); setPayErr(''); }} placeholder="ananya@okaxis" />
                </div>
              </Field>
              <div className="mt-6 flex gap-2">
                <Button size="lg" variant="outline" onClick={() => setStep(2)} disabled={paying}><ArrowLeft size={18} /></Button>
                <Button size="lg" className="flex-1" onClick={pay} loading={paying}>{paying ? 'Processing…' : `Pay ${inr(plan.price)}`}</Button>
              </div>
              <p className="mt-3 text-center text-xs text-muted">Simulated payment for the prototype: no money moves, no UPI request is sent.</p>
            </div>
          )}

          {done && (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-green-50 animate-pop"><CheckCircle2 size={56} className="text-success" /></div>
              <h2 className="text-2xl font-extrabold text-charcoal">You’re all set, {form.name.split(' ')[0] || 'friend'}!</h2>
              <p className="mt-2 max-w-sm text-muted">{plan.name} is active with {plan.credits} Pass Meals. Your first meal is one tap away.</p>
              <DemoTag className="mt-3">Simulated activation</DemoTag>
              <Button size="lg" className="mt-6 w-full max-w-xs" onClick={() => finish(true)}>Go to my dashboard <ArrowRight size={18} /></Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
