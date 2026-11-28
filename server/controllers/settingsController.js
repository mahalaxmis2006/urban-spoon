import RestaurantSettings from '../models/RestaurantSettings.js';
import ActivityLog from '../models/ActivityLog.js';
import Reservation from '../models/Reservation.js';
import { isValidDateString, sanitizeText } from '../utils/sanitize.js';

export const getSettings = async (req, res, next) => {
  try {
    const settings = await RestaurantSettings.getSettings();
    return res.json({ settings });
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const settings = await RestaurantSettings.getSettings();

    if (req.body.maxSeatingCapacity !== undefined) {
      settings.maxSeatingCapacity = Math.min(500, Math.max(10, Number(req.body.maxSeatingCapacity)));
    }
    if (req.body.maxGuestsPerSlot !== undefined) {
      settings.maxGuestsPerSlot = Math.min(200, Math.max(2, Number(req.body.maxGuestsPerSlot)));
    }
    if (req.body.bookingCutoffHours !== undefined) {
      settings.bookingCutoffHours = Math.min(72, Math.max(0, Number(req.body.bookingCutoffHours)));
    }
    if (Array.isArray(req.body.availableTimeSlots)) {
      settings.availableTimeSlots = req.body.availableTimeSlots
        .map((s) => sanitizeText(String(s), 10))
        .filter(Boolean)
        .sort();
    }
    if (Array.isArray(req.body.closedDates)) {
      settings.closedDates = [...new Set(req.body.closedDates.filter(isValidDateString))].sort();
    }
    if (Array.isArray(req.body.holidays)) {
      settings.holidays = req.body.holidays
        .filter((h) => h && isValidDateString(h.date))
        .map((h) => ({
          date: h.date,
          reason: sanitizeText(h.reason || 'Closed', 120),
        }));
    }

    await settings.save();

    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: req.admin.name,
      action: 'SETTINGS_UPDATED',
      details: `Updated capacity (${settings.maxSeatingCapacity} seats, ${settings.maxGuestsPerSlot}/slot) and service schedule.`,
    });

    return res.json({ message: 'Restaurant capacity and schedule settings saved.', settings });
  } catch (err) {
    next(err);
  }
};

export const getActivityLogs = async (req, res, next) => {
  try {
    const logs = await ActivityLog.find().sort({ timestamp: -1 }).limit(80);
    return res.json({ logs });
  } catch (err) {
    next(err);
  }
};

export const getCustomersDirectory = async (req, res, next) => {
  try {
    const customers = await Reservation.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$email',
          customerName: { $first: '$customerName' },
          phone: { $first: '$phone' },
          totalInquiries: { $sum: 1 },
          confirmedCount: {
            $sum: { $cond: [{ $in: ['$status', ['Confirmed', 'Completed']] }, 1, 0] },
          },
          cancelledCount: {
            $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] },
          },
          lastDate: { $max: '$reservationDate' },
          occasions: { $addToSet: '$occasion' },
          dietaryNotes: { $addToSet: '$dietaryRequirements' },
          latestReferenceId: { $first: '$referenceId' },
        },
      },
      { $sort: { lastDate: -1 } },
      { $limit: 100 },
    ]);

    return res.json({
      customers: customers.map((c) => ({
        email: c._id,
        customerName: c.customerName,
        phone: c.phone,
        totalInquiries: c.totalInquiries,
        confirmedCount: c.confirmedCount,
        cancelledCount: c.cancelledCount,
        lastDate: c.lastDate,
        occasions: c.occasions.filter(Boolean),
        dietaryNotes: c.dietaryNotes.filter(Boolean),
        latestReferenceId: c.latestReferenceId,
      })),
    });
  } catch (err) {
    next(err);
  }
};
