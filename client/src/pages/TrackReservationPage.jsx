import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  Download,
  Edit3,
  XCircle,
  Clock,
  History,
  ArrowRight,
} from 'lucide-react';
import { reservationApi, getApiErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { downloadConfirmationPdf } from './ReservationConfirmationPage';
import { useToast } from '../context/ToastContext';

const STATUS_MESSAGES = {
  'Pending Review':
    'Your request is currently being reviewed. We will update you as soon as a decision is made.',
  Confirmed:
    'Your table request has been confirmed. We look forward to welcoming you.',
  'Modification Requested':
    'Our team has suggested a change to your request. Please review the updated details.',
  Declined:
    'We are unable to accommodate the requested details. Please try another date or time.',
  Cancelled: 'This inquiry has been cancelled.',
  Completed: 'Thank you for dining with us. We hope your evening left a story.',
};

const SEATING_OPTIONS = ['Indoor', 'Outdoor', 'Window', 'Quiet area', 'No preference'];

export default function TrackReservationPage() {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [mode, setMode] = useState('single'); // 'single' | 'history'
  const [referenceId, setReferenceId] = useState(searchParams.get('ref') || '');
  const [verification, setVerification] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reservation, setReservation] = useState(null);

  // History mode
  const [historyVerification, setHistoryVerification] = useState('');
  const [historyList, setHistoryList] = useState(null);

  // Modification drawer
  const [showModify, setShowModify] = useState(false);
  const [modForm, setModForm] = useState({
    requestedDate: '',
    requestedTime: '',
    requestedGuestCount: 2,
    requestedSeatingPreference: 'No preference',
    requestedSpecialRequests: '',
    reason: '',
  });
  const [submittingAction, setSubmittingAction] = useState(false);

  // Cancellation drawer
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setShowModify(false);
    setShowCancel(false);
    try {
      const res = await reservationApi.track(referenceId.trim(), verification.trim());
      setReservation(res.reservation);
      setModForm({
        requestedDate: res.reservation.reservationDate,
        requestedTime: res.reservation.preferredTime,
        requestedGuestCount: res.reservation.guestCount,
        requestedSeatingPreference: res.reservation.seatingPreference,
        requestedSpecialRequests: res.reservation.specialRequests || '',
        reason: '',
      });
    } catch (err) {
      setReservation(null);
      setError(getApiErrorMessage(err, 'Could not verify your reservation inquiry.'));
    } finally {
      setLoading(false);
    }
  };

  const handleHistoryLookup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await reservationApi.history(historyVerification.trim());
      setHistoryList(res.reservations || []);
    } catch (err) {
      setHistoryList(null);
      setError(getApiErrorMessage(err, 'Could not retrieve reservation history.'));
    } finally {
      setLoading(false);
    }
  };

  const handleModifySubmit = async (e) => {
    e.preventDefault();
    setSubmittingAction(true);
    try {
      const res = await reservationApi.requestModification({
        referenceId: reservation.referenceId,
        verification: verification.trim(),
        ...modForm,
      });
      setReservation(res.reservation);
      setShowModify(false);
      showToast('Modification request submitted to our host desk.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to submit modification request.'), 'error');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    setSubmittingAction(true);
    try {
      const res = await reservationApi.requestCancellation({
        referenceId: reservation.referenceId,
        verification: verification.trim(),
        reason: cancelReason,
      });
      setReservation(res.reservation);
      setShowCancel(false);
      showToast('Your reservation inquiry has been cancelled.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to cancel reservation.'), 'error');
    } finally {
      setSubmittingAction(false);
    }
  };

  const timelineSteps = (() => {
    if (!reservation) return [];
    const status = reservation.status;
    return [
      { label: 'Inquiry Submitted', done: true },
      { label: 'Pending Review', done: true },
      {
        label:
          status === 'Declined'
            ? 'Declined'
            : status === 'Cancelled'
              ? 'Cancelled'
              : status === 'Modification Requested'
                ? 'Modification Requested'
                : 'Confirmed',
        done: ['Confirmed', 'Modification Requested', 'Declined', 'Cancelled', 'Completed'].includes(status),
        highlight: status === 'Confirmed' || status === 'Modification Requested',
      },
      {
        label: 'Dining Experience',
        done: status === 'Completed',
      },
    ];
  })();

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-5xl px-5 md:px-10">
        {/* Header */}
        <div className="border-b border-[#F6F0E7]/14 pb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
            Guest Verification Portal
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-6xl">
            TRACK YOUR INQUIRY
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#B8A3C9]">
            For your privacy, viewing or modifying a table inquiry requires both your Reference ID and the email address or phone number used at booking.
          </p>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => {
                setMode('single');
                setError('');
              }}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] ${
                mode === 'single'
                  ? 'bg-[#D6FF52] text-[#211421]'
                  : 'border border-[#F6F0E7]/20 text-[#F6F0E7]'
              }`}
            >
              Track by Reference ID
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('history');
                setError('');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] ${
                mode === 'history'
                  ? 'bg-[#D6FF52] text-[#211421]'
                  : 'border border-[#F6F0E7]/20 text-[#F6F0E7]'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              Past & Upcoming History
            </button>
          </div>
        </div>

        {/* Lookup Form */}
        {mode === 'single' ? (
          <form
            onSubmit={handleTrack}
            className="mt-8 grid grid-cols-1 gap-4 border border-[#F6F0E7]/16 bg-[#2A1A2B]/40 p-6 md:grid-cols-12"
          >
            <div className="md:col-span-5">
              <label htmlFor="track-ref" className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8A3C9]">
                Reference ID
              </label>
              <input
                id="track-ref"
                type="text"
                required
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value.toUpperCase())}
                placeholder="US-2026-A7K92X"
                className="mt-2 w-full border border-[#F6F0E7]/25 bg-[#211421] px-4 py-3 text-sm uppercase tracking-[0.08em] text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
              />
            </div>

            <div className="md:col-span-5">
              <label htmlFor="track-ver" className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8A3C9]">
                Email or Phone Number
              </label>
              <input
                id="track-ver"
                type="text"
                required
                value={verification}
                onChange={(e) => setVerification(e.target.value)}
                placeholder="nadia@sterlingstudio.co or phone"
                className="mt-2 w-full border border-[#F6F0E7]/25 bg-[#211421] px-4 py-3 text-sm text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
              />
            </div>

            <div className="flex items-end md:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="flex h-[46px] w-full items-center justify-center gap-2 bg-[#D6FF52] px-4 text-xs font-bold uppercase tracking-[0.16em] text-[#211421] disabled:opacity-60"
              >
                <Search className="h-4 w-4" />
                {loading ? 'Checking' : 'Verify'}
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handleHistoryLookup}
            className="mt-8 flex flex-col gap-4 border border-[#F6F0E7]/16 bg-[#2A1A2B]/40 p-6 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label htmlFor="history-ver" className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8A3C9]">
                Verified Email or Phone Number
              </label>
              <input
                id="history-ver"
                type="text"
                required
                value={historyVerification}
                onChange={(e) => setHistoryVerification(e.target.value)}
                placeholder="Enter email address or full phone number"
                className="mt-2 w-full border border-[#F6F0E7]/25 bg-[#211421] px-4 py-3 text-sm text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex h-[46px] items-center justify-center gap-2 bg-[#D6FF52] px-6 text-xs font-bold uppercase tracking-[0.16em] text-[#211421]"
            >
              {loading ? 'Loading' : 'View History'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {error && (
          <div className="mt-6 border border-[#FF7A8A] bg-[#2E131D]/70 px-5 py-4 text-sm text-[#FF9AA6]">
            {error}
          </div>
        )}

        {/* History Results */}
        {mode === 'history' && historyList && (
          <div className="mt-8 space-y-4">
            {historyList.length === 0 ? (
              <p className="border border-[#F6F0E7]/14 p-8 text-center text-sm text-[#95879A]">
                No inquiries matched that email or phone number.
              </p>
            ) : (
              historyList.map((item) => (
                <div
                  key={item.referenceId}
                  className="flex flex-col justify-between gap-4 border border-[#F6F0E7]/15 bg-[#2A1A2B]/40 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-display text-lg font-bold text-[#D6FF52]">
                        {item.referenceId}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="mt-1.5 text-sm text-[#F1EBDD]">
                      {item.reservationDate} at {item.preferredTime} · {item.guestCount} guests · {item.occasion}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('single');
                      setReferenceId(item.referenceId);
                      setVerification(historyVerification);
                      setReservation(item);
                    }}
                    className="border border-[#F6F0E7]/25 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] hover:border-[#D6FF52] hover:text-[#D6FF52]"
                  >
                    Open Details
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Single Reservation Status View */}
        {mode === 'single' && reservation && (
          <div className="mt-10 space-y-8">
            <div className="border border-[#F6F0E7]/18 bg-[#2A1A2B]/45 p-6 sm:p-9">
              <div className="flex flex-col justify-between gap-4 border-b border-[#F6F0E7]/14 pb-6 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#95879A]">
                    <ShieldCheck className="h-4 w-4 text-[#D6FF52]" />
                    Verified Inquiry
                  </div>
                  <h2 className="mt-1 font-display text-3xl font-bold text-[#D6FF52]">
                    {reservation.referenceId}
                  </h2>
                </div>
                <StatusBadge status={reservation.status} />
              </div>

              {/* Status Narrative */}
              <div className="mt-6 border-l-2 border-[#D6FF52] bg-[#211421] p-5">
                <p className="font-serif text-xl italic text-[#F1EBDD]">
                  {STATUS_MESSAGES[reservation.status] || 'Inquiry active.'}
                </p>
                {reservation.adminMessage && (
                  <p className="mt-3 text-sm text-[#B8A3C9]">
                    <strong className="text-[#F6F0E7]">Host Note:</strong> {reservation.adminMessage}
                  </p>
                )}
              </div>

              {/* Dynamic Visual Status Timeline */}
              <div className="mt-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#95879A]">
                  Status Timeline
                </p>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
                  {timelineSteps.map((step, i) => (
                    <div
                      key={step.label}
                      className={`border p-4 ${
                        step.done
                          ? 'border-[#D6FF52] bg-[#211421]'
                          : 'border-[#F6F0E7]/12 bg-[#180E18]/60 opacity-55'
                      }`}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D6FF52]">
                        0{i + 1}
                      </span>
                      <p className="mt-1 font-display text-sm font-semibold">{step.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Admin Suggested Alternatives */}
              {(reservation.suggestedAlternatives?.dates?.length > 0 ||
                reservation.suggestedAlternatives?.times?.length > 0) && (
                <div className="mt-6 border border-[#B8A3C9]/40 bg-[#211421] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B8A3C9]">
                    Suggested Alternatives From Our Host
                  </p>
                  {reservation.suggestedAlternatives.note && (
                    <p className="mt-1 text-sm text-[#F1EBDD]">{reservation.suggestedAlternatives.note}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {reservation.suggestedAlternatives.dates?.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setShowModify(true);
                          setModForm((f) => ({ ...f, requestedDate: d }));
                        }}
                        className="border border-[#D6FF52]/50 px-3 py-1 text-xs text-[#D6FF52]"
                      >
                        Request {d}
                      </button>
                    ))}
                    {reservation.suggestedAlternatives.times?.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          setShowModify(true);
                          setModForm((f) => ({ ...f, requestedTime: t }));
                        }}
                        className="border border-[#D6FF52]/50 px-3 py-1 text-xs text-[#D6FF52]"
                      >
                        Request {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Masked Details Grid */}
              <div className="mt-8 grid grid-cols-2 gap-5 border-t border-[#F6F0E7]/14 pt-6 sm:grid-cols-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#95879A]">Guest</p>
                  <p className="mt-1 text-sm font-medium">{reservation.customerName}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#95879A]">Masked Contact</p>
                  <p className="mt-1 text-xs text-[#B8A3C9]">
                    {reservation.maskedEmail}
                    <br />
                    {reservation.maskedPhone}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#95879A]">Date & Time</p>
                  <p className="mt-1 text-sm font-medium">
                    {reservation.reservationDate} · {reservation.preferredTime}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#95879A]">Party & Seating</p>
                  <p className="mt-1 text-sm font-medium">
                    {reservation.guestCount} guests · {reservation.seatingPreference}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#95879A]">Inquiry Submitted</p>
                  <p className="mt-1 text-xs text-[#B8A3C9]">
                    {new Date(reservation.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#95879A]">Last Updated</p>
                  <p className="mt-1 text-xs text-[#B8A3C9]">
                    {new Date(reservation.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Modification Requests History */}
              {reservation.modificationRequests?.length > 0 && (
                <div className="mt-6 border-t border-[#F6F0E7]/14 pt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#95879A]">
                    Requested Changes Log
                  </p>
                  <div className="mt-3 space-y-2">
                    {reservation.modificationRequests.map((m) => (
                      <div key={m._id} className="flex flex-wrap items-center justify-between gap-2 bg-[#211421] p-3 text-xs">
                        <span>
                          Requested: {m.requestedDate} at {m.requestedTime} ({m.requestedGuestCount} guests, {m.requestedSeatingPreference})
                        </span>
                        <span className="font-semibold uppercase tracking-[0.14em] text-[#D6FF52]">
                          {m.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Customer Action Buttons */}
              <div className="mt-8 flex flex-wrap gap-3 border-t border-[#F6F0E7]/14 pt-6">
                <button
                  type="button"
                  onClick={() => downloadConfirmationPdf(reservation)}
                  className="inline-flex items-center gap-2 border border-[#F6F0E7]/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] hover:border-[#D6FF52]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Confirmation PDF
                </button>

                {!['Cancelled', 'Declined', 'Completed'].includes(reservation.status) && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setShowModify((p) => !p);
                        setShowCancel(false);
                      }}
                      className="inline-flex items-center gap-2 bg-[#B8A3C9] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#211421]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Request Modification
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowCancel((p) => !p);
                        setShowModify(false);
                      }}
                      className="inline-flex items-center gap-2 border border-[#FF7A8A]/60 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FF9AA6]"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel Inquiry
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Modification Request Form */}
            {showModify && (
              <form
                onSubmit={handleModifySubmit}
                className="space-y-5 border border-[#B8A3C9]/50 bg-[#211421] p-6"
              >
                <h3 className="font-display text-xl font-semibold">Request Reservation Change</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.16em] text-[#95879A]">New Date</label>
                    <input
                      type="date"
                      required
                      value={modForm.requestedDate}
                      onChange={(e) => setModForm((f) => ({ ...f, requestedDate: e.target.value }))}
                      className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.16em] text-[#95879A]">New Time</label>
                    <input
                      type="text"
                      required
                      value={modForm.requestedTime}
                      onChange={(e) => setModForm((f) => ({ ...f, requestedTime: e.target.value }))}
                      placeholder="19:30"
                      className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.16em] text-[#95879A]">Guest Count</label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      required
                      value={modForm.requestedGuestCount}
                      onChange={(e) =>
                        setModForm((f) => ({ ...f, requestedGuestCount: Number(e.target.value) || 2 }))
                      }
                      className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.16em] text-[#95879A]">Seating</label>
                    <select
                      value={modForm.requestedSeatingPreference}
                      onChange={(e) =>
                        setModForm((f) => ({ ...f, requestedSeatingPreference: e.target.value }))
                      }
                      className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5 text-sm"
                    >
                      {SEATING_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.16em] text-[#95879A]">
                    Updated Special Requests / Reason
                  </label>
                  <textarea
                    rows={2}
                    value={modForm.requestedSpecialRequests}
                    onChange={(e) =>
                      setModForm((f) => ({ ...f, requestedSpecialRequests: e.target.value }))
                    }
                    className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingAction}
                  className="bg-[#D6FF52] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#211421]"
                >
                  {submittingAction ? 'Sending...' : 'Send Modification Request'}
                </button>
              </form>
            )}

            {/* Cancellation Form */}
            {showCancel && (
              <form
                onSubmit={handleCancelSubmit}
                className="space-y-4 border border-[#FF7A8A]/60 bg-[#2E131D]/50 p-6"
              >
                <h3 className="font-display text-xl font-semibold text-[#FF9AA6]">
                  Confirm Inquiry Cancellation
                </h3>
                <p className="text-xs text-[#F1EBDD]/80">
                  Your record remains logged for reference, and our host desk will be notified immediately.
                </p>
                <input
                  type="text"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Optional reason for cancelling..."
                  className="w-full border border-[#F6F0E7]/20 bg-[#211421] px-4 py-3 text-sm"
                />
                <button
                  type="submit"
                  disabled={submittingAction}
                  className="bg-[#FF7A8A] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#211421]"
                >
                  {submittingAction ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </form>
            )}

            {/* Activity History */}
            {reservation.statusHistory?.length > 0 && (
              <div className="border border-[#F6F0E7]/12 bg-[#180E18] p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#95879A]">
                  <Clock className="h-3.5 w-3.5 text-[#D6FF52]" />
                  Activity History
                </div>
                <ul className="mt-4 space-y-3 text-xs">
                  {reservation.statusHistory.map((ev, i) => (
                    <li key={i} className="flex flex-wrap justify-between gap-2 border-b border-[#F6F0E7]/8 pb-2">
                      <span className="text-[#F1EBDD]">
                        <strong className="text-[#D6FF52]">{ev.status}</strong> — {ev.note}
                      </span>
                      <span className="text-[#95879A]">
                        {new Date(ev.timestamp).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="text-right">
              <Link to="/reserve" className="text-xs uppercase tracking-[0.18em] text-[#B8A3C9] hover:text-[#D6FF52]">
                Need another table? Submit a new inquiry →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
