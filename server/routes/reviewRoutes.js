import express from 'express';
import {
  getApprovedReviews,
  createReview,
  getAdminReviews,
  updateReviewApproval,
  deleteReview,
} from '../controllers/reviewController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

export const publicReviewRouter = express.Router();
publicReviewRouter.get('/', getApprovedReviews);
publicReviewRouter.post('/', createReview);

export const adminReviewRouter = express.Router();
adminReviewRouter.use(protectAdmin);
adminReviewRouter.get('/', getAdminReviews);
adminReviewRouter.patch('/:id', updateReviewApproval);
adminReviewRouter.delete('/:id', deleteReview);
