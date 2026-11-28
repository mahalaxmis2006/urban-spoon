import express from 'express';
import {
  getSettings,
  updateSettings,
  getActivityLogs,
  getCustomersDirectory,
} from '../controllers/settingsController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();
router.use(protectAdmin);

router.get('/settings', getSettings);
router.put('/settings', updateSettings);
router.get('/logs', getActivityLogs);
router.get('/customers', getCustomersDirectory);

export default router;
