import { Request, Response } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma';
import { signToken } from '../utils/jwt';
import { Role, KycStatus } from '../types';
import { AuthenticatedRequest } from '../middleware/auth';
import { LedgerService } from '../services/ledger.service';
import { resolveLocationCoords } from '../utils/geo';
import { generate4DigitOtp } from '../services/otp';
import { SmsService } from '../services/sms';
import { cacheGet, cacheSet, cacheDel } from '../lib/cache';

function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return raw.trim();
}

function buildPhoneVariants(raw: string): string[] {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/[^0-9]/g, '');
  const variants = new Set<string>([trimmed]);
  if (digits.length === 10) {
    variants.add(digits);
    variants.add(`+91${digits}`);
    variants.add(`91${digits}`);
  } else if (digits.length === 12 && digits.startsWith('91')) {
    const ten = digits.slice(2);
    variants.add(ten);
    variants.add(`+91${ten}`);
    variants.add(digits);
  }
  return Array.from(variants);
}

export async function register(req: Request, res: Response) {
  try {
    const {
      name,
      phone,
      email,
      password,
      role = 'USER',
      preferredLang = 'en',
      businessName,
      businessType,
      categories,
      address,
      latitude,
      longitude,
      serviceRadiusKm,
      dayRunnerFee,
      nightRunnerFee,
      instagramUrl,
      youtubeUrl,
      facebookUrl,
      websiteUrl
    } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({
        success: false,
        error: 'Name, phone, and password are required'
      });
    }

    const normalizedPhone = normalizeIndianPhone(phone);
    if (!/^[6-9]\d{9}$/.test(normalizedPhone) || /^(\d)\1{9}$/.test(normalizedPhone)) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid 10-digit Indian mobile number (starting with 6-9).'
      });
    }

    const normalizedEmail = typeof email === 'string' && email.trim() ? email.trim().toLowerCase() : null;
    if (normalizedEmail) {
      const emailParts = normalizedEmail.split('@');
      const emailDomain = emailParts.length === 2 ? emailParts[1] : '';
      const DISPOSABLE_DOMAINS = new Set([
        'mailinator.com', 'tempmail.com', 'temp-mail.org', '10minutemail.com',
        'guerrillamail.com', 'yopmail.com', 'throwawaymail.com', 'trashmail.com',
        'fakeinbox.com', 'getnada.com', 'mohmal.com', 'dispostable.com',
        'maildrop.cc', 'sharklasers.com', 'example.com', 'test.com', 'mailnesia.com'
      ]);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizedEmail) || DISPOSABLE_DOMAINS.has(emailDomain)) {
        return res.status(400).json({
          success: false,
          error: 'Please enter a real email address (temporary or disposable emails are not allowed).'
        });
      }
    }

    const phoneVariants = buildPhoneVariants(phone);

    const existingPhoneUser = await prisma.user.findFirst({
      where: { OR: phoneVariants.map((p) => ({ phone: p })) }
    });
    if (existingPhoneUser) {
      return res.status(400).json({
        success: false,
        error: 'An account with this phone number already exists. Please sign in.'
      });
    }

    if (normalizedEmail) {
      const existingEmailUser = await prisma.user.findFirst({
        where: { email: normalizedEmail }
      });
      if (existingEmailUser) {
        return res.status(400).json({
          success: false,
          error: 'An account with this email address already exists. Please use a different email or sign in.'
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    // Public registration is strictly limited to USER or VENDOR accounts (never ADMIN)
    const assignedRole = role === 'VENDOR' ? Role.VENDOR : Role.USER;

    const user = await prisma.user.create({
      data: {
        name,
        phone: normalizedPhone,
        email: normalizedEmail,
        passwordHash,
        role: assignedRole,
        preferredLang
      }
    });

    let vendorProfile = null;
    if (assignedRole === Role.VENDOR) {
      const resolvedCoords = (!latitude || !longitude) ? resolveLocationCoords(req.body.city, address) : null;
      vendorProfile = await prisma.vendorProfile.create({
        data: {
          userId: user.id,
          businessName: businessName || `${name}'s Enterprise`,
          businessType: businessType || 'GENERAL_SERVICES',
          categories: categories || '',
          city: req.body.city || 'Bangalore',
          address: address || 'Hyperlocal Hub',
          latitude: latitude ? parseFloat(latitude) : (resolvedCoords?.lat ?? 12.9716),
          longitude: longitude ? parseFloat(longitude) : (resolvedCoords?.lng ?? 77.5946),
          serviceRadiusKm: serviceRadiusKm ? parseFloat(serviceRadiusKm) : 10.0,
          kycStatus: KycStatus.PENDING,
          dayRunnerFee: dayRunnerFee ? parseFloat(dayRunnerFee) : 150.0,
          nightRunnerFee: nightRunnerFee ? parseFloat(nightRunnerFee) : 250.0,
          instagramUrl: instagramUrl || null,
          youtubeUrl: youtubeUrl || null,
          facebookUrl: facebookUrl || null,
          websiteUrl: websiteUrl || null
        }
      });
    }

    const token = signToken({
      userId: user.id,
      role: assignedRole,
      phone: user.phone,
      email: user.email
    });

    const wallet = await LedgerService.getOrCreateWallet(user.id, assignedRole === Role.VENDOR ? 'VENDOR' : 'CUSTOMER');

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        preferredLang: user.preferredLang,
        walletBalance: wallet.balance,
        vendorProfile
      }
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to complete registration',
      details: error.message
    });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        error: 'Phone/Email and password are required'
      });
    }

    const idVariants = buildPhoneVariants(identifier);
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          ...idVariants.map((p) => ({ phone: p })),
          { email: identifier.trim() }
        ]
      },
      include: {
        vendorProfile: true
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    const token = signToken({
      userId: user.id,
      role: user.role as Role,
      phone: user.phone,
      email: user.email
    });

    const wallet = await LedgerService.getOrCreateWallet(user.id, user.role === Role.VENDOR ? 'VENDOR' : 'CUSTOMER');

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        preferredLang: user.preferredLang,
        avatarUrl: user.avatarUrl,
        walletBalance: wallet.balance,
        vendorProfile: user.vendorProfile
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to login',
      details: error.message
    });
  }
}

