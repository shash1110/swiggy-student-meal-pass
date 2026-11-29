// ─────────────────────────────────────────────────────────────
// SWIGGY MCP PROVIDER — INTEGRATION STUB (NOT CONNECTED)
//
// This file defines the integration points a live Swiggy MCP
// connection would fill. It is intentionally NOT functional:
// no credentials or MCP tools are available to this prototype,
// so every method throws. The UI never calls it unless
// VITE_DATA_SOURCE=mcp is set at build time.
//
// To integrate:
//   1. Run an MCP client on a small backend/edge function (MCP
//      credentials must never ship to a static GitHub Pages site).
//   2. Map each method below to the matching MCP tool, e.g.
//        searchRestaurants → restaurant discovery tool
//        getRestaurant     → menu discovery tool
//        getPassMenu       → menu discovery + Pass eligibility rules
//        placeOrder        → ordering workflow tool
//   3. Return the same shapes the mock provider returns
//      (see src/data/mockData.js) so the UI needs no changes.
// Tool names are deliberately left unspecified here — use the
// names exposed by the actual Swiggy MCP server.
// ─────────────────────────────────────────────────────────────

const ENDPOINT = import.meta.env.VITE_MCP_PROXY_URL || '';

function notConnected(method) {
  throw new Error(
    `Swiggy MCP is not connected (${method}). Set VITE_MCP_PROXY_URL to a backend that holds MCP credentials, or use VITE_DATA_SOURCE=mock.`,
  );
}

async function call(method, args) {
  if (!ENDPOINT) notConnected(method);
  const res = await fetch(`${ENDPOINT}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(args ?? {}),
  });
  if (!res.ok) throw new Error(`MCP proxy error ${res.status} on ${method}`);
  return res.json();
}

export const mcpProvider = {
  id: 'mcp',
  label: 'Swiggy MCP (live)',
  live: true,
  searchRestaurants: (args) => call('searchRestaurants', args),
  getRestaurant: (id) => call('getRestaurant', { id }),
  getPassMenu: (args) => call('getPassMenu', args),
  getPlans: () => call('getPlans'),
  getRewards: () => call('getRewards'),
  verifyStudent: (args) => call('verifyStudent', args),
  purchasePass: (args) => call('purchasePass', args),
  placeOrder: (args) => call('placeOrder', args),
};
