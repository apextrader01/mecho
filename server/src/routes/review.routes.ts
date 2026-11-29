import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import {
  createVerifiedReview,
  getVendorReviews,
  getPublicReviews
} from '../controllers/review.controller';

const router = Router();

router.get('/public', getPublicReviews);
router.get('/vendor/:vendorId', getVendorReviews);
router.post('/', requireAuth, createVerifiedReview);

export default router;
