import { Router } from 'express';
import {
  getVendorProfile,
  toggleVendorOnline,
  updateVendorSettings,
  getVendorEarnings,
  submitVendorKycVerification,
  discoverNearbyVendors
} from '../controllers/admin.controller';
import { requireAuth, requireRole } from '../middleware/auth';
import { Role } from '../types';

const router = Router();

router.get('/discover', discoverNearbyVendors);
router.get('/profile', requireAuth, requireRole(Role.VENDOR), getVendorProfile);
router.patch('/availability', requireAuth, requireRole(Role.VENDOR), toggleVendorOnline);
router.patch('/settings', requireAuth, requireRole(Role.VENDOR), updateVendorSettings);
router.post('/submit-verification', requireAuth, requireRole(Role.VENDOR), submitVendorKycVerification);
router.get('/earnings', requireAuth, requireRole(Role.VENDOR), getVendorEarnings);

export default router;
