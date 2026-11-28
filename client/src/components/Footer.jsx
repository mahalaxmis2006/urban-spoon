import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Clock, Phone, Mail, Instagram } from 'lucide-react';
import { newsletterApi, getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function Footer() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [policyModal, setPolicyModal] = useState(null);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await newsletterApi.subscribe(email.trim());
      setFeedback({ type: 'success', message: res.message });
      showToast(res.message, 'success');
      setEmail('');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Could not complete your subscription.');
      setFeedback({ type: 'error', message: msg });
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-[#F6F0E7]/14 bg-[#180E18] text-[#F6F0E7]">
      <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left editorial statement & newsletter */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 font-display text-xl font-semibold tracking-[0.18em]">
              <span className="h-2.5 w-2.5 bg-[#D6FF52]" />
              URBAN SPOON
            </div>
            <p className="mt-5 max-w-md font-serif text-2xl italic leading-snug text-[#F1EBDD]">
              Food is not just served. It is experienced.
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#95879A]">
              Seasonal tasting dispatches, late-night supper club openings, and cellar pairings. Twice a month, never noise.
            </p>

            <form onSubmit={handleSubscribe} className="mt-7 max-w-md">
              <label htmlFor="footer-newsletter" className="block text-[11px] uppercase tracking-[0.2em] text-[#B8A3C9]">
                Join the Table Dispatch
              </label>
              <div className="mt-2.5 flex border border-[#F6F0E7]/20 focus-within:border-[#D6FF52]">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full bg-transparent px-4 py-3 text-sm text-[#F6F0E7] placeholder:text-[#95879A] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex shrink-0 items-center gap-2 bg-[#D6FF52] px-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#211421] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {submitting ? 'Saving' : 'Join'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              {feedback && (
                <p
                  className={`mt-2 text-xs ${
                    feedback.type === 'success' ? 'text-[#D6FF52]' : 'text-[#FF9AA6]'
                  }`}
                >
                  {feedback.message}
                </p>
              )}
            </form>
          </div>

          {/* Navigation */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#95879A]">
                Explore
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link to="/" className="hover:text-[#D6FF52]">Home</Link></li>
                <li><Link to="/menu" className="hover:text-[#D6FF52]">Seasonal Menu</Link></li>
                <li><Link to="/about" className="hover:text-[#D6FF52]">Our Story</Link></li>
                <li><Link to="/experiences" className="hover:text-[#D6FF52]">Experiences</Link></li>
                <li><Link to="/feedback" className="hover:text-[#D6FF52]">Guest Reviews</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#95879A]">
                Reservations
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link to="/reserve" className="text-[#D6FF52] hover:underline">Book a Table</Link></li>
                <li><Link to="/track-reservation" className="hover:text-[#D6FF52]">Track Inquiry</Link></li>
                <li><Link to="/contact" className="hover:text-[#D6FF52]">Private Events</Link></li>
                <li><Link to="/admin/login" className="text-[#95879A] hover:text-[#F6F0E7]">Team Portal</Link></li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#95879A]">
                Dining Room
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#B8A3C9]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D6FF52]" />
                  <span>14 Lavelle Courtyard, Indiranagar, Bengaluru</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D6FF52]" />
                  <span>Tue–Sun · 5:30 PM – 11:00 PM<br />Closed Mondays</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#D6FF52]" />
                  <a href="tel:+918041287790" className="hover:text-[#F6F0E7]">+91 80 4128 7790</a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#D6FF52]" />
                  <a href="mailto:table@urbanspoon.studio" className="hover:text-[#F6F0E7]">table@urbanspoon.studio</a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom hairline bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#F6F0E7]/12 pt-7 text-xs text-[#95879A] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Urban Spoon Culinary Studio. Crafted with curiosity.</p>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#D6FF52]"
            >
              <Instagram className="h-3.5 w-3.5" />
              @urbanspoon.dining
            </a>
            <button
              type="button"
              onClick={() => setPolicyModal('privacy')}
              className="hover:text-[#F6F0E7]"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setPolicyModal('terms')}
              className="hover:text-[#F6F0E7]"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </div>

      {/* Policy Modal */}
      {policyModal && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#120A12]/80 p-5 backdrop-blur-sm"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="max-w-lg border border-[#F6F0E7]/20 bg-[#211421] p-7 text-[#F6F0E7]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#D6FF52]">
              Urban Spoon Policy
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold">
              {policyModal === 'privacy' ? 'Privacy Policy' : 'Reservation Terms'}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-[#B8A3C9]">
              {policyModal === 'privacy'
                ? 'We collect only the contact details and dietary preferences needed to confirm and personalize your table inquiry. Guest tracking requires both your unique Reference ID and a verified email or phone match. We never sell or share guest records.'
                : 'Table inquiries are reviewed by our host desk in the order received. Please submit modifications or cancellations at least 2 hours before service through the Inquiry Tracker so another guest may take the table.'}
            </p>
            <button
              type="button"
              onClick={() => setPolicyModal(null)}
              className="mt-6 border border-[#F6F0E7]/25 px-5 py-2 text-xs uppercase tracking-[0.18em] hover:border-[#D6FF52] hover:text-[#D6FF52]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
