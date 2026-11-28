import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Flame, Sparkles, SlidersHorizontal, X, ArrowUpRight } from 'lucide-react';
import { menuApi, resolveAssetUrl } from '../services/api';
import { formatINR } from '../utils/currency';
import DishModal from '../components/DishModal';
import { DishSkeletonGrid } from '../components/EditorialSkeleton';

const CATEGORIES = [
  'All',
  'Starters',
  'Main Course',
  'Desserts',
  'Drinks',
  'Vegetarian',
  'Vegan',
  'Chef Specials',
];

const DIETARY_OPTIONS = ['All', 'Vegetarian', 'Vegan', 'Non-Vegetarian', 'Gluten-Free', 'Dairy-Free'];
const ALLERGENS_LIST = ['Gluten', 'Dairy', 'Eggs', 'Soy', 'Tree Nuts', 'Sesame'];

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [category, setCategory] = useState('All');
  const [dietary, setDietary] = useState('All');
  const [excludedAllergens, setExcludedAllergens] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('popular');
  const [onlyPopular, setOnlyPopular] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchMenu = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await menuApi.list({});
        if (active) setItems(res.items || []);
      } catch {
        if (active) setError('Could not load the seasonal menu right now.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchMenu();
    return () => {
      active = false;
    };
  }, []);

  const searchSuggestions = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    return items
      .filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.ingredients?.some((ing) => ing.toLowerCase().includes(q))
      )
      .slice(0, 4);
  }, [items, search]);

  const filteredItems = useMemo(() => {
    let list = [...items];

    if (category !== 'All') {
      if (category === 'Vegetarian' || category === 'Vegan') {
        list = list.filter((i) => i.dietaryTags?.includes(category));
      } else if (category === 'Chef Specials') {
        list = list.filter((i) => i.isChefSpecial);
      } else {
        list = list.filter((i) => i.category === category);
      }
    }

    if (dietary !== 'All') {
      list = list.filter((i) => i.dietaryTags?.includes(dietary));
    }

    if (excludedAllergens.length > 0) {
      list = list.filter((i) => !i.allergens?.some((a) => excludedAllergens.includes(a)));
    }

    if (onlyPopular) list = list.filter((i) => i.isPopular);
    if (onlyNew) list = list.filter((i) => i.isNewDish);
    if (onlyAvailable) list = list.filter((i) => i.availability);

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.ingredients?.some((ing) => ing.toLowerCase().includes(q))
      );
    }

    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'newest') list.sort((a, b) => Number(b.isNewDish) - Number(a.isNewDish));
    else list.sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0));

    return list;
  }, [items, category, dietary, excludedAllergens, onlyPopular, onlyNew, onlyAvailable, search, sort]);

  const toggleAllergen = (allergen) => {
    setExcludedAllergens((prev) =>
      prev.includes(allergen) ? prev.filter((a) => a !== allergen) : [...prev, allergen]
    );
  };

  const resetAll = () => {
    setCategory('All');
    setDietary('All');
    setExcludedAllergens([]);
    setSearch('');
    setSort('popular');
    setOnlyPopular(false);
    setOnlyNew(false);
    setOnlyAvailable(false);
  };

  const hasActiveExtras =
    dietary !== 'All' || excludedAllergens.length > 0 || onlyPopular || onlyNew || onlyAvailable;

  return (
    <div className="us-surface pt-28 pb-24">
      {/* Editorial Header */}
      <section className="us-border mx-auto max-w-[1400px] border-b px-5 pb-10 md:px-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="inline-block bg-[#211421] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
              Seasonal Kitchen Index
            </p>
            <h1 className="mt-4 font-display text-5xl font-bold uppercase leading-[0.95] tracking-[-0.04em] sm:text-7xl">
              THE MENU
            </h1>
            <p className="us-text-muted mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
              Built around open fire, fermented glazes, and local produce. Select any dish to inspect its ingredients, preparation time, spice profile, and declared allergens.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Link
              to="/reserve"
              className="inline-flex items-center gap-2 bg-[#D6FF52] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#211421] shadow-sm transition-transform hover:-translate-y-0.5"
            >
              Reserve a Table
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Aligned Two-Row Sticky Filter Bar */}
      <section className="us-card us-border sticky top-[66px] z-30 border-b shadow-sm backdrop-blur-md">
        <div className="mx-auto max-w-[1400px] space-y-3.5 px-5 py-4 md:px-10">
          {/* Row 1: Search, Sort & Dietary Panel Toggle */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
            <div className="relative md:col-span-6">
              <Search className="us-text-muted pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dish or ingredient (e.g. truffle, paneer, citrus)..."
                className="us-input w-full border py-2.5 pl-10 pr-9 text-xs focus:border-[#211421] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="us-text-muted absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-80"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              {searchSuggestions.length > 0 && (
                <div className="us-card us-border absolute left-0 right-0 top-full z-40 mt-1 border shadow-xl">
                  {searchSuggestions.map((s) => (
                    <button
                      key={s._id}
                      type="button"
                      onClick={() => {
                        setSelectedDish(s);
                        setSearch(s.name);
                      }}
                      className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs hover:bg-[#D6FF52]/20"
                    >
                      <span className="font-medium">{s.name}</span>
                      <span className="font-display font-bold">{formatINR(s.price)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end">
              <select
                aria-label="Sort menu"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="us-input h-10 flex-1 border px-3 text-xs font-medium focus:outline-none sm:flex-none sm:min-w-[165px]"
              >
                <option value="popular">Popular First</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
                <option value="newest">New Additions</option>
              </select>

              <button
                type="button"
                onClick={() => setShowFiltersPanel((p) => !p)}
                className={`inline-flex h-10 items-center gap-2 border px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  showFiltersPanel || hasActiveExtras
                    ? 'border-[#211421] bg-[#211421] text-[#D6FF52]'
                    : 'us-border hover:border-[#211421]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Dietary & Allergens
                {hasActiveExtras && <span className="h-2 w-2 rounded-full bg-[#D6FF52]" />}
              </button>
            </div>
          </div>

          {/* Row 2: Cleanly Wrapped Category Tabs (no clipped text) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.15em] transition-all ${
                      active
                        ? 'bg-[#D6FF52] text-[#211421] ring-1 ring-[#211421]/25'
                        : 'us-muted-box border hover:border-[#211421]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <span className="us-text-muted text-[11px] uppercase tracking-[0.16em]">
              {filteredItems.length} {filteredItems.length === 1 ? 'plate' : 'plates'}
            </span>
          </div>

          {/* Expandable Dietary & Allergen Matrix */}
          {showFiltersPanel && (
            <div className="us-border mt-2 grid grid-cols-1 gap-5 border-t pt-4 md:grid-cols-12">
              <div className="md:col-span-5">
                <p className="us-text-muted text-[10px] font-semibold uppercase tracking-[0.2em]">
                  Dietary Profile
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {DIETARY_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDietary(opt)}
                      className={`px-3 py-1.5 text-xs ${
                        dietary === opt
                          ? 'bg-[#211421] font-semibold text-[#D6FF52]'
                          : 'us-border border'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-4">
                <p className="us-text-muted text-[10px] font-semibold uppercase tracking-[0.2em]">
                  Exclude Allergens
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ALLERGENS_LIST.map((allergen) => {
                    const active = excludedAllergens.includes(allergen);
                    return (
                      <button
                        key={allergen}
                        type="button"
                        onClick={() => toggleAllergen(allergen)}
                        className={`px-2.5 py-1.5 text-xs ${
                          active
                            ? 'border border-[#B4233B] bg-[#B4233B]/10 font-semibold text-[#B4233B]'
                            : 'us-border border'
                        }`}
                      >
                        No {allergen}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col justify-between md:col-span-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setOnlyPopular((p) => !p)}
                    className={`px-3 py-1.5 text-xs ${
                      onlyPopular ? 'bg-[#D6FF52] font-bold text-[#211421]' : 'us-border border'
                    }`}
                  >
                    Popular Only
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlyNew((p) => !p)}
                    className={`px-3 py-1.5 text-xs ${
                      onlyNew ? 'bg-[#D6FF52] font-bold text-[#211421]' : 'us-border border'
                    }`}
                  >
                    New Dishes
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlyAvailable((p) => !p)}
                    className={`px-3 py-1.5 text-xs ${
                      onlyAvailable ? 'bg-[#D6FF52] font-bold text-[#211421]' : 'us-border border'
                    }`}
                  >
                    In Kitchen Tonight
                  </button>
                </div>
                <button
                  type="button"
                  onClick={resetAll}
                  className="us-text-muted mt-3 self-start text-[11px] uppercase tracking-[0.18em] underline hover:opacity-80"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Editorial Menu Grid */}
      <section className="mx-auto max-w-[1400px] px-5 pt-12 md:px-10">
        {loading ? (
          <DishSkeletonGrid count={6} />
        ) : error ? (
          <div className="border border-[#FF7A8A]/60 bg-[#2E131D]/90 p-10 text-center text-[#F6F0E7]">
            <p className="font-display text-xl">{error}</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="us-card us-border border py-16 text-center">
            <p className="font-serif text-3xl italic">
              No dishes fit those exact criteria tonight.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-5 bg-[#211421] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#D6FF52]"
            >
              Show Complete Menu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((dish, index) => (
              <motion.article
                key={dish._id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.25) }}
                onClick={() => setSelectedDish(dish)}
                data-cursor="active"
                className="us-card us-border group flex cursor-pointer flex-col justify-between border p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div>
                  <div className="relative overflow-hidden bg-[#180E18]">
                    <img
                      src={resolveAssetUrl(dish.image)}
                      alt={dish.name}
                      className={`h-60 w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                        !dish.availability ? 'opacity-50 grayscale' : ''
                      }`}
                    />
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      {dish.isPopular && (
                        <span className="bg-[#D6FF52] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#211421]">
                          Popular
                        </span>
                      )}
                      {dish.isChefSpecial && (
                        <span className="inline-flex items-center gap-1 bg-[#211421]/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F6F0E7]">
                          <Sparkles className="h-3 w-3 text-[#D6FF52]" /> Chef Pick
                        </span>
                      )}
                      {dish.isNewDish && (
                        <span className="bg-[#B8A3C9] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#211421]">
                          New
                        </span>
                      )}
                      {!dish.availability && (
                        <span className="bg-[#FF7A8A] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#211421]">
                          Unavailable
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <span className="us-text-muted text-[11px] uppercase tracking-[0.18em]">
                      {dish.category} · {dish.preparationTime}m
                    </span>
                    <span className="bg-[#211421] px-2.5 py-1 font-display text-sm font-bold text-[#D6FF52]">
                      {formatINR(dish.price)}
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-2xl font-semibold transition-colors group-hover:underline">
                    {dish.name}
                  </h2>
                  <p className="us-text-muted mt-2 text-sm leading-relaxed">
                    {dish.description}
                  </p>
                </div>

                <div className="us-border mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[11px]">
                  <div className="flex flex-wrap gap-1.5">
                    {dish.dietaryTags?.slice(0, 3).map((tag) => (
                      <span key={tag} className="us-muted-box border px-2 py-0.5 font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>
                  {dish.spiceLevel && dish.spiceLevel !== 'None' && (
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Flame className="h-3 w-3 text-[#C2410C]" />
                      {dish.spiceLevel}
                    </span>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      <DishModal dish={selectedDish} onClose={() => setSelectedDish(null)} />
    </div>
  );
}
