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
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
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
      .filter((i) => i.name.toLowerCase().includes(q) || i.ingredients?.some((ing) => ing.toLowerCase().includes(q)))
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
      list = list.filter(
        (i) => !i.allergens?.some((a) => excludedAllergens.includes(a))
      );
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

  return (
    <div className="pt-28 pb-24">
      {/* Editorial Header */}
      <section className="mx-auto max-w-[1400px] border-b border-[#F6F0E7]/14 px-5 pb-12 md:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
              Seasonal Kitchen Index
            </p>
            <h1 className="mt-3 font-display text-5xl font-bold uppercase leading-[0.95] tracking-[-0.04em] sm:text-7xl">
              THE MENU
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#B8A3C9] sm:text-base">
              Built around open fire, fermented glazes, and local produce. Select any dish to inspect its ingredients, preparation time, spice profile, and declared allergens.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Link
              to="/reserve"
              className="inline-flex items-center gap-2 bg-[#D6FF52] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#211421]"
            >
              Reserve a Table
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Sticky Editorial Filter Bar */}
      <section className="sticky top-[68px] z-30 border-b border-[#F6F0E7]/14 bg-[#211421]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1400px] px-5 py-4 md:px-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Categories */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                    category === cat
                      ? 'bg-[#D6FF52] text-[#211421]'
                      : 'border border-[#F6F0E7]/18 text-[#F6F0E7] hover:border-[#D6FF52]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search + Sort + Filter Drawer Toggle */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#95879A]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search dish or ingredient..."
                  className="w-full border border-[#F6F0E7]/20 bg-[#180E18] py-2 pl-9 pr-8 text-xs text-[#F6F0E7] placeholder:text-[#95879A] focus:border-[#D6FF52] focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#95879A] hover:text-[#F6F0E7]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                {searchSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-40 mt-1 border border-[#F6F0E7]/20 bg-[#180E18] shadow-xl">
                    {searchSuggestions.map((s) => (
                      <button
                        key={s._id}
                        type="button"
                        onClick={() => {
                          setSelectedDish(s);
                          setSearch(s.name);
                        }}
                        className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-[#2A1A2B]"
                      >
                        <span>{s.name}</span>
                        <span className="text-[#D6FF52]">{formatINR(s.price)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <select
                aria-label="Sort menu"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2 text-xs text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
              >
                <option value="popular">Popular First</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
                <option value="newest">New Additions</option>
              </select>

              <button
                type="button"
                onClick={() => setShowFiltersMobile((p) => !p)}
                className={`inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] ${
                  showFiltersMobile || dietary !== 'All' || excludedAllergens.length > 0 || onlyPopular || onlyNew
                    ? 'border-[#D6FF52] text-[#D6FF52]'
                    : 'border-[#F6F0E7]/20 text-[#F6F0E7]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Dietary & Allergens
              </button>
            </div>
          </div>

          {/* Expandable Dietary & Allergen Matrix */}
          {showFiltersMobile && (
            <div className="mt-4 grid grid-cols-1 gap-5 border-t border-[#F6F0E7]/12 pt-4 md:grid-cols-12">
              <div className="md:col-span-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#95879A]">
                  Dietary Profile
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {DIETARY_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDietary(opt)}
                      className={`px-3 py-1 text-xs ${
                        dietary === opt
                          ? 'bg-[#D6FF52] font-semibold text-[#211421]'
                          : 'border border-[#F6F0E7]/18 text-[#F1EBDD]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#95879A]">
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
                        className={`px-2.5 py-1 text-xs ${
                          active
                            ? 'border border-[#FF9AA6] bg-[#FF7A8A]/20 text-[#FF9AA6]'
                            : 'border border-[#F6F0E7]/18 text-[#B8A3C9]'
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
                    className={`px-3 py-1 text-xs ${
                      onlyPopular ? 'bg-[#B8A3C9] text-[#211421] font-semibold' : 'border border-[#F6F0E7]/18'
                    }`}
                  >
                    Popular Only
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlyNew((p) => !p)}
                    className={`px-3 py-1 text-xs ${
                      onlyNew ? 'bg-[#B8A3C9] text-[#211421] font-semibold' : 'border border-[#F6F0E7]/18'
                    }`}
                  >
                    New Dishes
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlyAvailable((p) => !p)}
                    className={`px-3 py-1 text-xs ${
                      onlyAvailable ? 'bg-[#B8A3C9] text-[#211421] font-semibold' : 'border border-[#F6F0E7]/18'
                    }`}
                  >
                    In Kitchen Tonight
                  </button>
                </div>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-3 self-start text-[11px] uppercase tracking-[0.18em] text-[#95879A] underline hover:text-[#D6FF52]"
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
          <div className="border border-[#FF7A8A]/40 bg-[#2E131D]/50 p-10 text-center">
            <p className="font-display text-xl">{error}</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="border border-[#F6F0E7]/15 py-16 text-center">
            <p className="font-serif text-3xl italic text-[#F1EBDD]">
              No dishes fit those exact criteria tonight.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-5 bg-[#D6FF52] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#211421]"
            >
              Show Complete Menu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((dish, index) => (
              <motion.article
                key={dish._id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.25) }}
                onClick={() => setSelectedDish(dish)}
                data-cursor="active"
                className="group flex cursor-pointer flex-col justify-between border-b border-[#F6F0E7]/14 pb-6"
              >
                <div>
                  <div className="relative overflow-hidden bg-[#180E18]">
                    <img
                      src={resolveAssetUrl(dish.image)}
                      alt={dish.name}
                      className={`h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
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
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#95879A]">
                      {dish.category} · {dish.preparationTime}m
                    </span>
                    <span className="font-display text-xl font-bold text-[#D6FF52]">
                      {formatINR(dish.price)}
                    </span>
                  </div>

                  <h2 className="mt-1.5 font-display text-2xl font-semibold transition-colors group-hover:text-[#D6FF52]">
                    {dish.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#B8A3C9]">
                    {dish.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 text-[11px] text-[#95879A]">
                  <div className="flex flex-wrap gap-1.5">
                    {dish.dietaryTags?.slice(0, 3).map((tag) => (
                      <span key={tag} className="border border-[#F6F0E7]/14 px-2 py-0.5 text-[#F1EBDD]">
                        {tag}
                      </span>
                    ))}
                  </div>
                  {dish.spiceLevel && dish.spiceLevel !== 'None' && (
                    <span className="inline-flex items-center gap-1 text-[#B8A3C9]">
                      <Flame className="h-3 w-3 text-[#D6FF52]" />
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
