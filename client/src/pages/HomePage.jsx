import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDown,
  Flame,
  Search,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Star,
} from 'lucide-react';
import { menuApi, reviewApi, resolveAssetUrl } from '../services/api';
import { formatINR } from '../utils/currency';
import DishModal from '../components/DishModal';
import { DishSkeletonGrid } from '../components/EditorialSkeleton';

const MENU_TABS = [
  'All',
  'Starters',
  'Main Course',
  'Desserts',
  'Drinks',
  'Vegetarian',
  'Vegan',
  'Chef Specials',
];

const EXPERIENCE_LIST = [
  {
    title: 'Private dining',
    tag: '8–18 Guests',
    occasion: 'Business dinner',
    note: 'A candlelit walnut salon tucked behind linen curtains with a tailored multi-course sharing progression.',
  },
  {
    title: 'Birthday celebrations',
    tag: 'Custom Pastry',
    occasion: 'Birthday',
    note: 'Long communal tables, bespoke zero-proof or cellar toasts, and a plated dessert moment from our pastry bench.',
  },
  {
    title: 'Family dinners',
    tag: 'Shared Plates',
    occasion: 'Family gathering',
    note: 'Generous hearth roasts and bright seasonal bowls paced unhurriedly for three generations around one table.',
  },
  {
    title: 'Date nights',
    tag: 'Window Two-Tops',
    occasion: 'Anniversary',
    note: 'Intimate corner seating by the courtyard glass, soft acoustic warmth, and thoughtful two-person tasting splits.',
  },
  {
    title: 'Group gatherings',
    tag: 'Curated Menus',
    occasion: 'Celebration',
    note: 'Effortless family-style feasting for teams, creative launches, and evenings that run past dessert.',
  },
];

const PILLARS = [
  {
    num: '01',
    title: 'Seasonal ingredients',
    body: 'Menus shift with northern coastal harvests, bitter winter citrus, and small-farm dairy.',
  },
  {
    num: '02',
    title: 'Crafted by curiosity',
    body: 'Classic technique meets woodsmoke, fermented glazes, and unhurried reductions.',
  },
  {
    num: '03',
    title: 'Inspired by cultures',
    body: 'Spice traditions from South Asia, Mediterranean hearths, and East Asian pantry ferments.',
  },
  {
    num: '04',
    title: 'Made for sharing',
    body: 'Every plate arrives built for reaching across the table and sparking the next story.',
  },
];

