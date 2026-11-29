// ─────────────────────────────────────────────────────────────
// SIMULATED DEMO DATA
// Everything in this file is sample data for the prototype.
// None of it comes from Swiggy systems. The service layer
// (src/services) is the only thing that reads from here, so it
// can be swapped for live Swiggy MCP calls without touching UI.
// ─────────────────────────────────────────────────────────────

export const PASS_RULES = {
  mealCap: 129, // a Pass credit covers any Pass Meal up to ₹129 menu value
  rollover: 5, // unused credits that roll into next month
  offSlotFee: 25, // delivery fee when a credit is used outside a batched slot
  regularDeliveryFee: 39, // typical delivery fee without the Pass (illustrative)
  regularPlatformFee: 10,
  coinsPerMeal: 10,
};

export const SLOTS = [
  { id: 'lunch', label: 'Lunch', window: '12:00 – 3:00 PM', start: 12, end: 15, emoji: '🍛' },
  { id: 'dinner', label: 'Dinner', window: '7:00 – 10:00 PM', start: 19, end: 22, emoji: '🍲' },
  { id: 'latenight', label: 'Late-night', window: '10:00 PM – 1:00 AM', start: 22, end: 25, emoji: '🌙' },
];

export const PLANS = [
  {
    id: 'lite',
    name: 'Pass Lite',
    credits: 20,
    price: 1999,
    tagline: 'For days-scholars & mess-skippers',
    perks: ['20 Pass Meals / month', 'Free delivery in batched slots', 'Roll over up to 5 meals'],
  },
  {
    id: 'regular',
    name: 'Pass Regular',
    credits: 40,
    price: 3799,
    popular: true,
    tagline: 'Lunch + dinner on most weekdays',
    perks: ['40 Pass Meals / month', 'Free delivery in batched slots', 'Late-night slot included', 'Roll over up to 5 meals'],
  },
  {
    id: 'saver',
    name: 'Hostel Saver',
    credits: 60,
    price: 5399,
    tagline: 'Replace the mess entirely',
    perks: ['60 Pass Meals / month', 'Free delivery in batched slots', 'Late-night slot included', '2× Campus Coins', 'Roll over up to 5 meals'],
  },
];

export const TOPUP_PACK = { credits: 5, price: 549 };

export const COLLEGES = [
  { id: 'du-north', name: 'Delhi University — North Campus', city: 'New Delhi', domain: 'du.ac.in' },
  { id: 'iitb', name: 'IIT Bombay', city: 'Mumbai', domain: 'iitb.ac.in' },
  { id: 'christ', name: 'Christ University', city: 'Bengaluru', domain: 'christuniversity.in' },
  { id: 'manipal', name: 'Manipal Institute of Technology', city: 'Manipal', domain: 'manipal.edu' },
  { id: 'vit', name: 'VIT Vellore', city: 'Vellore', domain: 'vitstudent.ac.in' },
  { id: 'symbiosis', name: 'Symbiosis International University', city: 'Pune', domain: 'siu.edu.in' },
  { id: 'jadavpur', name: 'Jadavpur University', city: 'Kolkata', domain: 'jadavpuruniversity.in' },
  { id: 'other', name: 'Other college', city: '', domain: '' },
];

export const CUISINES = ['North Indian', 'South Indian', 'Chinese', 'Biryani', 'Rolls', 'Healthy', 'Snacks', 'Pizza', 'Desserts'];

const IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=70`;

export const RESTAURANTS = [
  {
    id: 'r1', name: 'Sharma Ji Ka Dhaba', cuisines: ['North Indian'], rating: 4.4, ratings: '8.2K',
    eta: 25, distance: 0.8, costForTwo: 250, veg: false, passPartner: true,
    image: IMG('photo-1546833999-b9f581a1996d'), emoji: '🍛', tint: 'from-orange-100 to-amber-50',
    about: 'Home-style thalis and parathas, 800 m from the campus gate.',
    menu: [
      { id: 'r1m1', name: 'Rajma Chawal Bowl', price: 119, veg: true, emoji: '🍛', slot: ['lunch', 'dinner'], desc: 'Slow-cooked rajma, jeera rice, salad', bestseller: true },
      { id: 'r1m2', name: 'Student Thali (Veg)', price: 129, veg: true, emoji: '🍱', slot: ['lunch', 'dinner'], desc: '2 roti, dal, sabzi, rice, pickle' },
      { id: 'r1m3', name: 'Chicken Curry + 2 Roti', price: 149, veg: false, emoji: '🍗', slot: ['lunch', 'dinner'], desc: 'Dhaba-style curry, tandoori roti' },
      { id: 'r1m4', name: 'Aloo Paratha (2) + Curd', price: 99, veg: true, emoji: '🫓', slot: ['lunch', 'dinner', 'latenight'], desc: 'Butter on top, fresh dahi' },
      { id: 'r1m5', name: 'Paneer Butter Masala Combo', price: 169, veg: true, emoji: '🧈', slot: ['dinner'], desc: 'With 2 butter naan' },
    ],
  },
  {
    id: 'r2', name: 'Biryani Bros', cuisines: ['Biryani'], rating: 4.3, ratings: '12K',
    eta: 32, distance: 1.6, costForTwo: 350, veg: false, passPartner: true,
    image: IMG('photo-1563379091339-03b21ab4a4f8'), emoji: '🍚', tint: 'from-yellow-100 to-orange-50',
    about: 'Hyderabadi dum biryani, half portions built for one.',
    menu: [
      { id: 'r2m1', name: 'Chicken Dum Biryani (Half)', price: 129, veg: false, emoji: '🍗', slot: ['lunch', 'dinner', 'latenight'], desc: 'With mirchi salan & raita', bestseller: true },
      { id: 'r2m2', name: 'Veg Dum Biryani (Half)', price: 109, veg: true, emoji: '🍚', slot: ['lunch', 'dinner', 'latenight'], desc: 'Seasonal veggies, saffron rice' },
      { id: 'r2m3', name: 'Egg Biryani (Half)', price: 119, veg: false, emoji: '🥚', slot: ['lunch', 'dinner', 'latenight'], desc: '2 boiled eggs, masala' },
      { id: 'r2m4', name: 'Mutton Biryani (Full)', price: 279, veg: false, emoji: '🍖', slot: ['dinner'], desc: 'Serves 1–2, tender mutton' },
    ],
  },
  {
    id: 'r3', name: 'Annapoorna Tiffins', cuisines: ['South Indian'], rating: 4.6, ratings: '5.1K',
    eta: 20, distance: 0.5, costForTwo: 200, veg: true, passPartner: true,
    image: IMG('photo-1589301760014-d929f3979dbc'), emoji: '🥞', tint: 'from-lime-100 to-emerald-50',
    about: 'Crisp dosas and filter coffee. Pure veg.',
    menu: [
      { id: 'r3m1', name: 'Masala Dosa + Filter Coffee', price: 99, veg: true, emoji: '🥞', slot: ['lunch', 'dinner'], desc: 'Coconut chutney, sambar', bestseller: true },
      { id: 'r3m2', name: 'Idli Vada Combo', price: 79, veg: true, emoji: '⚪', slot: ['lunch', 'dinner'], desc: '2 idli, 1 medu vada' },
      { id: 'r3m3', name: 'Curd Rice + Pickle', price: 89, veg: true, emoji: '🍚', slot: ['lunch', 'dinner'], desc: 'Cooling, tempered with mustard' },
      { id: 'r3m4', name: 'Mini Meals', price: 129, veg: true, emoji: '🍱', slot: ['lunch'], desc: 'Rice, sambar, rasam, 2 poriyal' },
    ],
  },
  {
    id: 'r4', name: 'Momo Junction', cuisines: ['Chinese'], rating: 4.2, ratings: '9.7K',
    eta: 22, distance: 1.1, costForTwo: 220, veg: false, passPartner: true,
    image: IMG('photo-1512058564366-18510be2db19'), emoji: '🥟', tint: 'from-rose-100 to-orange-50',
    about: 'Steamed, fried & jhol momos plus Indo-Chinese bowls.',
    menu: [
      { id: 'r4m1', name: 'Veg Steamed Momos (8)', price: 89, veg: true, emoji: '🥟', slot: ['lunch', 'dinner', 'latenight'], desc: 'With spicy red chutney', bestseller: true },
      { id: 'r4m2', name: 'Chicken Fried Momos (8)', price: 119, veg: false, emoji: '🥟', slot: ['dinner', 'latenight'], desc: 'Crunchy, mayo dip' },
      { id: 'r4m3', name: 'Hakka Noodles Bowl', price: 109, veg: true, emoji: '🍜', slot: ['lunch', 'dinner', 'latenight'], desc: 'Wok-tossed veggies' },
      { id: 'r4m4', name: 'Chilli Chicken + Fried Rice', price: 159, veg: false, emoji: '🌶️', slot: ['dinner'], desc: 'Dry chilli chicken combo' },
    ],
  },
  {
    id: 'r5', name: 'Bowl Theory', cuisines: ['Healthy'], rating: 4.5, ratings: '3.4K',
    eta: 28, distance: 2.1, costForTwo: 400, veg: false, passPartner: true,
    image: IMG('photo-1512621776951-a57141f2eefd'), emoji: '🥗', tint: 'from-emerald-100 to-lime-50',
    about: 'High-protein bowls for gym-goers and exam-week brains.',
    menu: [
      { id: 'r5m1', name: 'Paneer Protein Bowl', price: 129, veg: true, emoji: '🥗', slot: ['lunch', 'dinner'], desc: '24 g protein, brown rice, greens', bestseller: true },
      { id: 'r5m2', name: 'Grilled Chicken Bowl', price: 149, veg: false, emoji: '🍗', slot: ['lunch', 'dinner'], desc: '32 g protein, quinoa' },
      { id: 'r5m3', name: 'Chana Chaat Salad', price: 99, veg: true, emoji: '🥙', slot: ['lunch', 'dinner'], desc: 'Tangy, light, filling' },
    ],
  },
  {
    id: 'r6', name: 'Dilli Rolls Co.', cuisines: ['Rolls'], rating: 4.1, ratings: '6.8K',
    eta: 18, distance: 0.9, costForTwo: 200, veg: false, passPartner: true,
    image: IMG('photo-1565557623262-b51c2513a641'), emoji: '🌯', tint: 'from-amber-100 to-yellow-50',
    about: 'Kathi rolls straight off the tawa. Open till 1 AM.',
    menu: [
      { id: 'r6m1', name: 'Paneer Tikka Roll', price: 99, veg: true, emoji: '🌯', slot: ['lunch', 'dinner', 'latenight'], desc: 'Mint mayo, onions', bestseller: true },
      { id: 'r6m2', name: 'Double Egg Chicken Roll', price: 129, veg: false, emoji: '🌯', slot: ['lunch', 'dinner', 'latenight'], desc: 'Egg-wrapped paratha' },
      { id: 'r6m3', name: 'Aloo Tikki Roll', price: 69, veg: true, emoji: '🥔', slot: ['lunch', 'dinner', 'latenight'], desc: 'Budget favourite' },
    ],
  },
  {
    id: 'r7', name: 'Chai & Maggi Point', cuisines: ['Snacks'], rating: 4.3, ratings: '15K',
    eta: 15, distance: 0.3, costForTwo: 120, veg: true, passPartner: true,
    image: IMG('photo-1569718212165-3a8278d5f624'), emoji: '☕', tint: 'from-orange-100 to-rose-50',
    about: 'The 2 AM exam-prep lifeline, right outside Hostel Block C.',
    menu: [
      { id: 'r7m1', name: 'Masala Maggi + Cutting Chai', price: 69, veg: true, emoji: '🍜', slot: ['lunch', 'dinner', 'latenight'], desc: 'Extra veggies, extra masala', bestseller: true },
      { id: 'r7m2', name: 'Cheese Maggi', price: 79, veg: true, emoji: '🧀', slot: ['lunch', 'dinner', 'latenight'], desc: 'Loaded with cheese' },
      { id: 'r7m3', name: 'Bun Maska + Chai', price: 49, veg: true, emoji: '🍞', slot: ['lunch', 'dinner', 'latenight'], desc: 'Irani café classic' },
      { id: 'r7m4', name: 'Samosa (2) + Chai', price: 59, veg: true, emoji: '🔺', slot: ['lunch', 'dinner', 'latenight'], desc: 'With green chutney' },
    ],
  },
  {
    id: 'r8', name: 'Slice of Campus', cuisines: ['Pizza'], rating: 4.0, ratings: '4.2K',
    eta: 35, distance: 2.4, costForTwo: 450, veg: false, passPartner: false,
    image: IMG('photo-1513104890138-7c749659a591'), emoji: '🍕', tint: 'from-red-100 to-orange-50',
    about: 'Wood-fired pizzas. Not yet a Pass partner — student discount applies.',
    menu: [
      { id: 'r8m1', name: 'Margherita (7")', price: 179, veg: true, emoji: '🍕', slot: ['lunch', 'dinner', 'latenight'], desc: 'Classic tomato & mozzarella' },
      { id: 'r8m2', name: 'Peri Peri Chicken (7")', price: 229, veg: false, emoji: '🍕', slot: ['dinner', 'latenight'], desc: 'Spicy peri peri' },
      { id: 'r8m3', name: 'Garlic Bread Sticks', price: 99, veg: true, emoji: '🥖', slot: ['lunch', 'dinner', 'latenight'], desc: 'With cheesy dip' },
    ],
  },
  {
    id: 'r9', name: 'Burger Barn', cuisines: ['Snacks'], rating: 4.1, ratings: '7.5K',
    eta: 26, distance: 1.8, costForTwo: 300, veg: false, passPartner: false,
    image: IMG('photo-1568901346375-23c9450c58cd'), emoji: '🍔', tint: 'from-yellow-100 to-amber-50',
    about: 'Smash burgers and loaded fries. Student discount applies.',
    menu: [
      { id: 'r9m1', name: 'Crispy Veg Burger + Fries', price: 149, veg: true, emoji: '🍔', slot: ['lunch', 'dinner', 'latenight'], desc: 'Value meal' },
      { id: 'r9m2', name: 'Chicken Smash Burger', price: 189, veg: false, emoji: '🍔', slot: ['lunch', 'dinner', 'latenight'], desc: 'Double patty' },
    ],
  },
  {
    id: 'r10', name: 'Mithai Mahal', cuisines: ['Desserts'], rating: 4.5, ratings: '2.9K',
    eta: 24, distance: 1.3, costForTwo: 180, veg: true, passPartner: true,
    image: IMG('photo-1551024601-bec78aea704b'), emoji: '🍮', tint: 'from-pink-100 to-orange-50',
    about: 'Gulab jamun, rasmalai and post-exam celebration boxes.',
    menu: [
      { id: 'r10m1', name: 'Gulab Jamun (2)', price: 49, veg: true, emoji: '🟤', slot: ['lunch', 'dinner', 'latenight'], desc: 'Warm, syrupy' },
      { id: 'r10m2', name: 'Rasmalai (2)', price: 79, veg: true, emoji: '🍮', slot: ['lunch', 'dinner', 'latenight'], desc: 'Chilled, saffron milk', bestseller: true },
      { id: 'r10m3', name: 'Celebration Box', price: 249, veg: true, emoji: '🎁', slot: ['lunch', 'dinner'], desc: 'For the post-exam party' },
    ],
  },
];

export const ADDONS = [
  { id: 'a1', name: 'Extra roti', price: 15 },
  { id: 'a2', name: 'Chaas', price: 25 },
  { id: 'a3', name: 'Gulab jamun', price: 35 },
  { id: 'a4', name: 'Cold drink', price: 40 },
];

export const REWARDS = [
  { id: 'rw1', title: 'Free dessert add-on', desc: 'Gulab jamun with any Pass Meal', cost: 60, emoji: '🍮', service: 'Food' },
  { id: 'rw2', title: 'Late-night slot upgrade', desc: 'Waive the off-slot fee once', cost: 80, emoji: '🌙', service: 'Food' },
  { id: 'rw3', title: '₹50 off on Instamart', desc: 'Exam-week snacks & stationery', cost: 120, emoji: '🛒', service: 'Instamart' },
  { id: 'rw4', title: '15% off on Dineout', desc: 'Birthday treat near campus', cost: 150, emoji: '🍽️', service: 'Dineout' },
  { id: 'rw5', title: '+1 Pass credit', desc: 'Added to your current cycle', cost: 200, emoji: '🎟️', service: 'Meal Pass', grantsCredit: true },
];

export const PROBLEM_STATS = [
  { value: '₹178', label: 'what a ₹129 meal costs after delivery & platform fees' },
  { value: '1 in 2', label: 'hostel students skip mess meals weekly' },
  { value: '~3×', label: 'how much more often students order in exam weeks' },
];
// Note: PROBLEM_STATS are illustrative placeholders for the demo. Replace
// them with your team's primary-research numbers before presenting.
