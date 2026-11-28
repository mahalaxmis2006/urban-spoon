import Reservation from '../models/Reservation.js';
import ActivityLog from '../models/ActivityLog.js';
import { generateUniqueReferenceId } from '../services/referenceIdService.js';
import { checkAvailabilityAndConflicts } from '../services/conflictService.js';
import { sendReservationEmail } from '../services/emailService.js';
import {
  sanitizeText,
  normalizeEmail,
  normalizePhone,
  phoneDigits,
  maskEmail,
  maskPhone,
  isValidDateString,
} from '../utils/sanitize.js';

const verifyCustomerFactor = (reservation, verificationInput) => {
  if (!verificationInput || typeof verificationInput !== 'string') return false;
  const trimmed = verificationInput.trim().toLowerCase();

  // Check email exact match
  if (trimmed.includes('@')) {
    return trimmed === reservation.email.toLowerCase();
  }

  // Check phone digits match (exact or last 7+ digits)
  const inputDigits = phoneDigits(trimmed);
  const storedDigits = phoneDigits(reservation.phone);
  if (inputDigits.length < 6 || storedDigits.length < 6) return false;
  return (
    inputDigits === storedDigits ||
    storedDigits.endsWith(inputDigits) ||
    inputDigits.endsWith(storedDigits)
  );
};

const toPublicTrackingView = (reservation) => ({
  referenceId: reservation.referenceId,
  customerName: reservation.customerName,
  maskedEmail: maskEmail(reservation.email),
  maskedPhone: maskPhone(reservation.phone),
  reservationDate: reservation.reservationDate,
  preferredTime: reservation.preferredTime,
  guestCount: reservation.guestCount,
  occasion: reservation.occasion,
  celebrationDetails: reservation.celebrationDetails,
  seatingPreference: reservation.seatingPreference,
  dietaryRequirements: reservation.dietaryRequirements,
  specialRequests: reservation.specialRequests,
  status: reservation.status,
  adminMessage: reservation.adminMessage,
  suggestedAlternatives: reservation.suggestedAlternatives,
  statusHistory: reservation.statusHistory,
  modificationRequests: reservation.modificationRequests,
  cancellationRequest: reservation.cancellationRequest,
  createdAt: reservation.createdAt,
  updatedAt: reservation.updatedAt,
});

export const checkAvailability = async (req, res, next) => {
  try {
    const { date, time, guests } = req.query;
    if (!date || !isValidDateString(date)) {
      return res.status(400).json({ message: 'Please provide a valid date in YYYY-MM-DD format.' });
    }

    const report = await checkAvailabilityAndConflicts({
      date,
      time: time || null,
      guestCount: Number(guests) || 2,
    });

    return res.json(report);
  } catch (err) {
    next(err);
  }
};

