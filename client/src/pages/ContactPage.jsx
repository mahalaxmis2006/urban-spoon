import { Link } from 'react-router-dom';
import { MapPin, Clock, Phone, Mail, ArrowUpRight } from 'lucide-react';

export default function ContactPage() {
  return (
    <div className="pt-28 pb-24">
      <section className="mx-auto max-w-[1400px] px-5 md:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
          Find Us
        </p>
        <h1 className="mt-3 font-display text-5xl font-bold uppercase leading-[0.95] tracking-[-0.04em] sm:text-7xl">
          CONTACT & HOURS
        </h1>

        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-8 border-t border-[#F6F0E7]/14 pt-8 lg:col-span-6">
            <div className="flex items-start gap-4">
              <MapPin className="mt-1 h-5 w-5 text-[#D6FF52]" />
              <div>
                <h2 className="font-display text-xl font-semibold">Dining Room Address</h2>
                <p className="mt-1 text-sm text-[#B8A3C9]">
                  14 Lavelle Courtyard, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038
                </p>
                <p className="mt-1 text-xs text-[#95879A]">
                  Courtyard entrance beside the banyan verandah; valet available after 5:30 PM.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Clock className="mt-1 h-5 w-5 text-[#D6FF52]" />
              <div>
                <h2 className="font-display text-xl font-semibold">Service Hours</h2>
                <p className="mt-1 text-sm text-[#B8A3C9]">
                  Tuesday – Thursday: 5:30 PM – 10:30 PM
                  <br />
                  Friday – Sunday: 5:30 PM – 11:00 PM
                  <br />
                  Monday: Closed for kitchen prep & fermentation
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Phone className="mt-1 h-5 w-5 text-[#D6FF52]" />
              <div>
                <h2 className="font-display text-xl font-semibold">Host Desk</h2>
                <a href="tel:+918041287790" className="mt-1 block text-sm text-[#F1EBDD] hover:text-[#D6FF52]">
                  +91 80 4128 7790
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Mail className="mt-1 h-5 w-5 text-[#D6FF52]" />
              <div>
                <h2 className="font-display text-xl font-semibold">Direct Inquiries</h2>
                <a
                  href="mailto:table@urbanspoon.studio"
                  className="mt-1 block text-sm text-[#F1EBDD] hover:text-[#D6FF52]"
                >
                  table@urbanspoon.studio
                </a>
              </div>
            </div>
          </div>

          <div className="border border-[#F6F0E7]/16 bg-[#2A1A2B]/60 p-8 md:p-10 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6FF52]">
              Fastest Way to Book
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold uppercase">
              Table Inquiries & Tracking
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#B8A3C9]">
              Every table request generates a unique Reference ID immediately so you can check confirmation status, request time shifts, or note dietary adjustments anytime.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/reserve"
                className="inline-flex items-center justify-center gap-2 bg-[#D6FF52] px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#211421]"
              >
                Start Table Inquiry
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to="/track-reservation"
                className="inline-flex items-center justify-center border border-[#F6F0E7]/25 px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#F6F0E7] hover:border-[#D6FF52]"
              >
                Track Existing ID
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
