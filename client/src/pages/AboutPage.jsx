import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const TEAM_NOTES = [
  {
    role: 'Culinary Direction',
    name: 'Chef Kabir Sen',
    note: 'Spent twelve years cooking over wood hearths across Mumbai, Copenhagen, and Northern California before opening Urban Spoon.',
  },
  {
    role: 'Pastry & Fermentation',
    name: 'Maren Lindqvist',
    note: 'Oversees our seasonal fruit shrubs, cultured creams, and low-sugar cacao work.',
  },
  {
    role: 'Dining Room & Host',
    name: 'Elena Vance',
    note: 'Designs the pacing of every evening—matching tables, lighting, and playlists to each group.',
  },
];

export default function AboutPage() {
  return (
    <div className="us-surface pt-28">
      <section className="mx-auto max-w-[1400px] px-5 pb-16 md:px-10 md:pb-24">
        <p className="inline-block bg-[#211421] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
          Our Story
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-5xl font-bold uppercase leading-[0.96] tracking-[-0.04em] sm:text-7xl">
          MADE FOR THE CURIOUS PALATE.
        </h1>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="us-text-muted space-y-6 text-base leading-relaxed lg:col-span-5">
            <p className="font-serif text-2xl italic opacity-95">
              “Food is not just served. It is experienced.”
            </p>
            <p>
              Urban Spoon was created for people who believe that a great meal is more than a plate of food. We bring together seasonal ingredients, creative ideas, and a welcoming atmosphere to make every visit memorable.
            </p>
            <p>
              Instead of a stiff tasting temple or a rushed neighborhood bistro, we wanted a dining room that feels like an evening at a thoughtful friend’s studio—where smoke, acidity, warmth, and conversation carry equal weight.
            </p>
            <p>
              From the first bite to the last conversation, we believe the best experiences happen around the table.
            </p>
          </div>

          <div className="lg:col-span-7">
            <img
              src="/images/story-kitchen.jpg"
              alt="Chefs plating in the Urban Spoon kitchen"
              className="h-[460px] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Porcelain Contrast Band */}
      <section className="bg-[#F1EBDD] py-20 text-[#251727]">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#95879A]">
            The People Behind the Pass
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold uppercase tracking-[-0.03em]">
            Kitchen & Dining Room
          </h2>

          <div className="mt-10 grid grid-cols-1 divide-y divide-[#251727]/15 border-y border-[#251727]/15 md:grid-cols-3 md:divide-x md:divide-y-0">
            {TEAM_NOTES.map((person) => (
              <div key={person.name} className="py-6 md:px-8 md:first:pl-0 md:last:pr-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#95879A]">
                  {person.role}
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold">{person.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#251727]/80">{person.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-4">
            <Link
              to="/reserve"
              className="inline-flex items-center gap-2 bg-[#211421] px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#D6FF52]"
            >
              Reserve Your Table
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 border border-[#251727] px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#251727]"
            >
              See Tonight's Menu
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