export const createReservation = async (req, res, next) => {
  try {
    const customerName = sanitizeText(req.body.customerName, 100);
    const email = normalizeEmail(req.body.email);
    const phone = normalizePhone(req.body.phone);
    const reservationDate = sanitizeText(req.body.reservationDate, 12);
    const preferredTime = sanitizeText(req.body.preferredTime, 12);
    const guestCount = Number(req.body.guestCount);
    const occasion = sanitizeText(req.body.occasion || 'Casual dining', 40);
    const celebrationDetails = sanitizeText(req.body.celebrationDetails || '', 400);
    const seatingPreference = sanitizeText(req.body.seatingPreference || 'No preference', 30);
    const dietaryRequirements = sanitizeText(req.body.dietaryRequirements || '', 400);
    const specialRequests = sanitizeText(req.body.specialRequests || '', 600);

    if (!customerName || customerName.length < 2) {
      return res.status(400).json({ message: 'Please enter your full name.' });
    }
    if (!email) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!phone || phoneDigits(phone).length < 7) {
      return res.status(400).json({ message: 'Please enter a valid phone number.' });
    }
    if (!isValidDateString(reservationDate)) {
      return res.status(400).json({ message: 'Please choose a valid reservation date.' });
    }
    const todayStr = new Date().toISOString().slice(0, 10);
    if (reservationDate < todayStr) {
      return res.status(400).json({ message: 'Reservation date cannot be in the past.' });
    }
    if (!preferredTime) {
      return res.status(400).json({ message: 'Please select a preferred dining time.' });
    }
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 30) {
      return res.status(400).json({ message: 'Guest count must be between 1 and 30.' });
    }

    const availability = await checkAvailabilityAndConflicts({
      date: reservationDate,
      time: preferredTime,
      guestCount,
    });

    const closedReason = availability.reasons.find(
      (r) => r.includes('closed') || r.includes('advance notice') || r.includes('service hours')
    );
    if (closedReason) {
      return res.status(400).json({
        message: closedReason,
        suggestedDates: availability.suggestedDates,
        suggestedTimes: availability.suggestedTimes,
      });
    }

    const referenceId = await generateUniqueReferenceId();

    const reservation = await Reservation.create({
      referenceId,
      customerName,
      phone,
      email,
      reservationDate,
      preferredTime,
      guestCount,
      occasion,
      celebrationDetails,
      seatingPreference,
      dietaryRequirements,
      specialRequests,
      status: 'Pending Review',
      statusHistory: [
        {
          status: 'Pending Review',
          note: 'Inquiry submitted by guest.',
          updatedBy: 'Guest',
        },
      ],
    });

    await ActivityLog.create({
      adminName: 'Guest Portal',
      action: 'INQUIRY_SUBMITTED',
      reservationId: reservation._id,
      referenceId: reservation.referenceId,
      details: `New inquiry ${reservation.referenceId} from ${reservation.customerName} for ${reservation.guestCount} guests on ${reservation.reservationDate} at ${reservation.preferredTime}.`,
    });

    const emailStatus = await sendReservationEmail('inquiry_submitted', reservation);

    return res.status(201).json({
      message: 'Your table inquiry has been received.',
      reservation: toPublicTrackingView(reservation),
      availabilityNote: availability.hasConflict
        ? 'Your selected slot is currently high-demand; our team will confirm availability shortly.'
        : null,
      emailDispatched: Boolean(emailStatus.sent),
    });
  } catch (err) {
    next(err);
  }
};

export const trackReservation = async (req, res, next) => {
  try {
    const referenceId = sanitizeText(req.query.referenceId, 30).toUpperCase();
    const verification = sanitizeText(req.query.verification, 120);

    if (!referenceId || !verification) {
      return res.status(400).json({
        message: 'Both Reference ID and your email address or phone number are required.',
      });
    }

    const reservation = await Reservation.findOne({ referenceId });
    if (!reservation || !verifyCustomerFactor(reservation, verification)) {
      return res.status(404).json({
        message: 'No matching reservation found for that Reference ID and verification detail.',
      });
    }

    return res.json({ reservation: toPublicTrackingView(reservation) });
  } catch (err) {
    next(err);
  }
};

export const requestModification = async (req, res, next) => {
  try {
    const referenceId = sanitizeText(req.body.referenceId, 30).toUpperCase();
    const verification = sanitizeText(req.body.verification, 120);

    if (!referenceId || !verification) {
      return res.status(400).json({
        message: 'Reference ID and email or phone verification are required.',
      });
    }

    const reservation = await Reservation.findOne({ referenceId });
    if (!reservation || !verifyCustomerFactor(reservation, verification)) {
      return res.status(404).json({ message: 'Unable to verify reservation details.' });
    }

    if (['Cancelled', 'Declined', 'Completed'].includes(reservation.status)) {
      return res.status(400).json({
        message: `Reservations marked as ${reservation.status} cannot be modified.`,
      });
    }

    const requestedDate = req.body.requestedDate
      ? sanitizeText(req.body.requestedDate, 12)
      : reservation.reservationDate;
    const requestedTime = req.body.requestedTime
      ? sanitizeText(req.body.requestedTime, 12)
      : reservation.preferredTime;
    const requestedGuestCount = req.body.requestedGuestCount
      ? Number(req.body.requestedGuestCount)
      : reservation.guestCount;
    const requestedSeatingPreference = req.body.requestedSeatingPreference
      ? sanitizeText(req.body.requestedSeatingPreference, 30)
      : reservation.seatingPreference;
    const requestedSpecialRequests =
      req.body.requestedSpecialRequests !== undefined
        ? sanitizeText(req.body.requestedSpecialRequests, 600)
        : reservation.specialRequests;
    const reason = sanitizeText(req.body.reason || 'Guest requested schedule/seating update', 400);

    if (!isValidDateString(requestedDate)) {
      return res.status(400).json({ message: 'Requested date is invalid.' });
    }

    reservation.modificationRequests.push({
      requestedDate,
      requestedTime,
      requestedGuestCount,
      requestedSeatingPreference,
      requestedSpecialRequests,
      reason,
      status: 'Pending',
    });

    reservation.status = 'Modification Requested';
    reservation.statusHistory.push({
      status: 'Modification Requested',
      note: `Guest requested update: ${requestedDate} at ${requestedTime} for ${requestedGuestCount} guests.`,
      updatedBy: 'Guest',
    });

    await reservation.save();

    await ActivityLog.create({
      adminName: 'Guest Portal',
      action: 'MODIFICATION_REQUESTED',
      reservationId: reservation._id,
      referenceId: reservation.referenceId,
      details: `Guest requested modification for ${reservation.referenceId}: ${requestedDate} ${requestedTime}, ${requestedGuestCount} guests.`,
    });

    await sendReservationEmail('modification_requested', reservation);

    return res.json({
      message: 'Modification request sent to our hospitality team.',
      reservation: toPublicTrackingView(reservation),
    });
  } catch (err) {
    next(err);
  }
};

