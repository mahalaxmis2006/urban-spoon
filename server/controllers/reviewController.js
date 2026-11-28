import Review from '../models/Review.js';
import ActivityLog from '../models/ActivityLog.js';
import { sanitizeText, normalizeEmail } from '../utils/sanitize.js';

export const getApprovedReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ approved: true })
      .sort({ createdAt: -1 })
      .select('-email');

    return res.json({ reviews });
  } catch (err) {
    next(err);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const customerName = sanitizeText(req.body.customerName, 80);
    const email = normalizeEmail(req.body.email);
    const reservationReference = sanitizeText(req.body.reservationReference || '', 30).toUpperCase();
    const category = sanitizeText(req.body.category || 'Overall Experience', 40);
    const message = sanitizeText(req.body.message, 800);

    const breakdown = req.body.ratingsBreakdown || {};
    const food = Math.min(5, Math.max(1, Number(breakdown.food) || Number(req.body.rating) || 5));
    const service = Math.min(5, Math.max(1, Number(breakdown.service) || Number(req.body.rating) || 5));
    const ambience = Math.min(5, Math.max(1, Number(breakdown.ambience) || Number(req.body.rating) || 5));
    const overall = Math.min(5, Math.max(1, Number(breakdown.overall) || Number(req.body.rating) || 5));
    const rating = Math.round(((food + service + ambience + overall) / 4) * 10) / 10;

    if (!customerName || customerName.length < 2) {
      return res.status(400).json({ message: 'Please enter your name.' });
    }
    if (!email) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!message || message.length < 10) {
      return res.status(400).json({ message: 'Please share a brief note (at least 10 characters).' });
    }

    const review = await Review.create({
      customerName,
      email,
      reservationReference,
      rating: Math.min(5, Math.max(1, Math.round(rating))),
      ratingsBreakdown: { food, service, ambience, overall },
      category,
      message,
      approved: false,
      isDemo: false,
    });

    return res.status(201).json({
      message: 'Thank you for sharing your evening with us. Your note has been sent for review.',
      reviewId: review._id,
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    return res.json({ reviews });
  } catch (err) {
    next(err);
  }
};

export const updateReviewApproval = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    review.approved = Boolean(req.body.approved);
    await review.save();

    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: req.admin.name,
      action: review.approved ? 'REVIEW_APPROVED' : 'REVIEW_HIDDEN',
      details: `${review.approved ? 'Approved' : 'Hidden'} review from ${review.customerName}.`,
    });

    return res.json({
      message: review.approved ? 'Review approved for homepage.' : 'Review hidden from public view.',
      review,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: req.admin.name,
      action: 'REVIEW_DELETED',
      details: `Deleted review by ${review.customerName}.`,
    });

    return res.json({ message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
};
