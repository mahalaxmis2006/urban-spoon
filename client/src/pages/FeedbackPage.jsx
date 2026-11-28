import { useState } from 'react';
import { Star, CheckCircle2 } from 'lucide-react';
import { reviewApi, getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const CATEGORIES = ['Food', 'Service', 'Ambience', 'Overall Experience'];

export default function FeedbackPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    customerName: '',
    email: '',
    reservationReference: '',
    category: 'Overall Experience',
    message: '',
    ratingsBreakdown: {
      food: 5,
      service: 5,
      ambience: 5,
      overall: 5,
    },
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const setRatingKey = (key, val) => {
    setForm((prev) => ({
      ...prev,
      ratingsBreakdown: { ...prev.ratingsBreakdown, [key]: val },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await reviewApi.submit(form);
      setSubmitted(true);
      showToast(res.message, 'success');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Could not submit your feedback.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="us-surface pt-28 pb-24">
      <div className="mx-auto max-w-3xl px-5 md:px-10">
        <p className="inline-block bg-[#211421] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
          Guest Impressions
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-6xl">
          SHARE YOUR EVENING
        </h1>
        <p className="us-text-muted mt-3 text-sm">
          Notes go directly to our dining room leads. Approved stories are featured in our homepage guest journal.
        </p>

        {submitted ? (
          <div className="us-card us-border mt-10 border p-8 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#211421]" />
            <h2 className="mt-4 font-display text-2xl font-semibold">
              Thank You for Writing In
            </h2>
            <p className="us-text-muted mt-2 text-sm">
              Your note has been saved and queued for our host team to review.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setForm({
                  customerName: '',
                  email: '',
                  reservationReference: '',
                  category: 'Overall Experience',
                  message: '',
                  ratingsBreakdown: { food: 5, service: 5, ambience: 5, overall: 5 },
                });
              }}
              className="us-border mt-6 border px-5 py-2.5 text-xs uppercase tracking-[0.18em]"
            >
              Write Another Note
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="us-card us-border mt-10 space-y-6 border p-6 shadow-sm sm:p-9"
          >
            {error && (
              <div className="border border-[#B4233B] bg-[#B4233B]/10 px-4 py-3 text-sm text-[#B4233B]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="rev-name" className="block text-xs font-semibold uppercase tracking-[0.16em]">
                  Your Name
                </label>
                <input
                  id="rev-name"
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                  className="us-input mt-2 w-full border px-4 py-3 text-sm focus:border-[#211421] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="rev-email" className="block text-xs font-semibold uppercase tracking-[0.16em]">
                  Email Address
                </label>
                <input
                  id="rev-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="us-input mt-2 w-full border px-4 py-3 text-sm focus:border-[#211421] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="rev-ref" className="block text-xs font-semibold uppercase tracking-[0.16em]">
                  Reservation Reference ID (Optional)
                </label>
                <input
                  id="rev-ref"
                  type="text"
                  value={form.reservationReference}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, reservationReference: e.target.value.toUpperCase() }))
                  }
                  placeholder="US-2026-XXXXXX"
                  className="us-input mt-2 w-full border px-4 py-3 text-sm uppercase focus:border-[#211421] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="rev-cat" className="block text-xs font-semibold uppercase tracking-[0.16em]">
                  Highlight Category
                </label>
                <select
                  id="rev-cat"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="us-input mt-2 w-full border px-4 py-3 text-sm focus:border-[#211421] focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Category Star Ratings */}
            <div className="us-border grid grid-cols-1 gap-4 border-y py-5 sm:grid-cols-2">
              {[
                ['food', 'Food'],
                ['service', 'Service'],
                ['ambience', 'Ambience'],
                ['overall', 'Overall Experience'],
              ].map(([key, label]) => (
                <div key={key} className="us-muted-box flex items-center justify-between px-4 py-3">
                  <span className="text-xs font-medium uppercase tracking-[0.14em]">{label}</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${label} ${star} stars`}
                        onClick={() => setRatingKey(key, star)}
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= form.ratingsBreakdown[key]
                              ? 'fill-[#211421] text-[#211421]'
                              : 'text-[#95879A]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <label htmlFor="rev-msg" className="block text-xs font-semibold uppercase tracking-[0.16em]">
                Your Review
              </label>
              <textarea
                id="rev-msg"
                rows={4}
                required
                minLength={10}
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                placeholder="What stood out on the plate or around the table?"
                className="us-input mt-2 w-full border px-4 py-3 text-sm focus:border-[#211421] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-[#D6FF52] px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#211421] shadow-sm disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Guest Review'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