export const requestCancellation = async (req, res, next) => {
  try {
    const referenceId = sanitizeText(req.body.referenceId, 30).toUpperCase();
    const verification = sanitizeText(req.body.verification, 120);
    const reason = sanitizeText(req.body.reason || 'Cancelled by guest', 500);

    if (!referenceId || !verification) {
      return res.status(400).json({
        message: 'Reference ID and email or phone verification are required.',
      });
    }

    const reservation = await Reservation.findOne({ referenceId });
    if (!reservation || !verifyCustomerFactor(reservation, verification)) {
      return res.status(404).json({ message: 'Unable to verify reservation details.' });
    }

    if (reservation.status === 'Cancelled') {
      return res.status(400).json({ message: 'This inquiry is already cancelled.' });
    }
    if (reservation.status === 'Completed') {
      return res.status(400).json({ message: 'Completed visits cannot be cancelled.' });
    }

    reservation.cancellationRequest = {
      requested: true,
      reason,
      requestedAt: new Date(),
    };
    reservation.status = 'Cancelled';
    reservation.statusHistory.push({
      status: 'Cancelled',
      note: reason ? `Cancelled by guest: ${reason}` : 'Cancelled by guest.',
      updatedBy: 'Guest',
    });

    await reservation.save();

    await ActivityLog.create({
      adminName: 'Guest Portal',
      action: 'RESERVATION_CANCELLED_BY_GUEST',
      reservationId: reservation._id,
      referenceId: reservation.referenceId,
      details: `Reservation ${reservation.referenceId} cancelled by guest. Reason: ${reason || 'None provided'}.`,
    });

    await sendReservationEmail('reservation_cancelled', reservation);

    return res.json({
      message: 'Your inquiry has been cancelled.',
      reservation: toPublicTrackingView(reservation),
    });
  } catch (err) {
    next(err);
  }
};

export const getReservationHistory = async (req, res, next) => {
  try {
    const verification = sanitizeText(req.query.verification, 120);
    if (!verification) {
      return res.status(400).json({ message: 'Enter your email address or phone number to view history.' });
    }

    let query = null;
    if (verification.includes('@')) {
      const email = normalizeEmail(verification);
      if (!email) {
        return res.status(400).json({ message: 'Please enter a valid email address.' });
      }
      query = { email };
    } else {
      const digits = phoneDigits(verification);
      if (digits.length < 7) {
        return res.status(400).json({ message: 'Please enter at least 7 digits of your phone number.' });
      }
      const tail = digits.slice(-7);
      query = { phone: { $regex: tail.split('').join('[^0-9]*') } };
    }

    const reservations = await Reservation.find(query)
      .sort({ reservationDate: -1, createdAt: -1 })
      .limit(20);

    return res.json({
      reservations: reservations.map(toPublicTrackingView),
    });
  } catch (err) {
    next(err);
  }
};
