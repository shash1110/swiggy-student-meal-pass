// Simulated provider: resolves every call from local demo data with a
// realistic network delay. No request leaves the browser.
import { RESTAURANTS, PLANS, REWARDS, COLLEGES, PASS_RULES } from '../data/mockData';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const jitter = () => 350 + Math.random() * 450;

function maybeFail(opts) {
  if (opts?.simulateErrors) {
    const err = new Error('Simulated network error — turn this off in Profile → Demo settings.');
    err.simulated = true;
    throw err;
  }
}

export const mockProvider = {
  id: 'mock',
  label: 'Simulated demo data',
  live: false,

  async searchRestaurants({ query = '', filters = {}, sort = 'relevance' } = {}, opts) {
    await wait(jitter());
    maybeFail(opts);
    const q = query.trim().toLowerCase();
    let list = RESTAURANTS.filter((r) => {
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
        r.menu.some((m) => m.name.toLowerCase().includes(q))
      );
    });
    if (filters.passOnly) list = list.filter((r) => r.passPartner);
    if (filters.veg) list = list.filter((r) => r.veg || r.menu.some((m) => m.veg));
    if (filters.budget) list = list.filter((r) => r.menu.some((m) => m.price <= PASS_RULES.mealCap));
    if (filters.rating) list = list.filter((r) => r.rating >= 4.3);
    if (filters.fast) list = list.filter((r) => r.eta <= 22);
    if (filters.cuisine) list = list.filter((r) => r.cuisines.includes(filters.cuisine));
    const sorters = {
      rating: (a, b) => b.rating - a.rating,
      eta: (a, b) => a.eta - b.eta,
      distance: (a, b) => a.distance - b.distance,
      relevance: (a, b) => Number(b.passPartner) - Number(a.passPartner) || b.rating - a.rating,
    };
    return [...list].sort(sorters[sort] || sorters.relevance);
  },

  async getRestaurant(id, opts) {
    await wait(jitter());
    maybeFail(opts);
    const r = RESTAURANTS.find((x) => x.id === id);
    if (!r) throw new Error('Restaurant not found');
    return r;
  },

  async getPassMenu({ slot, diet } = {}, opts) {
    await wait(jitter());
    maybeFail(opts);
    return RESTAURANTS.filter((r) => r.passPartner).flatMap((r) =>
      r.menu
        .filter((m) => m.price <= PASS_RULES.mealCap + 30) // up to ₹30 top-up shown
        .filter((m) => !slot || m.slot.includes(slot))
        .filter((m) => diet !== 'veg' || m.veg)
        .map((m) => ({ ...m, restaurant: { id: r.id, name: r.name, eta: r.eta, rating: r.rating } })),
    );
  },

  async getPlans() {
    await wait(200);
    return PLANS;
  },

  async getRewards() {
    await wait(200);
    return REWARDS;
  },

  async verifyStudent({ email, college }, opts) {
    await wait(1100);
    maybeFail(opts);
    const c = COLLEGES.find((x) => x.id === college);
    // Demo rule: any email works, but a matching college domain is "instantly verified".
    const instant = !!(c?.domain && email.toLowerCase().endsWith(c.domain));
    return { verified: true, method: instant ? 'college-email' : 'id-review-simulated' };
  },

  async purchasePass({ planId }, opts) {
    await wait(1400);
    maybeFail(opts);
    return { ok: true, ref: `DEMO-PASS-${Date.now().toString(36).toUpperCase()}`, planId };
  },

  async placeOrder(payload, opts) {
    await wait(1200);
    maybeFail(opts);
    return { ok: true, orderId: `DEMO${Math.floor(100000 + Math.random() * 900000)}`, ...payload };
  },
};
