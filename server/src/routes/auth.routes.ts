import { Router } from 'express';
import {
  register,
  login,
  sendOtp,
  verifyOtp,
  getCurrentUser,
  updateProfile,
  updatePreferredLang,
  deleteAccount
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth';
import { rateLimitMiddleware } from '../middleware/rateLimit';

const router = Router();
const otpLimiter = rateLimitMiddleware({ keyPrefix: 'otp', maxRequests: 10, windowSeconds: 600 });
const otpVerifyLimiter = rateLimitMiddleware({ keyPrefix: 'otp-verify', maxRequests: 15, windowSeconds: 600 });
const loginLimiter = rateLimitMiddleware({ keyPrefix: 'login', maxRequests: 25, windowSeconds: 600 });

router.post('/register', loginLimiter, register);
router.post('/login', loginLimiter, login);
router.post('/send-otp', otpLimiter, sendOtp);
router.post('/verify-otp', otpVerifyLimiter, verifyOtp);
router.get('/me', requireAuth, getCurrentUser);
router.patch('/profile', requireAuth, updateProfile);
router.patch('/preferred-lang', requireAuth, updatePreferredLang);
router.delete('/account', requireAuth, deleteAccount);
router.post('/delete-account', requireAuth, deleteAccount);

export default router;
