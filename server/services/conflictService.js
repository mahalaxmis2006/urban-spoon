import Reservation from '../models/Reservation.js';
import RestaurantSettings from '../models/RestaurantSettings.js';

const ACTIVE_OCCUPANCY_STATUSES = ['Pending Review', 'Confirmed', 'Modification Requested'];

const formatDateString = (dateObj) => dateObj.toISOString().slice(0, 10);

export const checkAvailabilityAndConflicts = async ({
  date,
  time,
  guestCount,
  excludeReservationId = null,
}) => {
  const settings = await RestaurantSettings.getSettings();
  const guests = Number(guestCount) || 2;

  const isClosedDate =
    settings.closedDates.includes(date) ||
    settings.holidays.some((h) => h.date === date);

  const holidayEntry = settings.holidays.find((h) => h.date === date);

  const activeFilter = {
    reservationDate: date,
    status: { $in: ACTIVE_OCCUPANCY_STATUSES },
  };
  if (excludeReservationId) {
    activeFilter._id = { $ne: excludeReservationId };
  }

  const dayReservations = await Reservation.find(activeFilter).select('preferredTime guestCount status');

  const slotTotals = {};
  let totalDayGuests = 0;
  for (const r of dayReservations) {
    slotTotals[r.preferredTime] = (slotTotals[r.preferredTime] || 0) + r.guestCount;
    totalDayGuests += r.guestCount;
  }

  const currentSlotGuests = time ? slotTotals[time] || 0 : 0;
  const projectedSlotGuests = currentSlotGuests + guests;

  const slotValid = time ? settings.availableTimeSlots.includes(time) : true;
  const slotCapacityExceeded = projectedSlotGuests > settings.maxGuestsPerSlot;
  const dayCapacityExceeded = totalDayGuests + guests > settings.maxSeatingCapacity * 2;

  // Check booking cutoff for today
  let cutoffViolated = false;
  if (time && date === formatDateString(new Date())) {
    const [hh, mm] = time.split(':').map(Number);
    const target = new Date();
    target.setHours(hh, mm, 0, 0);
    const diffHours = (target.getTime() - Date.now()) / (1000 * 60 * 60);
    if (diffHours < settings.bookingCutoffHours) {
      cutoffViolated = true;
    }
  }

  // Suggest alternative times on the same date that can fit the party
  const suggestedTimes = settings.availableTimeSlots.filter((slot) => {
    if (slot === time) return false;
    const occupied = slotTotals[slot] || 0;
    return occupied + guests <= settings.maxGuestsPerSlot;
  });

  // Suggest next 4 open dates
  const suggestedDates = [];
  const baseDate = new Date(`${date}T12:00:00Z`);
  for (let offset = 1; offset <= 10 && suggestedDates.length < 4; offset += 1) {
    const candidate = new Date(baseDate);
    candidate.setUTCDate(candidate.getUTCDate() + offset);
    const candidateStr = formatDateString(candidate);
    const closed =
      settings.closedDates.includes(candidateStr) ||
      settings.holidays.some((h) => h.date === candidateStr);
    if (!closed) {
      suggestedDates.push(candidateStr);
    }
  }

  const hasConflict = isClosedDate || !slotValid || slotCapacityExceeded || dayCapacityExceeded || cutoffViolated;

  return {
    available: !hasConflict,
    hasConflict,
    reasons: [
      isClosedDate ? holidayEntry?.reason || 'Restaurant is closed on this date.' : null,
      !slotValid ? 'Selected time slot is outside dining service hours.' : null,
      slotCapacityExceeded
        ? `Requested slot already holds ${currentSlotGuests}/${settings.maxGuestsPerSlot} guests.`
        : null,
      dayCapacityExceeded ? 'Overall evening capacity is nearly full.' : null,
      cutoffViolated
        ? `Same-day bookings require at least ${settings.bookingCutoffHours}h advance notice.`
        : null,
    ].filter(Boolean),
    currentSlotGuests,
    maxGuestsPerSlot: settings.maxGuestsPerSlot,
    maxSeatingCapacity: settings.maxSeatingCapacity,
    slotBreakdown: settings.availableTimeSlots.map((slot) => ({
      time: slot,
      bookedGuests: slotTotals[slot] || 0,
      remainingGuests: Math.max(0, settings.maxGuestsPerSlot - (slotTotals[slot] || 0)),
      available: !isClosedDate && (slotTotals[slot] || 0) + guests <= settings.maxGuestsPerSlot,
    })),
    suggestedTimes: suggestedTimes.slice(0, 4),
    suggestedDates,
  };
};