// Redis/LRU-backed OTP store (cluster-safe across multiple PM2 workers/containers)
const OTP_TTL_SECONDS = 600;
const getOtpKey = (phone: string) => `otp:${phone}`;

export async function sendOtp(req: Request, res: Response) {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ success: false, error: 'Phone number is required' });
    }

    const normalizedPhone = normalizeIndianPhone(phone);
    const generatedOtp = generate4DigitOtp();
    await cacheSet(
      getOtpKey(normalizedPhone),
      {
        otp: generatedOtp,
        expiresAt: Date.now() + OTP_TTL_SECONDS * 1000,
        attempts: 0
      },
      OTP_TTL_SECONDS
    );

    const hostHeader = (req.headers['x-forwarded-host'] as string) || req.get('host') || 'shortedge.in';
    const domain = hostHeader.split(':')[0];
    const webOtpSmsBody = `Your ShortEdge verification code is: ${generatedOtp}.\n\n@${domain} #${generatedOtp}`;

    const smsResult = await SmsService.sendOtp(normalizedPhone, generatedOtp, webOtpSmsBody);
    const allowDemoOtp = process.env.ALLOW_DEMO_OTP === 'true' || process.env.NODE_ENV !== 'production';

    if (!smsResult.configured) {
      if (!allowDemoOtp) {
        await cacheDel(getOtpKey(normalizedPhone));
        return res.status(503).json({
          success: false,
          error: 'SMS OTP provider is not configured on this server. Please configure SMS_PROVIDER or sign in with password.'
        });
      }
      console.log(`🔑 [DEMO OTP] Verification code for ${normalizedPhone}: ${generatedOtp}`);
    } else if (!smsResult.sent) {
      console.error(`❌ SMS delivery failed (${smsResult.provider}):`, smsResult.error);
      return res.status(502).json({
        success: false,
        error: 'Failed to dispatch SMS verification code. Please try again.'
      });
    }

    return res.json({
      success: true,
      message: `OTP sent successfully to ${normalizedPhone}`,
      phone: normalizedPhone,
      ...(allowDemoOtp && !smsResult.configured ? { otp: generatedOtp, demoMode: true } : {})
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function verifyOtp(req: Request, res: Response) {
  try {
    const { phone, otp, name, portal } = req.body;
    if (!phone || !otp) {
      return res.status(400).json({ success: false, error: 'Phone and OTP are required' });
    }

    const normalizedPhone = normalizeIndianPhone(phone);
    const phoneVariants = buildPhoneVariants(phone);
    const otpKey = getOtpKey(normalizedPhone);

    const stored = await cacheGet<{ otp: string; expiresAt: number; attempts: number }>(otpKey);
    if (!stored || stored.expiresAt <= Date.now()) {
      await cacheDel(otpKey);
      return res.status(400).json({ success: false, error: 'OTP expired or not requested. Please request a new code.' });
    }

    stored.attempts += 1;
    if (stored.attempts > 5) {
      await cacheDel(otpKey);
      return res.status(429).json({ success: false, error: 'Too many invalid OTP attempts. Please request a new code.' });
    }

    if (stored.otp !== String(otp).trim()) {
      const remainingSec = Math.max(10, Math.ceil((stored.expiresAt - Date.now()) / 1000));
      await cacheSet(otpKey, stored, remainingSec);
      return res.status(400).json({ success: false, error: 'Invalid OTP. Please check and try again.' });
    }

    const matchedUsers = await prisma.user.findMany({
      where: {
        OR: phoneVariants.map((p) => ({ phone: p }))
      },
      include: {
        vendorProfile: true
      }
    });

    let user =
      portal === 'VENDOR'
        ? matchedUsers.find((u) => u.role === Role.VENDOR && u.vendorProfile) || matchedUsers[0]
        : matchedUsers.find((u) => u.role === Role.USER) || matchedUsers[0];

    if (portal === 'VENDOR') {
      if (!user || user.role !== Role.VENDOR || !user.vendorProfile) {
        return res.status(400).json({
          success: false,
          error: 'No Partner account found for this number. Please tap "Join as Partner" to register your shop or service.'
        });
      }
    }

    let isNewUser = false;
    if (!user) {
      isNewUser = true;
      // Auto-register new customer with a unique cryptographic placeholder password
      const randomPassword = crypto.randomBytes(24).toString('hex');
      const defaultHash = await bcrypt.hash(randomPassword, 10);
      user = await prisma.user.create({
        data: {
          name: name || `Customer ${normalizedPhone.slice(-4)}`,
          phone: normalizedPhone,
          passwordHash: defaultHash,
          role: Role.USER,
          preferredLang: 'en'
        },
        include: {
          vendorProfile: true
        }
      });
    }

    await cacheDel(otpKey);

    const token = signToken({
      userId: user.id,
      role: user.role as Role,
      phone: user.phone,
      email: user.email
    });

    const wallet = await LedgerService.getOrCreateWallet(user.id, user.role === Role.VENDOR ? 'VENDOR' : 'CUSTOMER');

    return res.json({
      success: true,
      message: 'Mobile login successful',
      isNewUser,
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        preferredLang: user.preferredLang,
        avatarUrl: user.avatarUrl,
        walletBalance: wallet.balance,
        vendorProfile: user.vendorProfile || undefined
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const { name, email, preferredLang, avatarUrl } = req.body;

    const dataToUpdate: any = {};
    if (name) dataToUpdate.name = name;
    if (email !== undefined) dataToUpdate.email = email || null;
    if (preferredLang) dataToUpdate.preferredLang = preferredLang;
    if (avatarUrl !== undefined) {
      if (typeof avatarUrl === 'string' && avatarUrl.length > 600000) {
        return res.status(400).json({ success: false, error: 'Profile picture is too large (max ~450KB compressed).' });
      }
      dataToUpdate.avatarUrl = avatarUrl || null;
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.userId },
      data: dataToUpdate
    });

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        phone: updatedUser.phone,
        email: updatedUser.email,
        role: updatedUser.role,
        preferredLang: updatedUser.preferredLang,
        avatarUrl: updatedUser.avatarUrl
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getCurrentUser(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: {
        vendorProfile: true
      }
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const [dispatchesCount, rfqsCount, subsCount, wallet] = await Promise.all([
      prisma.dispatchBooking.count({ where: { customerId: user.id } }),
      prisma.quotationRequest.count({ where: { customerId: user.id } }),
      prisma.subscription.count({ where: { customerId: user.id } }),
      LedgerService.getOrCreateWallet(user.id, user.role === Role.VENDOR ? 'VENDOR' : 'CUSTOMER')
    ]);

    return res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        preferredLang: user.preferredLang,
        avatarUrl: user.avatarUrl,
        walletBalance: wallet.balance,
        vendorProfile: user.vendorProfile,
        stats: {
          dispatchesCount,
          rfqsCount,
          subsCount
        }
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function updatePreferredLang(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const { lang } = req.body;
    if (!lang || !['en', 'hi'].includes(lang)) {
      return res.status(400).json({ success: false, error: 'Supported languages are "en" or "hi"' });
    }

    const updated = await prisma.user.update({
      where: { id: req.user.userId },
      data: { preferredLang: lang },
      select: { id: true, preferredLang: true }
    });

    return res.json({ success: true, updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function deleteAccount(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const userId = req.user.userId;

    if (req.user.role === Role.ADMIN) {
      return res.status(403).json({
        success: false,
        error: 'Admin accounts cannot be self-deleted via the client API.'
      });
    }

    const [activeDispatches, activeOrders] = await Promise.all([
      prisma.dispatchBooking.count({
        where: {
          customerId: userId,
          status: { in: ['REQUESTED', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'] }
        }
      }),
      prisma.commerceOrder.count({
        where: {
          customerId: userId,
          status: { in: ['PLACED', 'CONFIRMED', 'OUT_FOR_DELIVERY'] }
        }
      })
    ]);

    if (activeDispatches > 0 || activeOrders > 0) {
      return res.status(409).json({
        success: false,
        error: 'Please complete or cancel active dispatches and orders before deleting your account.'
      });
    }

    const scrubbedPhone = `deleted_${crypto.randomBytes(8).toString('hex')}`;
    const randomHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);

    await prisma.$transaction(async (tx) => {
      await tx.subscription.updateMany({
        where: { customerId: userId, status: { in: ['ACTIVE', 'PAUSED'] } },
        data: { status: 'CANCELLED', endDate: new Date() }
      });

      await tx.vendorProfile.updateMany({
        where: { userId },
        data: {
          isOnline: false,
          is24x7Emergency: false,
          businessName: 'Deleted Partner',
          description: null,
          kycDocumentUrl: null,
          idProofNumber: null,
          kycDocuments: null,
          instagramUrl: null,
          youtubeUrl: null,
          facebookUrl: null,
          websiteUrl: null
        }
      });

      await tx.user.update({
        where: { id: userId },
        data: {
          name: 'Deleted User',
          phone: scrubbedPhone,
          email: null,
          avatarUrl: null,
          passwordHash: randomHash
        }
      });
    });

    return res.json({
      success: true,
      message: 'Your account and personal information have been permanently deleted.'
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
