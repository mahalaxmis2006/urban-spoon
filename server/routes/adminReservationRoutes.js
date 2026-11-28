import express from 'express';
import {
  getAdminOverview,
  getReservations,
  getCalendarReservations,
  getReservationById,
  updateReservationStatus,
  updateReservationDetails,
  resolveModificationRequest,
  deleteReservation,
  exportReservationsCsv,
  getAnalytics,
} from '../controllers/adminReservationController.js';
import { protectAdmin, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectAdmin);

router.get('/overview', getAdminOverview);
router.get('/calendar', getCalendarReservations);
router.get('/analytics', getAnalytics);
router.get('/export', exportReservationsCsv);
router.get('/', getReservations);
router.get('/:id', getReservationById);
router.patch('/:id/status', updateReservationStatus);
router.patch('/:id/modification', resolveModificationRequest);
router.patch('/:id', updateReservationDetails);
router.delete('/:id', requireRole('superadmin', 'manager'), deleteReservation);

export default router;
