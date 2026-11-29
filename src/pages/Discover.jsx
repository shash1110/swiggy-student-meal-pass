import { useEffect, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { Search, Ticket, Leaf, Wallet, Star, Zap, ArrowLeft, Clock, MapPin, X } from 'lucide-react';
import { Card, Chip, Skeleton, ErrorState, EmptyState, Badge, FoodImage, Button, SectionHeader } from '../components/ui';
import { RestaurantCard, MenuItemRow } from '../components/shared';
import OrderModal from '../components/OrderModal';
import { useApp } from '../context/AppContext';
import { api } from '../services';
import { CUISINES, PASS_RULES } from '../data/mockData';
import { inr } from '../utils/helpers';

const FILTERS = [
  { id: 'passOnly', label: 'Pass partners', icon: Ticket },
  { id: 'veg', label: 'Veg', icon: Leaf },
  { id: 'budget', label: `Under ${inr(PASS_RULES.mealCap)}`, icon: Wallet },
  { id: 'rating', label: 'Rated 4.3+', icon: Star },
  { id: 'fast', label: 'Under 22 min', icon: Zap },
];

export function Discover() {
  const { state } = useApp();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [debounced, setDebounced] = useState(query);
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState('relevance');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const load = () => {
    setList(null);
    setError('');
    let cancelled = false;
    api.searchRestaurants({ query: debounced, filters, sort }, { simulateErrors: state.settings.simulateErrors })
      .then((r) => !cancelled && setList(r))
      .catch((e) => !cancelled && setError(e.message));
    return () => { cancelled = true; };
  };
  useEffect(() => {
    setParams(debounced ? { q: debounced } : {}, { replace: true });
    return load();
  }, [debounced, filters, sort, state.settings.simulateErrors]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (id) => setFilters((f) => ({ ...f, [id]: !f[id] }));
  const activeCount = Object.values(filters).filter(Boolean).length;
  const favs = list?.filter((r) => state.favourites.includes(r.id)) || [];

  return (
    <div className="space-y-5 animate-fadeUp">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl">Discover</h1>
        <p className="text-sm text-muted">Kitchens around your campus. Pass partners accept credits.</p>
      </div>

      <div className="sticky top-[61px] z-20 -mx-4 space-y-3 bg-canvas/95 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-10 lg:px-10">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search “biryani”, “maggi”, “dosa”…"
            className="h-12 w-full rounded-2xl border border-gray-200 bg-white pl-11 pr-10 text-sm shadow-card outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
            aria-label="Search restaurants and dishes"
          />
          {query && <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-gray-100" aria-label="Clear search"><X size={16} /></button>}
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map(({ id, label, icon: I }) => (
            <Chip key={id} active={!!filters[id]} onClick={() => toggle(id)}><I size={14} /> {label}</Chip>
          ))}
          <select value={filters.cuisine || ''} onChange={(e) => setFilters((f) => ({ ...f, cuisine: e.target.value || undefined }))}
            className="h-9 shrink-0 rounded-full border border-gray-200 bg-white px-3 text-sm font-medium" aria-label="Cuisine">
            <option value="">All cuisines</option>
            {CUISINES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-9 shrink-0 rounded-full border border-gray-200 bg-white px-3 text-sm font-medium" aria-label="Sort">
            <option value="relevance">Sort: Relevance</option>
            <option value="rating">Rating</option>
            <option value="eta">Delivery time</option>
            <option value="distance">Distance</option>
          </select>
          {activeCount > 0 && <button onClick={() => setFilters({})} className="shrink-0 px-2 text-sm font-semibold text-brand">Clear ({activeCount})</button>}
        </div>
      </div>

      {favs.length > 0 && !debounced && (
        <section>
          <SectionHeader title="Your favourites" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{favs.map((r) => <RestaurantCard key={r.id} r={r} />)}</div>
        </section>
      )}

      <section>
        {list && <p className="mb-3 text-sm font-semibold text-muted">{list.length} {list.length === 1 ? 'place' : 'places'}{debounced && ` for “${debounced}”`}</p>}
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : !list ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-60" />)}</div>
        ) : list.length === 0 ? (
          <EmptyState emoji="🔍" title="No kitchens match that" body="Try a different dish or clear some filters." action={<Button variant="outline" size="sm" onClick={() => { setQuery(''); setFilters({}); }}>Reset search</Button>} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((r) => <RestaurantCard key={r.id} r={r} />)}</div>
        )}
      </section>
    </div>
  );
}

