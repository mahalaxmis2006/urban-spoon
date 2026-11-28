import { useCallback, useEffect, useState } from 'react';
import { Star, Eye, EyeOff, Trash2 } from 'lucide-react';
import { adminApi, getApiErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PanelSkeleton } from '../../components/EditorialSkeleton';

export default function AdminReviewsPage() {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.reviews();
      setReviews(res.reviews || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to fetch reviews.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const toggleApprove = async (rev) => {
    try {
      const res = await adminApi.updateReviewApproval(rev._id, !rev.approved);
      setReviews((prev) => prev.map((r) => (r._id === rev._id ? res.review : r)));
      showToast(res.message, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update review.'), 'error');
    }
  };

  const handleDelete = async (rev) => {
    if (!window.confirm(`Delete review from ${rev.customerName}?`)) return;
    try {
      await adminApi.deleteReview(rev._id);
      setReviews((prev) => prev.filter((r) => r._id !== rev._id));
      showToast('Review deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete review.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6FF52]">
          Moderation
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold uppercase">Guest Reviews</h1>
        <p className="mt-1 text-xs text-[#95879A]">
          Only approved reviews appear in the public homepage carousel.
        </p>
      </div>

      {loading ? (
        <PanelSkeleton rows={4} />
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="flex flex-col justify-between gap-4 border border-[#F6F0E7]/14 bg-[#211421] p-5 sm:flex-row sm:items-start"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-display text-base font-semibold">{rev.customerName}</span>
                  <span className="text-xs text-[#95879A]">{rev.email}</span>
                  {rev.reservationReference && (
                    <span className="border border-[#F6F0E7]/15 px-2 py-0.5 text-[10px] text-[#D6FF52]">
                      {rev.reservationReference}
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
                      rev.approved
                        ? 'bg-[#D6FF52]/15 text-[#D6FF52]'
                        : 'bg-[#95879A]/20 text-[#95879A]'
                    }`}
                  >
                    {rev.approved ? 'Published' : 'Hidden / Pending'}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < rev.rating ? 'fill-[#D6FF52] text-[#D6FF52]' : 'text-[#95879A]'
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-xs text-[#B8A3C9]">{rev.category}</span>
                </div>

                <p className="max-w-2xl text-sm text-[#F1EBDD]">{rev.message}</p>
              </div>

              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => toggleApprove(rev)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${
                    rev.approved
                      ? 'border border-[#F6F0E7]/25 text-[#F1EBDD]'
                      : 'bg-[#D6FF52] text-[#211421]'
                  }`}
                >
                  {rev.approved ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {rev.approved ? 'Hide' : 'Approve'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(rev)}
                  aria-label="Delete review"
                  className="border border-[#FF7A8A]/40 p-2 text-[#FF9AA6] hover:border-[#FF7A8A]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
