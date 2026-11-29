import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import { Role } from '../types';
import {
  getCustomerWallet,
  topupWallet,
  createTopupOrder,
  verifyTopupPayment,
  payWithWallet,
  setupAutoPayMandate,
  getVendorWallet,
  withdrawVendorWallet,
  getAdminFinancials,
  updateAdminGatewaySwitch,
  getAdminCustomerLedgers,
  getAdminCustomerLedgerDetail,
  adminAdjustCustomerWallet
} from '../controllers/wallet.controller';

const router = Router();

// Customer Wallet & AutoPay
router.get('/', requireAuth, getCustomerWallet);
router.post('/topup', requireAuth, topupWallet);
router.post('/create-order', requireAuth, createTopupOrder);
router.post('/verify-payment', requireAuth, verifyTopupPayment);
router.post('/pay', requireAuth, payWithWallet);
router.post('/autopay-setup', requireAuth, setupAutoPayMandate);

// Vendor Earnings & Payout Wallet
router.get('/vendor', requireAuth, requireRole(Role.VENDOR), getVendorWallet);
router.post('/vendor-withdraw', requireAuth, requireRole(Role.VENDOR), withdrawVendorWallet);

// Admin Financial Command, Gateway Router & Reconciliation Audit
router.get('/admin/financials', requireAuth, requireRole(Role.ADMIN), getAdminFinancials);
router.post('/admin/gateway-switch', requireAuth, requireRole(Role.ADMIN), updateAdminGatewaySwitch);

// Admin Customer Immutable Ledger Directory & Audit Inspection
router.get('/admin/customer-ledgers', requireAuth, requireRole(Role.ADMIN), getAdminCustomerLedgers);
router.get('/admin/customer-ledger/:userId', requireAuth, requireRole(Role.ADMIN), getAdminCustomerLedgerDetail);
router.post('/admin/customer-ledger/adjust', requireAuth, requireRole(Role.ADMIN), adminAdjustCustomerWallet);

export default router;
