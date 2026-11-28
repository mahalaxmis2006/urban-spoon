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
  Minus,
  Plus,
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

  const [guestInput, setGuestInput] = useState('2');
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

  const setGuests = (val) => {
    const clamped = Math.min(30, Math.max(1, Number(val) || 1));
    setGuestInput(String(clamped));
    updateField('guestCount', clamped);
  };

  const handleGuestTextChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    setGuestInput(raw);
    if (raw !== '') {
      const parsed = Math.min(30, Math.max(1, Number(raw)));
      updateField('guestCount', parsed);
    }
  };

  const handleGuestBlur = () => {
    if (!guestInput || Number(guestInput) < 1) {
      setGuests(1);
    } else {
      setGuests(Number(guestInput));
    }
  };

  const validateCurrentStep = () => {
    if (step === 1) {
      if (!form.reservationDate) return 'Please choose your dining date.';
      if (form.reservationDate < todayIso()) return 'Please select today or a future date.';
      if (!guestInput || form.guestCount < 1 || form.guestCount > 30) {
        return 'Party size must be between 1 and 30 guests.';
      }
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
    <div className="us-surface pt-28 pb-24">
      <div className="mx-auto max-w-5xl px-5 md:px-10">
        {/* Header */}
        <div className="us-border border-b pb-8">
          <p className="inline-block bg-[#211421] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
            Smart Table Inquiry
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-6xl">
            RESERVE YOUR EXPERIENCE
          </h1>
          <p className="us-text-muted mt-3 max-w-2xl text-sm sm:text-base">
            Submit your table request in six quick steps. Every inquiry immediately receives a unique Reference ID for live tracking and updates.
          </p>
        </div>

        {/* Step Progress Rail */}
        <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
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
                className={`border px-3.5 py-3 text-left transition-all ${
                  current
                    ? 'border-[#211421] bg-[#211421] text-[#F6F0E7] shadow-sm'
                    : done
                      ? 'border-[#211421]/30 bg-[#D6FF52]/40 text-[#211421]'
                      : 'us-card us-border opacity-60'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em]">
                  <span className={current ? 'text-[#D6FF52]' : ''}>0{s.num}</span>
                  {done && <Check className="h-3.5 w-3.5 text-[#211421]" />}
                </div>
                <p className="mt-1 truncate text-xs font-semibold">{s.label}</p>
              </button>
            );
          })}
        </div>

        {/* Form Container */}
        <div className="us-card us-border mt-8 border p-6 shadow-sm sm:p-10">
          {stepError && (
            <div className="mb-6 flex items-start gap-3 border border-[#B4233B] bg-[#B4233B]/10 px-4 py-3 text-sm text-[#B4233B]">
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
                <p className="us-text-muted mt-1 text-sm">
                  Select your dining date and enter or tap the number of guests (1–30).
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="res-date"
                    className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em]"
                  >
                    <Calendar className="h-4 w-4" />
                    Dining Date
                  </label>
                  <input
                    id="res-date"
                    type="date"
                    min={todayIso()}
                    value={form.reservationDate}
                    onChange={(e) => updateField('reservationDate', e.target.value)}
                    className="us-input mt-3 h-14 w-full border px-4 text-sm font-medium focus:border-[#211421] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-guests"
                    className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em]"
                  >
                    <Users className="h-4 w-4" />
                    Number of Guests
                  </label>

                  {/* Unified Stepper + Direct Number Entry */}
                  <div className="us-input us-border mt-3 flex h-14 items-center border">
                    <button
                      type="button"
                      onClick={() => setGuests(form.guestCount - 1)}
                      aria-label="Decrease guests"
                      className="flex h-full w-14 items-center justify-center border-r border-current/15 transition-colors hover:bg-[#D6FF52] hover:text-[#211421]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>

                    <div className="flex flex-1 items-center justify-center gap-2 px-3">
                      <input
                        id="res-guests"
                        type="text"
                        inputMode="numeric"
                        maxLength={2}
                        value={guestInput}
                        onChange={handleGuestTextChange}
                        onBlur={handleGuestBlur}
                        aria-label="Enter number of guests"
                        className="w-14 bg-transparent text-center font-display text-2xl font-bold focus:outline-none"
                      />
                      <span className="us-text-muted text-xs uppercase tracking-[0.16em]">
                        {form.guestCount === 1 ? 'Guest' : 'Guests'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setGuests(form.guestCount + 1)}
                      aria-label="Increase guests"
                      className="flex h-full w-14 items-center justify-center border-l border-current/15 transition-colors hover:bg-[#D6FF52] hover:text-[#211421]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Quick Party Presets */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="us-text-muted text-[11px] uppercase tracking-[0.14em]">
                      Quick select:
                    </span>
                    {[2, 4, 6, 8, 10].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setGuests(num)}
                        className={`px-3 py-1 text-xs font-semibold transition-colors ${
                          form.guestCount === num
                            ? 'bg-[#D6FF52] text-[#211421] ring-1 ring-[#211421]/30'
                            : 'us-muted-box border hover:border-[#211421]'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Smart date availability alert & suggestions */}
              {!checkingAvail && availability && availability.hasConflict && (
                <div className="us-muted-box border-l-4 border-[#211421] p-4 text-sm">
                  <p className="font-semibold">Schedule Note</p>
                  <p className="us-text-muted mt-1">{availability.reasons.join(' ')}</p>
                  {availability.suggestedDates?.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="us-text-muted text-xs uppercase tracking-[0.14em]">
                        Open nearby dates:
                      </span>
                      {availability.suggestedDates.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => updateField('reservationDate', d)}
                          className="bg-[#211421] px-2.5 py-1 text-xs font-semibold text-[#D6FF52]"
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
                <p className="us-text-muted mt-1 text-sm">
                  Showing dinner seatings for {form.guestCount}{' '}
                  {form.guestCount === 1 ? 'guest' : 'guests'} on {form.reservationDate}.
                </p>
              </div>

              {checkingAvail ? (
                <p className="us-text-muted text-sm">Checking dining room capacity...</p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {(availability?.slotBreakdown || []).map((slot) => {
                    const selected = form.preferredTime === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => updateField('preferredTime', slot.time)}
                        className={`flex flex-col items-start border p-4 text-left transition-all ${
                          selected
                            ? 'border-[#211421] bg-[#211421] text-[#D6FF52] shadow-sm'
                            : slot.available
                              ? 'us-input us-border hover:border-[#211421]'
                              : 'us-muted-box opacity-65'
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
                  <div className="us-muted-box border-l-4 border-[#211421] p-4 text-sm">
                    <p>
                      {form.preferredTime} is near capacity for {form.guestCount} guests. You can still submit your request for host review, or try a wide-open seating:
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {availability.suggestedTimes.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => updateField('preferredTime', t)}
                          className="bg-[#211421] px-3 py-1 text-xs font-semibold text-[#D6FF52]"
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
                <p className="us-text-muted mt-1 text-sm">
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
                    placeholder="e.g. Nadia Kulkarni"
                    className="us-input mt-2 w-full border px-4 py-3.5 text-sm focus:border-[#211421] focus:outline-none"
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
                    className="us-input mt-2 w-full border px-4 py-3.5 text-sm focus:border-[#211421] focus:outline-none"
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
                    className="us-input mt-2 w-full border px-4 py-3.5 text-sm focus:border-[#211421] focus:outline-none"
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
                <p className="us-text-muted mt-1 text-sm">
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
                      className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                        form.seatingPreference === opt
                          ? 'bg-[#211421] text-[#D6FF52]'
                          : 'us-input us-border border hover:border-[#211421]'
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
                    className="us-input mt-2 w-full border px-4 py-3.5 text-sm focus:border-[#211421] focus:outline-none"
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
                    className="us-input mt-2 w-full border px-4 py-3.5 text-sm focus:border-[#211421] focus:outline-none"
                  />
                </div>
              </div>

              {['Birthday', 'Anniversary', 'Celebration', 'Surprise'].includes(form.occasion) && (
                <div>
                  <label
                    htmlFor="celeb-notes"
                    className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Celebration Preferences (Optional)
                  </label>
                  <input
                    id="celeb-notes"
                    type="text"
                    value={form.celebrationDetails}
                    onChange={(e) => updateField('celebrationDetails', e.target.value)}
                    placeholder="e.g. Dessert candle note, champagne toast on arrival, surprise timing"
                    className="us-input mt-2 w-full border px-4 py-3.5 text-sm focus:border-[#211421] focus:outline-none"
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
                  className="us-input mt-2 w-full border px-4 py-3 text-sm focus:border-[#211421] focus:outline-none"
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
                <p className="us-text-muted mt-1 text-sm">
                  Confirm everything looks right before sending to our host desk.
                </p>
              </div>

              <div className="us-border grid grid-cols-1 gap-4 border-y py-6 sm:grid-cols-2">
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
                  <div key={label} className="us-muted-box flex items-start justify-between border p-4">
                    <div>
                      <p className="us-text-muted text-[10px] uppercase tracking-[0.18em]">{label}</p>
                      <p className="mt-1 font-display text-base font-medium">{val}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(jumpStep)}
                      className="text-[11px] font-bold uppercase tracking-[0.14em] underline"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>

              {(form.dietaryRequirements || form.specialRequests || form.celebrationDetails) && (
                <div className="us-muted-box space-y-2 border p-4 text-sm">
                  {form.dietaryRequirements && (
                    <p><strong>Dietary:</strong> {form.dietaryRequirements}</p>
                  )}
                  {form.celebrationDetails && (
                    <p><strong>Celebration:</strong> {form.celebrationDetails}</p>
                  )}
                  {form.specialRequests && (
                    <p><strong>Requests:</strong> {form.specialRequests}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 6: Final Submit Confirmation */}
          {step === 6 && (
            <div className="py-6 text-center">
              <p className="inline-block bg-[#211421] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
                Step 6 — Final Dispatch
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold uppercase">
                Ready to Send Your Request?
              </h2>
              <p className="us-text-muted mx-auto mt-3 max-w-md text-sm">
                We will generate your unique Reference ID immediately and hold your request in our host queue for {form.reservationDate} at {form.preferredTime}.
              </p>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="mt-8 inline-flex items-center gap-2.5 bg-[#D6FF52] px-9 py-4 text-xs font-bold uppercase tracking-[0.2em] text-[#211421] shadow-sm transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                {submitting ? 'Generating Reference ID...' : 'Submit Table Inquiry'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Footer Navigation Controls */}
          <div className="us-border mt-10 flex items-center justify-between border-t pt-6">
            {step > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="us-border inline-flex items-center gap-2 border px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] hover:border-[#211421]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <span className="us-text-muted text-xs font-medium">Step {step} of 6</span>
            )}

            {step < 6 && (
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex items-center gap-2 bg-[#D6FF52] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#211421] shadow-sm transition-transform hover:-translate-y-0.5"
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
