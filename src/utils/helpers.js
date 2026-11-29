import { SLOTS, PASS_RULES, RESTAURANTS } from '../data/mockData';

export const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export const cx = (...c) => c.filter(Boolean).join(' ');

/** Returns the slot open right now, or null. Late-night runs past midnight. */
export function currentSlot(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  const hh = h < 1 ? h + 24 : h;
  return SLOTS.find((s) => hh >= s.start && hh < s.end) || null;
}

/** Next slot to open (today or tomorrow) with a human label. */
export function nextSlot(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  const upcoming = SLOTS.find((s) => s.start > h);
  if (upcoming) return { slot: upcoming, day: 'Today', hoursAway: upcoming.start - h };
  return { slot: SLOTS[0], day: 'Tomorrow', hoursAway: 24 - h + SLOTS[0].start };
}

export function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 5) return 'Burning the midnight oil';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export const regularCost = (price) => price + PASS_RULES.regularDeliveryFee + PASS_RULES.regularPlatformFee;

export function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const days = Math.floor(h / 24);
  return days === 1 ? 'yesterday' : `${days} days ago`;
}

export const fmtDate = (ts) =>
  new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/** Builds ~2 weeks of believable past activity so dashboards are not empty in a demo. */
export function buildSampleHistory(planCredits) {
  const passItems = RESTAURANTS.filter((r) => r.passPartner).flatMap((r) =>
    r.menu.filter((m) => m.price <= PASS_RULES.mealCap).map((m) => ({ m, r })),
  );
  const orders = [];
  const day = 86400000;
  const now = Date.now();
  let seed = 7;
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let d = 16; d >= 1; d--) {
    const meals = d % 5 === 0 ? 0 : rand() > 0.35 ? 2 : 1;
    for (let k = 0; k < meals; k++) {
      const { m, r } = passItems[Math.floor(rand() * passItems.length)];
      const slot = k === 0 ? 'lunch' : rand() > 0.7 ? 'latenight' : 'dinner';
      const hour = slot === 'lunch' ? 13 : slot === 'dinner' ? 20 : 23;
      orders.push({
        id: `SMP${100000 + d * 10 + k}`,
        itemId: m.id, itemName: m.name, emoji: m.emoji, veg: m.veg,
        restaurantId: r.id, restaurantName: r.name,
        slot, usedCredit: true, topUp: 0, paid: 0, offSlot: false,
        menuPrice: m.price, regular: regularCost(m.price),
        status: 'delivered', createdAt: now - d * day + (hour - new Date().getHours()) * 3600000,
        sample: true,
      });
    }
  }
  // One paid (non-pass) order for contrast
  orders.push({
    id: 'SMP199999', itemId: 'r8m1', itemName: 'Margherita (7")', emoji: '🍕', veg: true,
    restaurantId: 'r8', restaurantName: 'Slice of Campus', slot: 'dinner', usedCredit: false,
    topUp: 0, paid: regularCost(179) - 18, menuPrice: 179, regular: regularCost(179), offSlot: false,
    status: 'delivered', createdAt: now - 9 * day, sample: true,
  });
  const used = orders.filter((o) => o.usedCredit).length;
  return {
    orders: orders.sort((a, b) => b.createdAt - a.createdAt),
    creditsUsed: Math.min(used, planCredits - 4),
    coins: used * PASS_RULES.coinsPerMeal + 50,
  };
}
