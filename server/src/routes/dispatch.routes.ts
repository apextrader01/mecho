import { Router } from 'express';
import {
  createDispatchRequest,
  getNearbyDispatchesForVendor,
  acceptDispatch,
  updateDispatchStatus,
  verifyStartOtp,
  completeDispatch,
  getDispatchById,
  getMyDispatches
} from '../controllers/dispatch.controller';
import { requireAuth, requireRole } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { Role } from '../types';
import { rateLimitMiddleware } from '../middleware/rateLimit';

const router = Router();

const dispatchRequestLimiter = rateLimitMiddleware({ keyPrefix: 'dispatch-request', maxRequests: 10, windowSeconds: 60 });
const dispatchAcceptLimiter = rateLimitMiddleware({ keyPrefix: 'dispatch-accept', maxRequests: 20, windowSeconds: 60 });
const dispatchOtpLimiter = rateLimitMiddleware({ keyPrefix: 'dispatch-otp', maxRequests: 30, windowSeconds: 60 });

router.post('/request', requireAuth, dispatchRequestLimiter, createDispatchRequest);
router.get('/my', requireAuth, getMyDispatches);
router.get('/vendor-feed', requireAuth, requireRole(Role.VENDOR), getNearbyDispatchesForVendor);
router.get('/:id', requireAuth, getDispatchById);
router.patch('/:id/accept', requireAuth, requireRole(Role.VENDOR), dispatchAcceptLimiter, acceptDispatch);
router.patch('/:id/status', requireAuth, updateDispatchStatus);
router.post('/:id/verify-start-otp', requireAuth, requireRole(Role.VENDOR), dispatchOtpLimiter, verifyStartOtp);
router.post('/:id/complete', requireAuth, requireRole(Role.VENDOR), upload.single('proofPhoto'), completeDispatch);

export default router;
