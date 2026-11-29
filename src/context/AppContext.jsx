import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { PLANS, PASS_RULES, TOPUP_PACK } from '../data/mockData';
import { buildSampleHistory } from '../utils/helpers';

const KEY = 'smp-demo-state-v1';
const DAY = 86400000;

const initialState = {
  onboarded: false,
  profile: { name: '', email: '', phone: '', college: '', course: '', year: '', hostel: '', verified: false, verifyMethod: '' },
  prefs: { diet: 'any', spice: 'medium', cuisines: [], budget: 6000 },
  notifications: { slotReminders: true, offers: true, weeklySummary: false },
  settings: { simulateErrors: false, showGuide: true },
  pass: null,
  orders: [],
  coins: 0,
  redeemed: [],
  favourites: [],
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw);
    return { ...initialState, ...parsed, settings: { ...initialState.settings, ...parsed.settings } };
  } catch {
    return initialState;
  }
}

function newPass(planId, extra = {}) {
  const plan = PLANS.find((p) => p.id === planId);
  const now = Date.now();
  return {
    planId, total: plan.credits, credits: plan.credits, paused: false,
    startedAt: now, renewsAt: now + 30 * DAY, pendingPlanId: null, ...extra,
  };
}

function reducer(state, a) {
  switch (a.type) {
    case 'ONBOARD': {
      let next = { ...state, onboarded: true, profile: { ...state.profile, ...a.profile } };
      if (a.planId) {
        if (a.loadSample) {
          const plan = PLANS.find((p) => p.id === a.planId);
          const s = buildSampleHistory(plan.credits);
          next.pass = newPass(a.planId, {
            credits: plan.credits - s.creditsUsed,
            startedAt: Date.now() - 17 * DAY,
            renewsAt: Date.now() + 13 * DAY,
          });
          next.orders = s.orders;
          next.coins = s.coins;
        } else {
          next.pass = newPass(a.planId);
        }
      }
      return next;
    }
    case 'SKIP_ONBOARD':
      return { ...state, onboarded: true };
    case 'PROFILE':
      return { ...state, profile: { ...state.profile, ...a.patch } };
    case 'PREFS':
      return { ...state, prefs: { ...state.prefs, ...a.patch } };
    case 'NOTIFS':
      return { ...state, notifications: { ...state.notifications, ...a.patch } };
    case 'SETTINGS':
      return { ...state, settings: { ...state.settings, ...a.patch } };
    case 'BUY_PASS':
      return { ...state, pass: newPass(a.planId) };
    case 'CHANGE_PLAN':
      return { ...state, pass: { ...state.pass, pendingPlanId: a.planId === state.pass.planId ? null : a.planId } };
    case 'PAUSE':
      return { ...state, pass: { ...state.pass, paused: a.paused } };
    case 'CANCEL_PASS':
      return { ...state, pass: null };
    case 'TOPUP':
      return { ...state, pass: { ...state.pass, credits: state.pass.credits + TOPUP_PACK.credits, total: state.pass.total + TOPUP_PACK.credits } };
    case 'PLACE_ORDER': {
      const o = a.order;
      const pass = o.usedCredit ? { ...state.pass, credits: state.pass.credits - 1 } : state.pass;
      const mult = state.pass?.planId === 'saver' ? 2 : 1;
      const coins = state.coins + (o.usedCredit ? PASS_RULES.coinsPerMeal * mult : 5);
      return { ...state, pass, coins, orders: [o, ...state.orders] };
    }
    case 'ORDER_STATUS':
      return { ...state, orders: state.orders.map((o) => (o.id === a.id ? { ...o, status: a.status, statusAt: Date.now() } : o)) };
    case 'CANCEL_ORDER': {
      const o = state.orders.find((x) => x.id === a.id);
      if (!o) return state;
      const refund = o.usedCredit && state.pass;
      return {
        ...state,
        pass: refund ? { ...state.pass, credits: state.pass.credits + 1 } : state.pass,
        coins: Math.max(0, state.coins - (o.usedCredit ? PASS_RULES.coinsPerMeal : 5)),
        orders: state.orders.map((x) => (x.id === a.id ? { ...x, status: 'cancelled' } : x)),
      };
    }
    case 'REDEEM': {
      const r = a.reward;
      const pass = r.grantsCredit && state.pass ? { ...state.pass, credits: state.pass.credits + 1, total: state.pass.total + 1 } : state.pass;
      return { ...state, pass, coins: state.coins - r.cost, redeemed: [{ ...r, code: a.code, at: Date.now() }, ...state.redeemed] };
    }
    case 'FAV':
      return {
        ...state,
        favourites: state.favourites.includes(a.id) ? state.favourites.filter((x) => x !== a.id) : [...state.favourites, a.id],
      };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const Ctx = createContext(null);
const FLOW = ['placed', 'preparing', 'out', 'delivered'];
const STEP_MS = 7000;

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [toasts, setToasts] = useState([]);
  const tid = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked — demo keeps working in memory */
    }
  }, [state]);

  const toast = useCallback((message, tone = 'success') => {
    const id = ++tid.current;
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  // Simulated live tracking: advance active orders one stage every few seconds.
  const ordersRef = useRef(state.orders);
  ordersRef.current = state.orders;
  useEffect(() => {
    const t = setInterval(() => {
      ordersRef.current.forEach((o) => {
        const idx = FLOW.indexOf(o.status);
        if (idx === -1 || idx === FLOW.length - 1) return;
        if (Date.now() - (o.statusAt || o.createdAt) >= STEP_MS) {
          const nextStatus = FLOW[idx + 1];
          dispatch({ type: 'ORDER_STATUS', id: o.id, status: nextStatus });
          if (nextStatus === 'delivered') toast(`${o.itemName} delivered. Enjoy! 🎉`);
        }
      });
    }, 1000);
    return () => clearInterval(t);
  }, [toast]);

  const value = useMemo(() => ({ state, dispatch, toast, toasts }), [state, toast, toasts]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useApp = () => useContext(Ctx);

export function useStats() {
  const { state } = useApp();
  return useMemo(() => {
    const done = state.orders.filter((o) => o.status !== 'cancelled');
    const passMeals = done.filter((o) => o.usedCredit);
    const plan = state.pass ? PLANS.find((p) => p.id === state.pass.planId) : null;
    const creditValue = plan ? plan.price / plan.credits : 0;
    const saved = passMeals.reduce((s, o) => s + (o.regular - creditValue - o.topUp - (o.offSlot ? PASS_RULES.offSlotFee : 0)), 0);
    const spent = done.reduce((s, o) => s + (o.usedCredit ? creditValue + o.topUp + (o.offSlot ? PASS_RULES.offSlotFee : 0) : o.paid), 0);
    // streak = consecutive days (ending today or yesterday) with at least one order
    const days = new Set(done.map((o) => new Date(o.createdAt).toDateString()));
    let streak = 0;
    const d = new Date();
    if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
    while (days.has(d.toDateString())) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    const weeks = [3, 2, 1, 0].map((w) => {
      const end = Date.now() - w * 7 * DAY;
      const start = end - 7 * DAY;
      const inWeek = passMeals.filter((o) => o.createdAt > start && o.createdAt <= end);
      return {
        label: w === 0 ? 'This wk' : `${w} wk ago`,
        saved: inWeek.reduce((s, o) => s + (o.regular - creditValue - o.topUp), 0),
        meals: inWeek.length,
      };
    });
    return { passMeals: passMeals.length, saved: Math.max(0, saved), spent, creditValue, plan, streak, weeks, totalOrders: done.length };
  }, [state.orders, state.pass]);
}
