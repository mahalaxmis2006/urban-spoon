import express from 'express';
import {
  subscribeNewsletter,
  getSubscribers,
  exportSubscribersCsv,
} from '../controllers/newsletterController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

export const publicNewsletterRouter = express.Router();
publicNewsletterRouter.post('/subscribe', subscribeNewsletter);

export const adminNewsletterRouter = express.Router();
adminNewsletterRouter.use(protectAdmin);
adminNewsletterRouter.get('/', getSubscribers);
adminNewsletterRouter.get('/export', exportSubscribersCsv);
