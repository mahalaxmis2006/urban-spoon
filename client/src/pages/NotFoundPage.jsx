import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center px-5 pt-28 pb-20 text-center">
      <div className="max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#D6FF52]">
          404 · Table Not Found
        </p>
        <h1 className="mt-4 font-display text-6xl font-bold uppercase tracking-[-0.04em] sm:text-8xl">
          EMPTY SEAT.
        </h1>
        <p className="mt-4 font-serif text-2xl italic text-[#B8A3C9]">
          This page stepped out between courses. Let’s bring you back to the dining room.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-[#D6FF52] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#211421]"
          >
            Back to Home
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            to="/menu"
            className="border border-[#F6F0E7]/25 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em]"
          >
            Explore Menu
          </Link>
        </div>
      </div>
    </div>
  );
}
