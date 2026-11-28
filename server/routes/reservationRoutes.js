import express from 'express';
import {
  checkAvailability,
  createReservation,
  trackReservation,
  requestModification,
  requestCancellation,
  getReservationHistory,
} from '../controllers/reservationController.js';
import { trackingLimiter } from '../middleware/rateLimiters.js';

const router = express.Router();

router.get('/availability', checkAvailability);
router.post('/', createReservation);
router.get('/track', trackingLimiter, trackReservation);
router.post('/modify', trackingLimiter, requestModification);
router.post('/cancel', trackingLimiter, requestCancellation);
router.get('/history', trackingLimiter, getReservationHistory);

export default router;
