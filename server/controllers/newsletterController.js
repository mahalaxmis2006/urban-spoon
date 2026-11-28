import Newsletter from '../models/Newsletter.js';
import { normalizeEmail } from '../utils/sanitize.js';

export const subscribeNewsletter = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    if (!email) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    const existing = await Newsletter.findOne({ email });
    if (existing) {
      if (existing.status === 'active') {
        return res.status(409).json({
          message: 'This email is already on our seasonal table dispatch list.',
        });
      }
      existing.status = 'active';
      existing.subscribedAt = new Date();
      await existing.save();
      return res.json({ message: 'Welcome back. Your subscription is active again.' });
    }

    await Newsletter.create({ email });
    return res.status(201).json({
      message: 'You are on the list for seasonal menu notes and supper club dates.',
    });
  } catch (err) {
    next(err);
  }
};

export const getSubscribers = async (req, res, next) => {
  try {
    const subscribers = await Newsletter.find().sort({ subscribedAt: -1 });
    return res.json({ subscribers });
  } catch (err) {
    next(err);
  }
};

export const exportSubscribersCsv = async (req, res, next) => {
  try {
    const subscribers = await Newsletter.find().sort({ subscribedAt: -1 });
    const lines = [
      'Email,Status,Subscribed At',
      ...subscribers.map((s) => `${s.email},${s.status},${s.subscribedAt?.toISOString()}`),
    ];

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="urban-spoon-subscribers.csv"');
    return res.send(lines.join('\n'));
  } catch (err) {
    next(err);
  }
};
