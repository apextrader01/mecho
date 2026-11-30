import { Router } from 'express';
import {
  getProducts,
  getVendorProducts,
  getRestaurants,
  createProduct,
  updateProduct,
  deleteProduct,
  createOrder,
  updateOrderStatus,
  acceptKitchenOrder,
  getMyOrders,
  dispatchLocalGenieForOrder,
  createSubscription,
  getMySubscriptions,
  logSubscriptionDelivery,
  toggleSubscriptionStatus
} from '../controllers/commerce.controller';
import { requireAuth, requireRole } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { Role } from '../types';

const router = Router();

// Catalog & Food Restaurants
router.get('/products', getProducts);
router.get('/products/my', requireAuth, requireRole(Role.VENDOR), getVendorProducts);
router.post('/products', requireAuth, requireRole(Role.VENDOR), upload.single('image'), createProduct);
router.patch('/products/:id', requireAuth, requireRole(Role.VENDOR), upload.single('image'), updateProduct);
router.delete('/products/:id', requireAuth, requireRole(Role.VENDOR), deleteProduct);
router.get('/restaurants', getRestaurants);

// Orders & Kitchen Operations
router.get('/orders/my', requireAuth, getMyOrders);
router.post('/orders', requireAuth, createOrder);
router.patch('/orders/:id/status', requireAuth, requireRole(Role.VENDOR), upload.single('proofPhoto'), updateOrderStatus);
router.post('/orders/:id/kitchen-accept', requireAuth, requireRole(Role.VENDOR), acceptKitchenOrder);
router.post('/orders/:id/dispatch-runner', requireAuth, requireRole(Role.VENDOR), dispatchLocalGenieForOrder);

// Subscriptions
router.post('/subscriptions', requireAuth, createSubscription);
router.get('/subscriptions/my', requireAuth, getMySubscriptions);
router.patch('/subscriptions/:id/status', requireAuth, toggleSubscriptionStatus);
router.post('/subscriptions/:subscriptionId/log', requireAuth, requireRole(Role.VENDOR), upload.single('proofPhoto'), logSubscriptionDelivery);

export default router;
