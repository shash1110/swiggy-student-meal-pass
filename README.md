# Swiggy Student Meal Pass — Functional Prototype

**Live demo:** https://shash1110.github.io/swiggy-student-meal-pass/

> Concept prototype for the **Swiggy Food for Thought 2.0** case competition. It is **not** an official Swiggy product. All restaurants, orders, payments and tracking are **simulated** and clearly labelled in the app.

## The idea in one line
A prepaid monthly **Meal Pass** for verified college students: 1 credit = 1 Pass Meal (up to ₹129) from partner kitchens near campus, with **free delivery in batched slots** (lunch, dinner, late-night). Daily Swiggy meals end up costing about the same as the mess.

| | |
|---|---|
| **Core user problem** | Students want to order daily, but fees turn a ₹129 meal into ~₹178, so Swiggy stays an occasional treat. |
| **Key features** | Student verification · plan purchase · credit wallet · slot-based Pass menu · checkout with credit/top-up · scheduling & cancel-with-refund · live order tracking · pause / change / top-up / cancel the pass |
| **Primary journey** | Verify → pick plan → pay → use a credit → track → see savings → redeem Campus Coins |
| **Supporting features** | Discovery with search/filters, favourites, savings dashboard, budget meter, streaks, rewards across Instamart & Dineout, referrals, preferences |
| **Business value for Swiggy** | Prepaid revenue and predictable daily frequency; batched slots lower delivery cost per order; off-peak demand for partner kitchens; habit formation that graduates into Swiggy One; cross-sell to Instamart/Dineout through coins |

> The problem stats on the welcome screen (`PROBLEM_STATS` in `src/data/mockData.js`) are **illustrative placeholders**. Replace them with your team's research before presenting.

## Demo walkthrough (≈3 min)
1. **Welcome**: problem → solution. Tap *Get my Meal Pass*.
2. **Verify**: tap *Fill sample details (for judges)* → *Verify & continue*.
3. **Plan**: pick *Pass Regular*; keep *Load 2 weeks of sample activity* ticked.
4. **Pay**: any UPI-style ID (e.g. `ananya@okaxis`). This is simulated.
5. **Home**: tap *Use credit* on a pick → checkout → watch the tracker advance every ~7s.
6. **Meal Pass**: switch slots, schedule a meal for tomorrow, cancel it (credit returns), try Pause / Change plan / Add 5 meals.
7. **Discover**: search "biryani", filter *Pass partners*, open a restaurant.
8. **Benefits**: savings chart, budget meter, redeem coins for a voucher.
9. **Profile**: edit details (validated), preferences, integration status. Under *Demo settings*, turn on **Simulate network errors** to show error/retry states, or **Reset demo** to start over.

## Run locally
Requires Node.js 18+ (20 recommended).
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve the production build
```

## Deploy to GitHub Pages (free)
1. Push this folder to the `main` branch of a public GitHub repo.
2. On GitHub, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and deploys on every push to `main` (or run it from the **Actions** tab).
4. The site goes live at `https://<you>.github.io/<repo>/`.

No base-path editing is needed: `vite.config.js` uses `base: './'`, and the app uses hash routing (`/#/discover`), so deep links and page refreshes work on GitHub Pages.

## Architecture
```
src/
  data/mockData.js        ← ALL simulated data (restaurants, plans, rewards, rules)
  services/
    index.js              ← single API the UI calls; picks provider via VITE_DATA_SOURCE
    mockProvider.js       ← simulated responses with realistic latency + error simulation
    mcpProvider.js        ← Swiggy MCP integration stub (not connected; throws)
  context/AppContext.jsx  ← app state, reducer, localStorage persistence, order-tracking sim
  components/             ← Layout (sidebar ≥1024px, bottom nav below), ui kit, OrderModal, shared cards
  pages/                  ← Onboarding, Home, MealPass, Discover (+ restaurant), Benefits, Profile
```
Stack: React 18, Vite 5, Tailwind CSS 3, Lucide icons, React Router (HashRouter), localStorage.

## Swiggy MCP readiness
The UI never reads mock data directly; it only calls `api.*` from `src/services`. To go live:
1. Host a small backend or edge function that holds MCP credentials. **Never ship credentials in a static site.**
2. Implement the methods in `mcpProvider.js` (`searchRestaurants`, `getRestaurant`, `getPassMenu`, `placeOrder`, …) against the real Swiggy MCP tools, returning the same shapes as `mockProvider.js`.
3. Build with `VITE_DATA_SOURCE=mcp VITE_MCP_PROXY_URL=https://your-proxy`.

No live Swiggy integration exists in this prototype. Profile → *Integration status* shows every capability as **Simulated**.

## Notes
- Food photos load from Unsplash. If one fails, a branded emoji tile is shown instead, so nothing breaks offline.
- The brand treatment is text-based ("swiggy meal pass"). No official Swiggy logo is used.
- Demo data lives in your browser's localStorage under `smp-demo-state-v1`.
