import Reservation, { RESERVATION_STATUSES } from '../models/Reservation.js';
import MenuItem from '../models/MenuItem.js';
import ActivityLog from '../models/ActivityLog.js';
import { checkAvailabilityAndConflicts } from '../services/conflictService.js';
import { computePriorityLabels } from '../services/priorityService.js';
import { sendReservationEmail } from '../services/emailService.js';
import { sanitizeText, isValidDateString } from '../utils/sanitize.js';

const escapeCsv = (value) => {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const getAdminOverview = async (req, res, next) => {
  try {
    const todayStr = new Date().toISOString().slice(0, 10);

    const [
      totalInquiries,
      pendingInquiries,
      confirmedInquiries,
      modificationRequestedInquiries,
      declinedInquiries,
      cancelledInquiries,
      todayReservations,
      upcomingReservations,
      recentInquiries,
    ] = await Promise.all([
      Reservation.countDocuments(),
      Reservation.countDocuments({ status: 'Pending Review' }),
      Reservation.countDocuments({ status: 'Confirmed' }),
      Reservation.countDocuments({ status: 'Modification Requested' }),
      Reservation.countDocuments({ status: 'Declined' }),
      Reservation.countDocuments({ status: 'Cancelled' }),
      Reservation.find({
        reservationDate: todayStr,
        status: { $in: ['Pending Review', 'Confirmed', 'Modification Requested'] },
      }).sort({ preferredTime: 1 }),
      Reservation.find({
        reservationDate: { $gt: todayStr },
        status: { $in: ['Pending Review', 'Confirmed', 'Modification Requested'] },
      })
        .sort({ reservationDate: 1, preferredTime: 1 })
        .limit(8),
      Reservation.find().sort({ createdAt: -1 }).limit(8),
    ]);

    return res.json({
      stats: {
        totalInquiries,
        pendingInquiries,
        confirmedInquiries,
        modificationRequestedInquiries,
        declinedInquiries,
        cancelledInquiries,
        todayCount: todayReservations.length,
        upcomingCount: upcomingReservations.length,
      },
      todayReservations: todayReservations.map((r) => ({
        ...r.toObject(),
        priorityTags: computePriorityLabels(r),
      })),
      upcomingReservations: upcomingReservations.map((r) => ({
        ...r.toObject(),
        priorityTags: computePriorityLabels(r),
      })),
      recentInquiries: recentInquiries.map((r) => ({
        ...r.toObject(),
        priorityTags: computePriorityLabels(r),
      })),
    });
  } catch (err) {
    next(err);
  }
};

export const getReservations = async (req, res, next) => {
  try {
    const {
      q = '',
      status = 'All',
      date = '',
      minGuests,
      maxGuests,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (date && isValidDateString(date)) {
      filter.reservationDate = date;
    }
    if (minGuests || maxGuests) {
      filter.guestCount = {};
      if (minGuests) filter.guestCount.$gte = Number(minGuests);
      if (maxGuests) filter.guestCount.$lte = Number(maxGuests);
    }
    if (q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { referenceId: regex },
        { customerName: regex },
        { email: regex },
        { phone: regex },
      ];
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      date_asc: { reservationDate: 1, preferredTime: 1 },
      date_desc: { reservationDate: -1, preferredTime: -1 },
      guests_desc: { guestCount: -1 },
    };

    const pageNum = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 12));

    const [total, rows] = await Promise.all([
      Reservation.countDocuments(filter),
      Reservation.find(filter)
        .sort(sortMap[sort] || sortMap.newest)
        .skip((pageNum - 1) * pageSize)
        .limit(pageSize),
    ]);

    const enriched = await Promise.all(
      rows.map(async (item) => {
        const conflict = await checkAvailabilityAndConflicts({
          date: item.reservationDate,
          time: item.preferredTime,
          guestCount: item.guestCount,
          excludeReservationId: item._id,
        });
        return {
          ...item.toObject(),
          priorityTags: computePriorityLabels(item),
          hasConflict: conflict.hasConflict,
          conflictReasons: conflict.reasons,
        };
      })
    );

    return res.json({
      reservations: enriched,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getCalendarReservations = async (req, res, next) => {
  try {
    const { start, end } = req.query;
    const filter = {};
    if (start && end && isValidDateString(start) && isValidDateString(end)) {
      filter.reservationDate = { $gte: start, $lte: end };
    }

    const reservations = await Reservation.find(filter)
      .sort({ reservationDate: 1, preferredTime: 1 })
      .limit(400);

    return res.json({
      reservations: reservations.map((r) => ({
        ...r.toObject(),
        priorityTags: computePriorityLabels(r),
      })),
    });
  } catch (err) {
    next(err);
  }
};

export const getReservationById = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    const availability = await checkAvailabilityAndConflicts({
      date: reservation.reservationDate,
      time: reservation.preferredTime,
      guestCount: reservation.guestCount,
      excludeReservationId: reservation._id,
    });

    return res.json({
      reservation: {
        ...reservation.toObject(),
        priorityTags: computePriorityLabels(reservation),
      },
      conflictReport: availability,
    });
  } catch (err) {
    next(err);
  }
};

export const updateReservationStatus = async (req, res, next) => {
  try {
    const { status, adminMessage, adminNotes, suggestedAlternatives } = req.body;
    if (!RESERVATION_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid reservation status.' });
    }

    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    const previousStatus = reservation.status;
    reservation.status = status;

    if (adminMessage !== undefined) {
      reservation.adminMessage = sanitizeText(adminMessage, 800);
    }
    if (adminNotes !== undefined) {
      reservation.adminNotes = sanitizeText(adminNotes, 1200);
    }
    if (suggestedAlternatives && typeof suggestedAlternatives === 'object') {
      reservation.suggestedAlternatives = {
        dates: Array.isArray(suggestedAlternatives.dates)
          ? suggestedAlternatives.dates.filter(isValidDateString).slice(0, 5)
          : reservation.suggestedAlternatives?.dates || [],
        times: Array.isArray(suggestedAlternatives.times)
          ? suggestedAlternatives.times.map((t) => sanitizeText(t, 12)).slice(0, 6)
          : reservation.suggestedAlternatives?.times || [],
        note: sanitizeText(suggestedAlternatives.note || '', 400),
      };
    }

    reservation.statusHistory.push({
      status,
      note: reservation.adminMessage || `Status updated from ${previousStatus} to ${status}.`,
      updatedBy: req.admin.name,
    });

    await reservation.save();

    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: req.admin.name,
      action: 'STATUS_UPDATED',
      reservationId: reservation._id,
      referenceId: reservation.referenceId,
      details: `Reservation ${reservation.referenceId} status changed from ${previousStatus} to ${status}.`,
    });

    const emailMap = {
      Confirmed: 'reservation_confirmed',
      Declined: 'reservation_declined',
      'Modification Requested': 'modification_requested',
      Cancelled: 'reservation_cancelled',
    };
    if (emailMap[status]) {
      await sendReservationEmail(emailMap[status], reservation);
    }

    return res.json({
      message: `Reservation updated to ${status}.`,
      reservation: {
        ...reservation.toObject(),
        priorityTags: computePriorityLabels(reservation),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const updateReservationDetails = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    const fields = [
      'reservationDate',
      'preferredTime',
      'seatingPreference',
      'occasion',
      'dietaryRequirements',
      'specialRequests',
      'adminMessage',
      'adminNotes',
    ];

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        reservation[field] = sanitizeText(String(req.body[field]), 1000);
      }
    }
    if (req.body.guestCount !== undefined) {
      reservation.guestCount = Math.min(30, Math.max(1, Number(req.body.guestCount) || 2));
    }

    await reservation.save();

    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: req.admin.name,
      action: 'RESERVATION_EDITED',
      reservationId: reservation._id,
      referenceId: reservation.referenceId,
      details: `Updated booking details or host notes for ${reservation.referenceId}.`,
    });

    return res.json({
      message: 'Reservation details saved.',
      reservation: {
        ...reservation.toObject(),
        priorityTags: computePriorityLabels(reservation),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const resolveModificationRequest = async (req, res, next) => {
  try {
    const { requestId, action, adminResponse } = req.body;
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Action must be approve or reject.' });
    }

    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    const modReq = requestId
      ? reservation.modificationRequests.id(requestId)
      : reservation.modificationRequests.find((m) => m.status === 'Pending');

    if (!modReq) {
      return res.status(404).json({ message: 'Pending modification request not found.' });
    }

    modReq.status = action === 'approve' ? 'Approved' : 'Rejected';
    modReq.adminResponse = sanitizeText(adminResponse || '', 500);
    modReq.resolvedAt = new Date();

    if (action === 'approve') {
      if (modReq.requestedDate) reservation.reservationDate = modReq.requestedDate;
      if (modReq.requestedTime) reservation.preferredTime = modReq.requestedTime;
      if (modReq.requestedGuestCount) reservation.guestCount = modReq.requestedGuestCount;
      if (modReq.requestedSeatingPreference) {
        reservation.seatingPreference = modReq.requestedSeatingPreference;
      }
      if (modReq.requestedSpecialRequests !== undefined) {
        reservation.specialRequests = modReq.requestedSpecialRequests;
      }
      reservation.status = 'Confirmed';
      reservation.adminMessage =
        modReq.adminResponse || 'Your modification request has been approved and confirmed.';
      reservation.statusHistory.push({
        status: 'Confirmed',
        note: `Modification approved by ${req.admin.name}.`,
        updatedBy: req.admin.name,
      });
    } else {
      reservation.status = 'Pending Review';
      reservation.adminMessage =
        modReq.adminResponse || 'We could not accommodate the requested modification; original inquiry remains under review.';
      reservation.statusHistory.push({
        status: 'Pending Review',
        note: `Modification declined by ${req.admin.name}.`,
        updatedBy: req.admin.name,
      });
    }

    await reservation.save();

    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: req.admin.name,
      action: action === 'approve' ? 'MODIFICATION_APPROVED' : 'MODIFICATION_REJECTED',
      reservationId: reservation._id,
      referenceId: reservation.referenceId,
      details: `Modification request on ${reservation.referenceId} was ${modReq.status.toLowerCase()}.`,
    });

    if (action === 'approve') {
      await sendReservationEmail('modification_approved', reservation);
    } else {
      await sendReservationEmail('modification_requested', reservation);
    }

    return res.json({
      message: `Modification ${modReq.status.toLowerCase()}.`,
      reservation: {
        ...reservation.toObject(),
        priorityTags: computePriorityLabels(reservation),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const deleteReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findByIdAndDelete(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: req.admin.name,
      action: 'RESERVATION_DELETED',
      referenceId: reservation.referenceId,
      details: `Deleted reservation record ${reservation.referenceId} (${reservation.customerName}).`,
    });

    return res.json({ message: 'Reservation deleted.' });
  } catch (err) {
    next(err);
  }
};

export const exportReservationsCsv = async (req, res, next) => {
  try {
    const reservations = await Reservation.find().sort({ reservationDate: -1, createdAt: -1 });
    const header = [
      'Reference ID',
      'Guest Name',
      'Email',
      'Phone',
      'Date',
      'Time',
      'Guests',
      'Occasion',
      'Seating',
      'Status',
      'Dietary',
      'Special Requests',
      'Created At',
    ];

    const lines = [
      header.map(escapeCsv).join(','),
      ...reservations.map((r) =>
        [
          r.referenceId,
          r.customerName,
          r.email,
          r.phone,
          r.reservationDate,
          r.preferredTime,
          r.guestCount,
          r.occasion,
          r.seatingPreference,
          r.status,
          r.dietaryRequirements,
          r.specialRequests,
          r.createdAt?.toISOString(),
        ]
          .map(escapeCsv)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="urban-spoon-reservations.csv"');
    return res.send(lines.join('\n'));
  } catch (err) {
    next(err);
  }
};

export const getAnalytics = async (req, res, next) => {
  try {
    const allReservations = await Reservation.find().select(
      'reservationDate preferredTime guestCount status occasion createdAt'
    );
    const menuItems = await MenuItem.find().select('category popularityScore isPopular');

    const total = allReservations.length || 1;
    const confirmedCount = allReservations.filter((r) =>
      ['Confirmed', 'Completed'].includes(r.status)
    ).length;
    const cancelledCount = allReservations.filter((r) => r.status === 'Cancelled').length;

    const confirmationRate = Math.round((confirmedCount / total) * 100);
    const cancellationRate = Math.round((cancelledCount / total) * 100);

    // Day of week breakdown
    const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weekdayCounts = Object.fromEntries(weekdayNames.map((d) => [d, 0]));
    const timeCounts = {};
    const guestBuckets = { '1-2': 0, '3-4': 0, '5-6': 0, '7+': 0 };
    const occasionCounts = {};
    const trendMap = {};

    for (const r of allReservations) {
      const dt = new Date(`${r.reservationDate}T12:00:00Z`);
      if (!Number.isNaN(dt.getTime())) {
        const dayLabel = weekdayNames[dt.getUTCDay()];
        weekdayCounts[dayLabel] = (weekdayCounts[dayLabel] || 0) + 1;
      }

      timeCounts[r.preferredTime] = (timeCounts[r.preferredTime] || 0) + 1;

      if (r.guestCount <= 2) guestBuckets['1-2'] += 1;
      else if (r.guestCount <= 4) guestBuckets['3-4'] += 1;
      else if (r.guestCount <= 6) guestBuckets['5-6'] += 1;
      else guestBuckets['7+'] += 1;

      occasionCounts[r.occasion] = (occasionCounts[r.occasion] || 0) + 1;

      const createdDay = r.createdAt ? r.createdAt.toISOString().slice(0, 10) : r.reservationDate;
      trendMap[createdDay] = (trendMap[createdDay] || 0) + 1;
    }

    const categoryMap = {};
    for (const item of menuItems) {
      if (!categoryMap[item.category]) {
        categoryMap[item.category] = { category: item.category, count: 0, popularityTotal: 0 };
      }
      categoryMap[item.category].count += 1;
      categoryMap[item.category].popularityTotal += item.popularityScore || 50;
    }

    return res.json({
      summary: {
        totalInquiries: allReservations.length,
        confirmationRate,
        cancellationRate,
        avgPartySize:
          allReservations.length > 0
            ? Number(
                (
                  allReservations.reduce((sum, r) => sum + r.guestCount, 0) /
                  allReservations.length
                ).toFixed(1)
              )
            : 0,
      },
      popularDays: weekdayNames.map((day) => ({ label: day, count: weekdayCounts[day] })),
      popularTimes: Object.entries(timeCounts)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([time, count]) => ({ label: time, count })),
      guestCountDistribution: Object.entries(guestBuckets).map(([bucket, count]) => ({
        label: bucket,
        count,
      })),
      occasionBreakdown: Object.entries(occasionCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([occasion, count]) => ({ label: occasion, count })),
      inquiryTrends: Object.entries(trendMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-14)
        .map(([date, count]) => ({ date, count })),
      popularMenuCategories: Object.values(categoryMap).map((c) => ({
        category: c.category,
        count: c.count,
        avgPopularity: Math.round(c.popularityTotal / (c.count || 1)),
      })),
    });
  } catch (err) {
    next(err);
  }
};
