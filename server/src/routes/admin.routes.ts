import { Router } from 'express';
import {
  getAdminDashboardStats,
  getVendorsList,
  updateKycStatus,
  getLiveDispatchesMap,
  getCustomersList,
  getSystemCoreTelemetry,
  overrideAdminDispatch,
  getAdminOrders,
  updateAdminOrderStatus,
  getAdminRfqs,
  updateAdminRfqStatus,
  getAdminSubscriptions,
  updateAdminSubscriptionStatus,
  getAdminReviews,
  deleteAdminReview,
  runAdminReconciliation,
  getAdminServerErrors,
  clearAdminServerErrors
} from '../controllers/admin.controller';
import { requireAuth, requireRole } from '../middleware/auth';
import { Role } from '../types';

const router = Router();

router.get('/dashboard-stats', requireAuth, requireRole(Role.ADMIN), getAdminDashboardStats);
router.get('/vendors', requireAuth, requireRole(Role.ADMIN), getVendorsList);
router.get('/customers', requireAuth, requireRole(Role.ADMIN), getCustomersList);
router.patch('/vendors/:vendorId/kyc', requireAuth, requireRole(Role.ADMIN), updateKycStatus);
router.get('/live-map', requireAuth, requireRole(Role.ADMIN), getLiveDispatchesMap);
router.patch('/dispatches/:dispatchId/override', requireAuth, requireRole(Role.ADMIN), overrideAdminDispatch);
router.get('/orders', requireAuth, requireRole(Role.ADMIN), getAdminOrders);
router.patch('/orders/:orderId/status', requireAuth, requireRole(Role.ADMIN), updateAdminOrderStatus);
router.get('/rfqs', requireAuth, requireRole(Role.ADMIN), getAdminRfqs);
router.patch('/rfqs/:rfqId/status', requireAuth, requireRole(Role.ADMIN), updateAdminRfqStatus);
router.get('/subscriptions', requireAuth, requireRole(Role.ADMIN), getAdminSubscriptions);
router.patch('/subscriptions/:subId/status', requireAuth, requireRole(Role.ADMIN), updateAdminSubscriptionStatus);
router.get('/reviews', requireAuth, requireRole(Role.ADMIN), getAdminReviews);
router.delete('/reviews/:reviewId', requireAuth, requireRole(Role.ADMIN), deleteAdminReview);
router.post('/reconcile', requireAuth, requireRole(Role.ADMIN), runAdminReconciliation);
router.get('/errors', requireAuth, requireRole(Role.ADMIN), getAdminServerErrors);
router.delete('/errors', requireAuth, requireRole(Role.ADMIN), clearAdminServerErrors);
router.get('/system-core', requireAuth, requireRole(Role.ADMIN), getSystemCoreTelemetry);

export default router;
