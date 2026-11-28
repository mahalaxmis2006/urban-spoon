import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Users,
  Clock,
  Check,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { reservationApi, getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const SEATING_OPTIONS = ['Indoor', 'Outdoor', 'Window', 'Quiet area', 'No preference'];
const OCCASION_OPTIONS = [
  'Casual dining',
  'Birthday',
  'Anniversary',
  'Family gathering',
  'Business dinner',
  'Celebration',
  'Surprise',
  'Other',
];

const STEPS = [
  { num: 1, label: 'Date & Guests' },
  { num: 2, label: 'Preferred Time' },
  { num: 3, label: 'Guest Details' },
  { num: 4, label: 'Preferences' },
  { num: 5, label: 'Review' },
  { num: 6, label: 'Submit' },
];

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function ReservePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const initialOccasion = searchParams.get('occasion');
  const validInitialOccasion = OCCASION_OPTIONS.includes(initialOccasion)
    ? initialOccasion
    : 'Casual dining';

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    reservationDate: todayIso(),
    guestCount: 2,
    preferredTime: '',
    customerName: '',
    phone: '',
    email: '',
    seatingPreference: 'No preference',
    occasion: validInitialOccasion,
    celebrationDetails: '',
    dietaryRequirements: '',
    specialRequests: '',
  });

  const [availability, setAvailability] = useState(null);
  const [checkingAvail, setCheckingAvail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stepError, setStepError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchAvail = async () => {
      if (!form.reservationDate) return;
      setCheckingAvail(true);
      try {
        const res = await reservationApi.checkAvailability({
          date: form.reservationDate,
          guests: form.guestCount,
          time: form.preferredTime || undefined,
        });
        if (!active) return;
        setAvailability(res);
      } catch {
        if (active) setAvailability(null);
      } finally {
        if (active) setCheckingAvail(false);
      }
    };
    fetchAvail();
    return () => {
      active = false;
    };
  }, [form.reservationDate, form.guestCount, form.preferredTime]);

  const updateField = (field, value) => {
    setStepError('');
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validateCurrentStep = () => {
    if (step === 1) {
      if (!form.reservationDate) return 'Please choose your dining date.';
      if (form.reservationDate < todayIso()) return 'Please select today or a future date.';
      if (form.guestCount < 1 || form.guestCount > 30) return 'Party size must be between 1 and 30 guests.';
      if (availability?.reasons?.some((r) => r.toLowerCase().includes('closed'))) {
        return availability.reasons[0];
      }
    }
    if (step === 2) {
      if (!form.preferredTime) return 'Please select a preferred dining time.';
    }
    if (step === 3) {
      if (!form.customerName.trim() || form.customerName.trim().length < 2) {
        return 'Please enter your full name.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        return 'Please enter a valid email address.';
      }
      if (form.phone.replace(/\D/g, '').length < 7) {
        return 'Please enter a valid contact phone number.';
      }
    }
    return '';
  };

  const nextStep = () => {
    const err = validateCurrentStep();
    if (err) {
      setStepError(err);
      return;
    }
    setStep((s) => Math.min(6, s + 1));
  };

  const prevStep = () => {
    setStepError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setStepError('');
    try {
      const res = await reservationApi.create(form);
      sessionStorage.setItem('us_last_reservation', JSON.stringify(res.reservation));
      showToast(`Inquiry submitted · Ref ${res.reservation.referenceId}`, 'success');
      navigate('/reservation-confirmation', {
        state: {
          reservation: res.reservation,
          availabilityNote: res.availabilityNote,
        },
      });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Could not submit reservation inquiry.');
      setStepError(msg);
      showToast(msg, 'error');
      setStep(5);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-5xl px-5 md:px-10">
        {/* Header */}
        <div className="border-b border-[#F6F0E7]/14 pb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
            Smart Table Inquiry
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-6xl">
            RESERVE YOUR EXPERIENCE
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#B8A3C9]">
            Submit your table request in six quick steps. Every inquiry immediately receives a unique Reference ID for live tracking and updates.
          </p>
        </div>

        {/* Step Progress Rail */}
        <div className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {STEPS.map((s) => {
            const done = step > s.num;
            const current = step === s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => {
                  if (s.num < step) setStep(s.num);
                }}
                disabled={s.num > step}
                className={`border px-3 py-3 text-left transition-colors ${
                  current
                    ? 'border-[#D6FF52] bg-[#D6FF52]/10 text-[#F6F0E7]'
                    : done
                      ? 'border-[#F6F0E7]/30 bg-[#2A1A2B]/60 text-[#D6FF52]'
                      : 'border-[#F6F0E7]/10 text-[#95879A] opacity-70'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em]">
                  <span>0{s.num}</span>
                  {done && <Check className="h-3 w-3 text-[#D6FF52]" />}
                </div>
                <p className="mt-1 truncate text-xs font-medium">{s.label}</p>
              </button>
            );
          })}
        </div>

        {/* Form Container */}
        <div className="mt-8 border border-[#F6F0E7]/16 bg-[#2A1A2B]/40 p-6 sm:p-10">
          {stepError && (
            <div className="mb-6 flex items-start gap-3 border border-[#FF7A8A] bg-[#2E131D]/80 px-4 py-3 text-sm text-[#FF9AA6]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{stepError}</span>
            </div>
          )}

          {/* STEP 1: Date & Guests */}
          {step === 1 && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  Step 1 — Choose Date & Party Size
                </h2>
                <p className="mt-1 text-sm text-[#B8A3C9]">
                  Select when you would like to dine and how many seats we should prepare.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label htmlFor="res-date" className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F1EBDD]">
                    <Calendar className="h-4 w-4 text-[#D6FF52]" />
                    Dining Date
                  </label>
                  <input
                    id="res-date"
                    type="date"
                    min={todayIso()}
                    value={form.reservationDate}
                    onChange={(e) => updateField('reservationDate', e.target.value)}
                    className="mt-3 w-full border border-[#F6F0E7]/25 bg-[#211421] px-4 py-3.5 text-sm text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="res-guests" className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F1EBDD]">
                    <Users className="h-4 w-4 text-[#D6FF52]" />
                    Number of Guests
                  </label>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => updateField('guestCount', num)}
                        className={`h-11 min-w-[48px] px-3 text-sm font-semibold transition-colors ${
                          form.guestCount === num
                            ? 'bg-[#D6FF52] text-[#211421]'
                            : 'border border-[#F6F0E7]/20 bg-[#211421] text-[#F6F0E7] hover:border-[#D6FF52]'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                    <input
                      id="res-guests"
                      type="number"
                      min={1}
                      max={30}
                      value={form.guestCount}
                      onChange={(e) => updateField('guestCount', Number(e.target.value) || 1)}
                      aria-label="Custom guest count"
                      className="h-11 w-20 border border-[#F6F0E7]/20 bg-[#211421] px-3 text-center text-sm text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Smart date availability alert & suggestions */}
              {!checkingAvail && availability && availability.hasConflict && (
                <div className="border-l-2 border-[#D6FF52] bg-[#211421] p-4 text-sm">
                  <p className="font-semibold text-[#D6FF52]">Schedule Note</p>
                  <p className="mt-1 text-[#B8A3C9]">
                    {availability.reasons.join(' ')}
                  </p>
                  {availability.suggestedDates?.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-xs uppercase tracking-[0.14em] text-[#95879A]">
                        Open nearby dates:
                      </span>
                      {availability.suggestedDates.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => updateField('reservationDate', d)}
                          className="border border-[#D6FF52]/50 px-2.5 py-1 text-xs text-[#D6FF52] hover:bg-[#D6FF52] hover:text-[#211421]"
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Preferred Time */}
          {step === 2 && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  Step 2 — Choose Preferred Time
                </h2>
                <p className="mt-1 text-sm text-[#B8A3C9]">
                  Showing dinner seatings for {form.guestCount} {form.guestCount === 1 ? 'guest' : 'guests'} on {form.reservationDate}.
                </p>
              </div>

              {checkingAvail ? (
                <p className="text-sm text-[#B8A3C9]">Checking dining room capacity...</p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {(availability?.slotBreakdown || []).map((slot) => {
                    const selected = form.preferredTime === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => updateField('preferredTime', slot.time)}
                        className={`flex flex-col items-start border p-4 text-left transition-colors ${
                          selected
                            ? 'border-[#D6FF52] bg-[#D6FF52] text-[#211421]'
                            : slot.available
                              ? 'border-[#F6F0E7]/20 bg-[#211421] text-[#F6F0E7] hover:border-[#D6FF52]'
                              : 'border-[#F6F0E7]/10 bg-[#180E18] text-[#95879A]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="font-display text-lg font-bold">{slot.time}</span>
                          <Clock className="h-3.5 w-3.5 opacity-60" />
                        </div>
                        <span className="mt-1.5 text-[10px] uppercase tracking-[0.14em]">
                          {slot.available
                            ? `${slot.remainingGuests} seats open`
                            : 'Waitlist / Tight'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {form.preferredTime &&
                availability?.suggestedTimes?.length > 0 &&
                !availability?.slotBreakdown?.find((s) => s.time === form.preferredTime)?.available && (
                  <div className="border-l-2 border-[#B8A3C9] bg-[#211421] p-4 text-sm">
                    <p className="text-[#F1EBDD]">
                      {form.preferredTime} is near capacity for {form.guestCount} guests. You can still submit your request for host review, or try a wide-open seating:
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {availability.suggestedTimes.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => updateField('preferredTime', t)}
                          className="border border-[#D6FF52] px-3 py-1 text-xs font-semibold text-[#D6FF52]"
                        >
                          Switch to {t}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}

          {/* STEP 3: Customer Info */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  Step 3 — Your Contact Information
                </h2>
                <p className="mt-1 text-sm text-[#B8A3C9]">
                  Used to send your Reference ID and verify your identity on the Inquiry Tracker.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label htmlFor="cust-name" className="block text-xs font-semibold uppercase tracking-[0.18em]">
                    Full Name
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    required
                    value={form.customerName}
                    onChange={(e) => updateField('customerName', e.target.value)}
                    placeholder="e.g. Nadia Sterling"
                    className="mt-2 w-full border border-[#F6F0E7]/25 bg-[#211421] px-4 py-3.5 text-sm text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cust-email" className="block text-xs font-semibold uppercase tracking-[0.18em]">
                    Email Address
                  </label>
                  <input
                    id="cust-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@domain.com"
                    className="mt-2 w-full border border-[#F6F0E7]/25 bg-[#211421] px-4 py-3.5 text-sm text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cust-phone" className="block text-xs font-semibold uppercase tracking-[0.18em]">
                    Phone Number
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+91 98450 12345"
                    className="mt-2 w-full border border-[#F6F0E7]/25 bg-[#211421] px-4 py-3.5 text-sm text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Preferences & Special Requests */}
          {step === 4 && (
            <div className="space-y-7">
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  Step 4 — Seating, Occasion & Dietary Notes
                </h2>
                <p className="mt-1 text-sm text-[#B8A3C9]">
                  Help our kitchen and dining room set the tone for your table.
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em]">
                  Seating Preference
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {SEATING_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => updateField('seatingPreference', opt)}
                      className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] ${
                        form.seatingPreference === opt
                          ? 'bg-[#D6FF52] text-[#211421]'
                          : 'border border-[#F6F0E7]/20 bg-[#211421] text-[#F6F0E7]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="occ-select" className="block text-xs font-semibold uppercase tracking-[0.18em]">
                    Occasion
                  </label>
                  <select
                    id="occ-select"
                    value={form.occasion}
                    onChange={(e) => updateField('occasion', e.target.value)}
                    className="mt-2 w-full border border-[#F6F0E7]/25 bg-[#211421] px-4 py-3.5 text-sm text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
                  >
                    {OCCASION_OPTIONS.map((occ) => (
                      <option key={occ} value={occ}>
                        {occ}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="diet-req" className="block text-xs font-semibold uppercase tracking-[0.18em]">
                    Dietary Requirements / Allergies
                  </label>
                  <input
                    id="diet-req"
                    type="text"
                    value={form.dietaryRequirements}
                    onChange={(e) => updateField('dietaryRequirements', e.target.value)}
                    placeholder="e.g. 1 Vegan, severe nut allergy"
                    className="mt-2 w-full border border-[#F6F0E7]/25 bg-[#211421] px-4 py-3.5 text-sm text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
                  />
                </div>
              </div>

              {['Birthday', 'Anniversary', 'Celebration', 'Surprise'].includes(form.occasion) && (
                <div>
                  <label htmlFor="celeb-notes" className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#D6FF52]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Celebration Preferences (Optional)
                  </label>
                  <input
                    id="celeb-notes"
                    type="text"
                    value={form.celebrationDetails}
                    onChange={(e) => updateField('celebrationDetails', e.target.value)}
                    placeholder="e.g. Dessert candle note, champagne toast on arrival, surprise timing"
                    className="mt-2 w-full border border-[#D6FF52]/40 bg-[#211421] px-4 py-3.5 text-sm text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="spec-req" className="block text-xs font-semibold uppercase tracking-[0.18em]">
                  Special Requests
                </label>
                <textarea
                  id="spec-req"
                  rows={3}
                  value={form.specialRequests}
                  onChange={(e) => updateField('specialRequests', e.target.value)}
                  placeholder="Stroller access, quiet corner, wine pairing interest..."
                  className="mt-2 w-full border border-[#F6F0E7]/25 bg-[#211421] px-4 py-3 text-sm text-[#F6F0E7] focus:border-[#D6FF52] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP 5: Review Details */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  Step 5 — Review Your Inquiry
                </h2>
                <p className="mt-1 text-sm text-[#B8A3C9]">
                  Confirm everything looks right before sending to our host desk.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 border-y border-[#F6F0E7]/15 py-6 sm:grid-cols-2">
                {[
                  ['Date', form.reservationDate, 1],
                  ['Preferred Time', form.preferredTime, 2],
                  ['Guest Count', `${form.guestCount} guests`, 1],
                  ['Guest Name', form.customerName, 3],
                  ['Email', form.email, 3],
                  ['Phone', form.phone, 3],
                  ['Seating', form.seatingPreference, 4],
                  ['Occasion', form.occasion, 4],
                ].map(([label, val, jumpStep]) => (
                  <div key={label} className="flex items-start justify-between border border-[#F6F0E7]/10 bg-[#211421] p-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#95879A]">{label}</p>
                      <p className="mt-1 font-display text-base font-medium text-[#F6F0E7]">{val}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(jumpStep)}
                      className="text-[11px] uppercase tracking-[0.14em] text-[#D6FF52] hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>

              {(form.dietaryRequirements || form.specialRequests || form.celebrationDetails) && (
                <div className="space-y-2 bg-[#211421] p-4 text-sm text-[#B8A3C9]">
                  {form.dietaryRequirements && (
                    <p><strong className="text-[#F6F0E7]">Dietary:</strong> {form.dietaryRequirements}</p>
                  )}
                  {form.celebrationDetails && (
                    <p><strong className="text-[#F6F0E7]">Celebration:</strong> {form.celebrationDetails}</p>
                  )}
                  {form.specialRequests && (
                    <p><strong className="text-[#F6F0E7]">Requests:</strong> {form.specialRequests}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 6: Final Submit Confirmation */}
          {step === 6 && (
            <div className="py-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
                Step 6 — Final Dispatch
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold uppercase">
                Ready to Send Your Request?
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-[#B8A3C9]">
                We will generate your unique Reference ID immediately and hold your request in our host queue for {form.reservationDate} at {form.preferredTime}.
              </p>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="mt-8 inline-flex items-center gap-2.5 bg-[#D6FF52] px-9 py-4 text-xs font-bold uppercase tracking-[0.2em] text-[#211421] disabled:opacity-60"
              >
                {submitting ? 'Generating Reference ID...' : 'Submit Table Inquiry'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Footer Navigation Controls */}
          <div className="mt-10 flex items-center justify-between border-t border-[#F6F0E7]/12 pt-6">
            {step > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="inline-flex items-center gap-2 border border-[#F6F0E7]/25 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] hover:border-[#D6FF52]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <span className="text-xs text-[#95879A]">Step {step} of 6</span>
            )}

            {step < 6 && (
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex items-center gap-2 bg-[#D6FF52] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#211421]"
              >
                {step === 5 ? 'Proceed to Submit' : 'Continue'}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
