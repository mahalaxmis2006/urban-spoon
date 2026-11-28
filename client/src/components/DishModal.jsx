import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Clock, Flame, AlertCircle, Sparkles, ArrowUpRight } from 'lucide-react';
import { resolveAssetUrl } from '../services/api';
import { formatINR } from '../utils/currency';

export default function DishModal({ dish, onClose }) {
  useEffect(() => {
    if (!dish) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dish, onClose]);

  if (!dish) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dish.name}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#120A12]/85 p-4 backdrop-blur-sm md:p-8"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto border border-[#F6F0E7]/20 bg-[#211421] text-[#F6F0E7] md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dish details"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center border border-[#F6F0E7]/25 bg-[#211421]/90 text-[#F6F0E7] hover:border-[#D6FF52] hover:text-[#D6FF52]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative min-h-[280px] bg-[#180E18] md:col-span-6 md:min-h-[460px]">
          <img
            src={resolveAssetUrl(dish.image)}
            alt={dish.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            {dish.isPopular && (
              <span className="bg-[#D6FF52] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#211421]">
                Popular
              </span>
            )}
            {dish.isChefSpecial && (
              <span className="inline-flex items-center gap-1 border border-[#F6F0E7]/30 bg-[#211421]/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F6F0E7]">
                <Sparkles className="h-3 w-3 text-[#D6FF52]" /> Chef Special
              </span>
            )}
            {!dish.availability && (
              <span className="bg-[#FF7A8A] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#211421]">
                Sold Out Tonight
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between p-6 md:col-span-6 md:p-9">
          <div>
            <div className="flex items-center justify-between gap-4 border-b border-[#F6F0E7]/12 pb-3">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#B8A3C9]">
                {dish.category}
              </span>
              <span className="font-display text-2xl font-semibold text-[#D6FF52]">
                {formatINR(dish.price)}
              </span>
            </div>

            <h2 className="mt-5 font-display text-3xl font-semibold leading-tight">
              {dish.name}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#B8A3C9]">
              {dish.description}
            </p>

            {/* Kitchen metrics */}
            <div className="mt-6 grid grid-cols-2 gap-3 border-y border-[#F6F0E7]/12 py-4 text-xs">
              <div className="flex items-center gap-2 text-[#F6F0E7]">
                <Clock className="h-4 w-4 text-[#D6FF52]" />
                <span>Prep: {dish.preparationTime} mins</span>
              </div>
              <div className="flex items-center gap-2 text-[#F6F0E7]">
                <Flame className="h-4 w-4 text-[#D6FF52]" />
                <span>Spice: {dish.spiceLevel || 'None'}</span>
              </div>
            </div>

            {/* Ingredients */}
            {dish.ingredients?.length > 0 && (
              <div className="mt-5">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#95879A]">
                  Key Ingredients
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {dish.ingredients.map((ing) => (
                    <span
                      key={ing}
                      className="border border-[#F6F0E7]/15 px-2.5 py-1 text-xs text-[#F6F0E7]"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Dietary & Allergens */}
            <div className="mt-5 space-y-3">
              {dish.dietaryTags?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {dish.dietaryTags.map((tag) => (
                    <span
                      key={tag}
                      className="bg-[#F6F0E7]/10 px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] text-[#F1EBDD]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-start gap-2 text-xs text-[#95879A]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B8A3C9]" />
                <span>
                  Allergens:{' '}
                  {dish.allergens?.length > 0 ? dish.allergens.join(', ') : 'No major declared allergens'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#F6F0E7]/12 pt-5">
            <span className="text-xs text-[#95879A]">
              {dish.availability ? 'Available tonight' : 'Returning next rotation'}
            </span>
            <Link
              to="/reserve"
              onClick={onClose}
              className="inline-flex items-center gap-2 bg-[#D6FF52] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#211421] hover:opacity-90"
            >
              Reserve for Dinner
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