export default function HomePage() {
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  const [previewSearch, setPreviewSearch] = useState('');
  const [previewSort, setPreviewSort] = useState('popular');
  const [dietFilter, setDietFilter] = useState('All');
  const [selectedDish, setSelectedDish] = useState(null);

  const [reviews, setReviews] = useState([]);
  const [reviewIndex, setReviewIndex] = useState(0);

  useEffect(() => {
    let mounted = true;
    const loadData = async () => {
      try {
        const [menuRes, reviewRes] = await Promise.all([
          menuApi.list({ availableOnly: 'true' }),
          reviewApi.listApproved(),
        ]);
        if (!mounted) return;
        setMenuItems(menuRes.items || []);
        setReviews(reviewRes.reviews || []);
      } catch (err) {
        console.error('Homepage data load error:', err);
      } finally {
        if (mounted) setMenuLoading(false);
      }
    };
    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  const signatureDishes = useMemo(() => {
    const popular = menuItems.filter((item) => item.isPopular);
    return (popular.length > 0 ? popular : menuItems).slice(0, 6);
  }, [menuItems]);

  const filteredPreview = useMemo(() => {
    let list = [...menuItems];
    if (activeTab !== 'All') {
      if (activeTab === 'Vegetarian' || activeTab === 'Vegan') {
        list = list.filter((d) => d.dietaryTags?.includes(activeTab));
      } else if (activeTab === 'Chef Specials') {
        list = list.filter((d) => d.isChefSpecial);
      } else {
        list = list.filter((d) => d.category === activeTab);
      }
    }
    if (dietFilter !== 'All') {
      list = list.filter((d) => d.dietaryTags?.includes(dietFilter));
    }
    if (previewSearch.trim()) {
      const q = previewSearch.toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q)
      );
    }
    if (previewSort === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (previewSort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0));

    return list.slice(0, 6);
  }, [menuItems, activeTab, dietFilter, previewSearch, previewSort]);

  const currentReview = reviews[reviewIndex] || null;

  return (
    <div>
      {/* A + B. ASYMMETRICAL FULL-SCREEN HERO */}
      <section className="relative flex min-h-screen items-end overflow-hidden bg-[#211421] pt-28 pb-14 text-[#F6F0E7] md:items-center md:pb-20">
        {/* Background moody food photography + editorial mask */}
        <div className="absolute inset-0">
          <img
            src="/images/hero-dining.jpg"
            alt="Candlelit contemporary dining spread at Urban Spoon"
            className="h-full w-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#211421] via-[#211421]/82 to-[#211421]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#211421] via-transparent to-[#211421]/60" />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-[1400px] grid-cols-1 items-end gap-10 px-5 md:grid-cols-12 md:px-10">
          {/* Left vertical index + massive asymmetrical headline */}
          <div className="md:col-span-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-6 inline-flex items-center gap-3 border border-[#F6F0E7]/20 bg-[#211421]/70 px-3.5 py-1.5 backdrop-blur-sm"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#D6FF52]" />
              <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#F1EBDD]">
                CRAFTED WITH CURIOSITY · SERVED WITH SOUL
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08 }}
              className="font-display text-5xl font-bold uppercase leading-[0.94] tracking-[-0.04em] sm:text-7xl lg:text-[6.2rem]"
            >
              GOOD FOOD.
              <br />
              <span className="text-[#D6FF52]">UNEXPECTED</span>
              <br />
              STORIES.
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18 }}
              className="mt-8 max-w-xl border-l border-[#D6FF52]/60 pl-5"
            >
              <p className="font-serif text-2xl italic text-[#F1EBDD]">
                Come hungry. Leave with a story.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#B8A3C9] sm:text-base">
                An unconventional dining experience where every plate has a story and every moment deserves a seat.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.28 }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/reserve"
                className="inline-flex items-center gap-2.5 bg-[#D6FF52] px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#211421] transition-transform duration-200 hover:-translate-y-0.5"
              >
                FIND YOUR TABLE
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to="/menu"
                className="inline-flex items-center gap-2.5 border border-[#F6F0E7]/35 bg-[#211421]/60 px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#F6F0E7] backdrop-blur-sm transition-colors hover:border-[#D6FF52] hover:text-[#D6FF52]"
              >
                EXPLORE THE MENU
              </Link>
            </motion.div>
          </div>

          {/* Right asymmetrical editorial metadata + rotating circular badge */}
          <div className="flex items-end justify-between md:col-span-4 md:flex-col md:items-end md:gap-12">
            {/* Rotating SVG circular stamp */}
            <div className="relative flex h-32 w-32 items-center justify-center">
              <svg viewBox="0 0 140 140" className="spin-slow h-full w-full">
                <defs>
                  <path
                    id="circleTextPath"
                    d="M 70, 70 m -50, 0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0"
                  />
                </defs>
                <text fill="#F6F0E7" fontSize="9.8" letterSpacing="3.4" fontFamily="Space Grotesk">
                  <textPath href="#circleTextPath">
                    URBAN SPOON · SEASONAL KITCHEN · BENGALURU ·
                  </textPath>
                </text>
              </svg>
              <Link
                to="/reserve"
                aria-label="Reserve your experience"
                className="absolute flex h-12 w-12 items-center justify-center rounded-full border border-[#D6FF52] bg-[#211421] text-[#D6FF52] transition-transform hover:scale-110"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="hidden text-right md:block">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#95879A]">
                Dinner Service
              </p>
              <p className="mt-1 font-display text-sm text-[#F6F0E7]">
                Tue – Sun · 5:30 PM – 11:00 PM
              </p>
              <a
                href="#discover"
                className="mt-6 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#D6FF52]"
              >
                Scroll to read
                <ArrowDown className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* C. SIGNATURE EXPERIENCE SECTION — LIGHT EDITORIAL COLLAGE */}
      <section id="discover" className="bg-[#F1EBDD] py-20 text-[#251727] md:py-28">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Editorial headline + vertical tag */}
            <div className="flex gap-5 lg:col-span-6">
              <span className="vertical-label hidden shrink-0 text-[11px] font-medium uppercase tracking-[0.26em] text-[#95879A] sm:block">
                PHILOSOPHY · 01
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#95879A]">
                  The Kitchen Ethos
                </p>
                <h2 className="mt-4 font-display text-4xl font-bold uppercase leading-[0.98] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
                  WE DON'T FOLLOW THE RECIPE. WE FOLLOW THE FEELING.
                </h2>
                <p className="mt-6 max-w-lg text-base leading-relaxed text-[#251727]/80">
                  Our menu is written each week around what arrived crisp from the morning market, what has been fermenting quietly in clay crocks, and what sparks conversation across a candlelit table.
                </p>

                <div className="mt-10 divide-y divide-[#251727]/15 border-y border-[#251727]/15">
                  {PILLARS.map((pillar) => (
                    <div key={pillar.num} className="grid grid-cols-12 gap-3 py-5">
                      <span className="col-span-2 font-display text-xs font-semibold text-[#95879A]">
                        {pillar.num}
                      </span>
                      <div className="col-span-10">
                        <h3 className="font-display text-lg font-semibold">{pillar.title}</h3>
                        <p className="mt-1 text-sm text-[#251727]/75">{pillar.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Overlapping editorial photography collage */}
            <div className="relative lg:col-span-6">
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-9 overflow-hidden">
                  <img
                    src="/images/story-kitchen.jpg"
                    alt="Chefs finishing plates at the Urban Spoon open pass"
                    className="h-[380px] w-full object-cover md:h-[480px]"
                  />
                </div>
                <div className="col-span-3 flex flex-col justify-between border-l border-[#251727]/15 pl-3">
                  <span className="font-serif text-sm italic text-[#251727]/75">
                    "Cook with instinct, plate with restraint."
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#95879A]">
                    Open Pass
                  </span>
                </div>
              </div>

              <div className="-mt-16 ml-auto w-3/4 border-8 border-[#F1EBDD] bg-[#211421] shadow-2xl sm:w-2/3">
                <img
                  src="/images/dish-firecracker-paneer.jpg"
                  alt="Smoked Firecracker Paneer glazed in chili honey"
                  className="h-56 w-full object-cover md:h-64"
                />
                <div className="flex items-center justify-between px-4 py-3 text-xs text-[#F6F0E7]">
                  <span className="uppercase tracking-[0.16em]">Woodsmoke & Spice</span>
                  <span className="text-[#D6FF52]">Plate 02</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D1. SIGNATURE DISHES EDITORIAL SHOWCASE */}
      <section id="signature-dishes" className="bg-[#211421] py-20 text-[#F6F0E7] md:py-28">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-[#F6F0E7]/14 pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
                On the Table Tonight
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">
                Signature Plates & Pours
              </h2>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F1EBDD] hover:text-[#D6FF52]"
            >
              Inspect Full Menu
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {menuLoading ? (
            <div className="mt-10">
              <DishSkeletonGrid count={6} />
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {signatureDishes.map((dish, idx) => {
                const isVeg =
                  dish.dietaryTags?.includes('Vegetarian') || dish.dietaryTags?.includes('Vegan');
                return (
                  <motion.article
                    key={dish._id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: idx * 0.05 }}
                    onClick={() => setSelectedDish(dish)}
                    data-cursor="active"
                    className={`group cursor-pointer border-b border-[#F6F0E7]/14 pb-6 ${
                      idx % 3 === 1 ? 'lg:translate-y-6' : ''
                    }`}
                  >
                    <div className="relative overflow-hidden bg-[#180E18]">
                      <img
                        src={resolveAssetUrl(dish.image)}
                        alt={dish.name}
                        className="h-72 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute left-3 top-3 flex gap-2">
                        {dish.isPopular && (
                          <span className="bg-[#D6FF52] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#211421]">
                            Popular
                          </span>
                        )}
                        <span className="bg-[#211421]/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F6F0E7]">
                          {isVeg ? 'Veg' : 'Non-Veg'}
                        </span>
                      </div>
                      <span className="absolute bottom-3 right-3 bg-[#211421]/90 px-3 py-1 font-display text-sm font-semibold text-[#D6FF52]">
                        {formatINR(dish.price)}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#95879A]">
                      <span>{dish.category}</span>
                      {dish.spiceLevel && dish.spiceLevel !== 'None' && (
                        <span className="inline-flex items-center gap-1 text-[#B8A3C9]">
                          <Flame className="h-3 w-3 text-[#D6FF52]" />
                          {dish.spiceLevel}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-semibold transition-colors group-hover:text-[#D6FF52]">
                      {dish.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#B8A3C9]">
                      {dish.description}
                    </p>
                    <p className="mt-3 text-[11px] text-[#95879A]">
                      Allergens: {dish.allergens?.length ? dish.allergens.join(', ') : 'None declared'}
                    </p>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* D2. INTERACTIVE MENU PREVIEW — WARM PORCELAIN */}
      <section className="bg-[#F1EBDD] py-20 text-[#251727] md:py-28">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#95879A]">
                Interactive Menu Index
              </p>
              <h2 className="mt-2 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">
                Curate Your Evening
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-6 lg:justify-end">
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#95879A]" />
                <input
                  type="text"
                  value={previewSearch}
                  onChange={(e) => setPreviewSearch(e.target.value)}
                  placeholder="Search truffle, citrus, paneer..."
                  className="w-full border border-[#251727]/20 bg-transparent py-2.5 pl-10 pr-3 text-sm text-[#251727] placeholder:text-[#95879A] focus:border-[#211421] focus:outline-none"
                />
              </div>
              <select
                aria-label="Dietary filter"
                value={dietFilter}
                onChange={(e) => setDietFilter(e.target.value)}
                className="border border-[#251727]/20 bg-[#F1EBDD] px-3 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#251727] focus:outline-none"
              >
                <option value="All">All Diets</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Gluten-Free">Gluten-Free</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
              <select
                aria-label="Sort dishes"
                value={previewSort}
                onChange={(e) => setPreviewSort(e.target.value)}
                className="border border-[#251727]/20 bg-[#F1EBDD] px-3 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#251727] focus:outline-none"
              >
                <option value="popular">Popular First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="mt-8 flex gap-2 overflow-x-auto border-b border-[#251727]/15 pb-4">
            {MENU_TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`shrink-0 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                    active
                      ? 'bg-[#211421] text-[#D6FF52]'
                      : 'border border-[#251727]/18 text-[#251727] hover:border-[#211421]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* Editorial Table-style Menu Rows */}
          <div className="mt-6 divide-y divide-[#251727]/15">
            {filteredPreview.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-serif text-2xl italic text-[#251727]/75">
                  No plates match that exact filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('All');
                    setDietFilter('All');
                    setPreviewSearch('');
                  }}
                  className="mt-4 border border-[#251727] px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredPreview.map((dish) => (
                <motion.div
                  key={dish._id}
                  layout
                  onClick={() => setSelectedDish(dish)}
                  className="group grid cursor-pointer grid-cols-1 items-center gap-4 py-5 transition-colors hover:bg-[#E6DEC9]/55 md:grid-cols-12 md:px-3"
                >
                  <div className="flex items-center gap-4 md:col-span-5">
                    <img
                      src={resolveAssetUrl(dish.image)}
                      alt={dish.name}
                      className="h-16 w-20 shrink-0 object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-semibold group-hover:underline">
                          {dish.name}
                        </h3>
                        {dish.isChefSpecial && (
                          <Sparkles className="h-3.5 w-3.5 text-[#211421]" />
                        )}
                      </div>
                      <span className="text-[11px] uppercase tracking-[0.16em] text-[#95879A]">
                        {dish.category} · {dish.dietaryTags?.slice(0, 2).join(' / ')}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#251727]/75 md:col-span-5">{dish.description}</p>

                  <div className="flex items-center justify-between md:col-span-2 md:justify-end md:gap-4">
                    <span className="font-display text-lg font-bold">
                      {formatINR(dish.price)}
                    </span>
                    <ArrowUpRight className="h-4 w-4 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </div>
                </motion.div>
              ))
            )}
          </div>

          <div className="mt-8 flex justify-end">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 bg-[#211421] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D6FF52] hover:opacity-90"
            >
              Open Full Editorial Menu
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* E. OUR STORY SECTION */}
      <section id="our-story" className="bg-[#211421] py-20 text-[#F6F0E7] md:py-28">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-12 px-5 md:grid-cols-12 md:px-10">
          <div className="relative md:col-span-6">
            <img
              src="/images/story-kitchen.jpg"
              alt="Inside the Urban Spoon kitchen"
              className="h-[420px] w-full object-cover md:h-[540px]"
            />
            <div className="absolute -bottom-5 right-4 border border-[#F6F0E7]/20 bg-[#211421] px-5 py-3 text-xs uppercase tracking-[0.2em] text-[#D6FF52]">
              Est. Lavelle Courtyard
            </div>
          </div>

          <div className="md:col-span-6 md:pl-8">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#B8A3C9]">
              Our Story
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold uppercase leading-[0.98] tracking-[-0.03em] sm:text-5xl">
              MADE FOR THE CURIOUS PALATE.
            </h2>
            <div className="mt-7 space-y-5 text-base leading-relaxed text-[#F1EBDD]/85">
              <p>
                Urban Spoon was created for people who believe that a great meal is more than a plate of food.
              </p>
              <p>
                We bring together seasonal ingredients, creative ideas, and a welcoming atmosphere to make every visit memorable.
              </p>
              <p>
                From the first bite to the last conversation, we believe the best experiences happen around the table.
              </p>
            </div>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 border border-[#F6F0E7]/30 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] hover:border-[#D6FF52] hover:text-[#D6FF52]"
              >
                Read the Full Story
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* F. EDITORIAL QUOTE SECTION */}
      <section className="border-y border-[#F6F0E7]/12 bg-[#180E18] py-20 text-[#F6F0E7] md:py-28">
        <div className="mx-auto max-w-5xl px-5 text-center md:px-10">
          <motion.blockquote
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="font-serif text-3xl italic leading-snug text-[#F1EBDD] sm:text-5xl md:text-[3.4rem]"
          >
            “Some of the best memories begin with an empty plate and end with a story worth telling.”
          </motion.blockquote>
          <p className="mt-6 text-xs uppercase tracking-[0.26em] text-[#D6FF52]">
            Urban Spoon — Kitchen Journal
          </p>
        </div>
      </section>

      {/* G. EXPERIENCES SECTION */}
      <section id="experiences" className="bg-[#F1EBDD] py-20 text-[#251727] md:py-28">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#95879A]">
                Gatherings & Occasions
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold uppercase leading-none tracking-[-0.03em] sm:text-5xl">
                Rooms Built Around Conversation
              </h2>
              <div className="mt-8 overflow-hidden bg-[#211421]">
                <img
                  src="/images/experience-private.svg"
                  alt="Urban Spoon private dining room"
                  className="h-80 w-full object-cover"
                />
              </div>
              <Link
                to="/experiences"
                className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#211421] underline underline-offset-4"
              >
                Explore Private Dining & Spaces
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="divide-y divide-[#251727]/15 border-y border-[#251727]/15 lg:col-span-7">
              {EXPERIENCE_LIST.map((exp) => (
                <Link
                  key={exp.title}
                  to={`/reserve?occasion=${encodeURIComponent(exp.occasion)}`}
                  className="group flex flex-col justify-between gap-3 py-6 transition-colors hover:bg-[#E6DEC9]/60 sm:flex-row sm:items-center sm:px-3"
                >
                  <div className="max-w-lg">
                    <div className="flex items-center gap-3">
                      <h3 className="font-display text-2xl font-semibold">{exp.title}</h3>
                      <span className="border border-[#251727]/25 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em]">
                        {exp.tag}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[#251727]/75">{exp.note}</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#211421] group-hover:translate-x-1 transition-transform">
                    Inquire
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* H. CUSTOMER REVIEWS CAROUSEL */}
      <section className="bg-[#211421] py-20 text-[#F6F0E7] md:py-24">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-[#F6F0E7]/14 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#B8A3C9]">
                Notes From the Dining Room
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase sm:text-4xl">
                Guest Impressions
              </h2>
            </div>
            <Link
              to="/feedback"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#D6FF52] hover:underline"
            >
              Leave Your Review
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {currentReview ? (
            <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-9">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < currentReview.rating
                            ? 'fill-[#D6FF52] text-[#D6FF52]'
                            : 'text-[#95879A]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs uppercase tracking-[0.16em] text-[#B8A3C9]">
                    {currentReview.category}
                  </span>
                  {currentReview.isDemo && (
                    <span className="border border-[#95879A]/40 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#95879A]">
                      Sample Demo Review
                    </span>
                  )}
                </div>

                <p className="mt-5 font-serif text-2xl italic leading-relaxed text-[#F1EBDD] sm:text-3xl">
                  “{currentReview.message}”
                </p>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6FF52]">
                  — {currentReview.customerName}
                </p>
              </div>

              <div className="flex items-center gap-3 lg:col-span-3 lg:justify-end">
                <button
                  type="button"
                  aria-label="Previous review"
                  onClick={() =>
                    setReviewIndex((prev) => (prev - 1 + reviews.length) % reviews.length)
                  }
                  className="flex h-11 w-11 items-center justify-center border border-[#F6F0E7]/25 hover:border-[#D6FF52] hover:text-[#D6FF52]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-2 text-xs tracking-[0.2em] text-[#95879A]">
                  0{reviewIndex + 1} / 0{reviews.length}
                </span>
                <button
                  type="button"
                  aria-label="Next review"
                  onClick={() => setReviewIndex((prev) => (prev + 1) % reviews.length)}
                  className="flex h-11 w-11 items-center justify-center border border-[#F6F0E7]/25 hover:border-[#D6FF52] hover:text-[#D6FF52]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-8 text-sm text-[#95879A]">
              No approved guest reviews yet. Be the first to share a note.
            </p>
          )}
        </div>
      </section>

      {/* I. RESERVATION CTA */}
      <section className="bg-[#D6FF52] py-20 text-[#211421] md:py-24">
        <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-8 px-5 md:flex-row md:items-end md:px-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#211421]/70">
              Table Inquiries
            </p>
            <h2 className="mt-3 font-display text-5xl font-bold uppercase leading-[0.94] tracking-[-0.04em] sm:text-7xl">
              YOUR TABLE.
              <br />
              YOUR MOMENT.
            </h2>
            <p className="mt-4 max-w-md text-base font-medium text-[#211421]/85">
              Make room for good food and better memories.
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/reserve"
              className="inline-flex items-center gap-2.5 bg-[#211421] px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#D6FF52] transition-transform hover:-translate-y-0.5"
            >
              RESERVE A TABLE
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/track-reservation"
              className="inline-flex items-center gap-2 border border-[#211421] px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#211421] hover:bg-[#211421]/10"
            >
              Track Existing Inquiry
            </Link>
          </div>
        </div>
      </section>

      <DishModal dish={selectedDish} onClose={() => setSelectedDish(null)} />
    </div>
  );
}