export function RestaurantPage() {
  const { id } = useParams();
  const { state, dispatch, toast } = useApp();
  const [r, setR] = useState(null);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);
  const [vegOnly, setVegOnly] = useState(false);

  const load = () => {
    setR(null);
    setError('');
    api.getRestaurant(id, { simulateErrors: state.settings.simulateErrors }).then(setR).catch((e) => setError(e.message));
  };
  useEffect(load, [id, state.settings.simulateErrors]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return (
    <div className="space-y-4">
      <Link to="/discover" className="inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft size={16} /> Back to Discover</Link>
      <ErrorState message={error} onRetry={error === 'Restaurant not found' ? undefined : load} />
    </div>
  );
  if (!r) return <div className="space-y-4"><Skeleton className="h-52 w-full" /><Skeleton className="h-6 w-1/3" /><Skeleton className="h-40 w-full" /></div>;

  const fav = state.favourites.includes(r.id);
  const items = r.menu.filter((m) => !vegOnly || m.veg);
  return (
    <div className="space-y-5 animate-fadeUp">
      <Link to="/discover" className="inline-flex items-center gap-1 text-sm font-semibold text-brand"><ArrowLeft size={16} /> Back</Link>
      <div className="overflow-hidden rounded-3xl bg-white shadow-card lg:grid lg:grid-cols-2">
        <FoodImage src={r.image} emoji={r.emoji} tint={r.tint} className="h-52 w-full lg:h-full lg:min-h-[260px]" alt={r.name} />
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              {r.passPartner ? <Badge><Ticket size={11} /> Pass partner</Badge> : <Badge tone="grey">Student discount: 10% off</Badge>}
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-charcoal">{r.name}</h1>
              <p className="text-sm text-muted">{r.cuisines.join(', ')}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => { dispatch({ type: 'FAV', id: r.id }); toast(fav ? 'Removed from favourites' : 'Saved to favourites', 'info'); }}>
              {fav ? '♥ Saved' : '♡ Save'}
            </Button>
          </div>
          <p className="mt-3 text-sm text-charcoal">{r.about}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-canvas p-2"><p className="flex items-center justify-center gap-1 font-extrabold"><Star size={14} className="fill-success text-success" /> {r.rating}</p><p className="text-[11px] text-muted">{r.ratings} ratings</p></div>
            <div className="rounded-xl bg-canvas p-2"><p className="flex items-center justify-center gap-1 font-extrabold"><Clock size={14} /> {r.eta}m</p><p className="text-[11px] text-muted">delivery</p></div>
            <div className="rounded-xl bg-canvas p-2"><p className="flex items-center justify-center gap-1 font-extrabold"><MapPin size={14} /> {r.distance}km</p><p className="text-[11px] text-muted">from campus</p></div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-charcoal">Menu</h2>
        <Chip active={vegOnly} onClick={() => setVegOnly((v) => !v)}><Leaf size={14} /> Veg only</Chip>
      </div>
      {items.length === 0 ? (
        <EmptyState emoji="🥦" title="No veg items here" body="Turn off Veg only to see the full menu." />
      ) : (
        <Card className="divide-y divide-gray-100 px-4">
          {items.map((m) => <MenuItemRow key={m.id} item={m} restaurant={r} onOrder={(item) => setOrder(item)} />)}
        </Card>
      )}
      <OrderModal open={!!order} onClose={() => setOrder(null)} item={order} restaurant={r} />
    </div>
  );
}
