import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const SPACES = [
  {
    name: 'Private Dining Salon',
    capacity: 'Up to 18 guests',
    occasion: 'Business dinner',
    description:
      'Enclosed by raw linen drapery and plum plaster walls, our long walnut table hosts seated tastings, creative launches, and unhurried family milestones.',
    highlights: ['Dedicated host & sommelier', 'Custom printed keepsake menus', 'Zero-proof & wine pairing flights'],
    image: '/images/experience-private.svg',
  },
  {
    name: 'Chef’s Open Pass Counter',
    capacity: '2–6 guests',
    occasion: 'Celebration',
    description:
      'Front-row stools overlooking the wood hearth and finishing pass, ideal for curious eaters who want to talk technique directly with the cooks.',
    highlights: ['Seasonal bite previews', 'Direct kitchen conversation', 'Paced to your evening'],
    image: '/images/story-kitchen.jpg',
  },
  {
    name: 'Courtyard Window Alcove',
    capacity: '2–8 guests',
    occasion: 'Anniversary',
    description:
      'Tucked beside floor-to-ceiling glass overlooking olive trees and string-lit brick, tailored for intimate date nights and milestone toasts.',
    highlights: ['Quiet acoustic zone', 'Optional celebration dessert note', 'Evening candlelight'],
    image: '/images/hero-dining.jpg',
  },
];

export default function ExperiencesPage() {
  return (
    <div className="us-surface pt-28 pb-24">
      <section className="us-border mx-auto max-w-[1400px] border-b px-5 pb-14 md:px-10">
        <p className="inline-block bg-[#211421] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
          Spaces & Gatherings
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-5xl font-bold uppercase leading-[0.95] tracking-[-0.04em] sm:text-7xl">
          BUILT FOR BIRTHDAYS, TOASTS & QUIET NIGHTS.
        </h1>
        <p className="us-text-muted mt-5 max-w-2xl text-base">
          Whether it is two seats for a Tuesday conversation or eighteen guests around our private walnut table, every inquiry receives personal review from our host desk.
        </p>
      </section>

      <section className="mx-auto max-w-[1400px] space-y-20 px-5 pt-16 md:px-10">
        {SPACES.map((space, idx) => (
          <div
            key={space.name}
            className="us-border grid grid-cols-1 items-center gap-10 border-b pb-16 lg:grid-cols-12"
          >
            <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
              <img
                src={space.image}
                alt={space.name}
                className="h-[360px] w-full object-cover md:h-[430px]"
              />
            </div>
            <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
              <div className="us-text-muted flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em]">
                <span>0{idx + 1}</span>
                <span>·</span>
                <span>{space.capacity}</span>
              </div>
              <h2 className="mt-3 font-display text-3xl font-bold uppercase sm:text-4xl">
                {space.name}
              </h2>
              <p className="us-text-muted mt-4 text-base leading-relaxed">{space.description}</p>
              <ul className="mt-6 space-y-2 border-l-2 border-[#D6FF52] pl-4 text-sm font-medium">
                {space.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <Link
                to={`/reserve?occasion=${encodeURIComponent(space.occasion)}`}
                className="mt-8 inline-flex items-center gap-2 bg-[#D6FF52] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#211421]"
              >
                Inquire for This Experience
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
