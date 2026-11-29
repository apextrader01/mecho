import { Router } from 'express';
import {
  register,
  login,
  sendOtp,
  verifyOtp,
  getCurrentUser,
  updateProfile,
  updatePreferredLang
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth';
import { rateLimitMiddleware } from '../middleware/rateLimit';

const router = Router();
const otpLimiter = rateLimitMiddleware({ keyPrefix: 'otp', maxRequests: 10, windowSeconds: 600 });
const loginLimiter = rateLimitMiddleware({ keyPrefix: 'login', maxRequests: 25, windowSeconds: 600 });

router.post('/register', loginLimiter, register);
router.post('/login', loginLimiter, login);
router.post('/send-otp', otpLimiter, sendOtp);
router.post('/verify-otp', verifyOtp);
router.get('/me', requireAuth, getCurrentUser);
router.patch('/profile', requireAuth, updateProfile);
router.patch('/preferred-lang', requireAuth, updatePreferredLang);

export default router;
