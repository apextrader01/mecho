import { Request, Response } from 'express';
import os from 'os';
import { execSync } from 'child_process';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { KycStatus } from '../types';
import { getCacheMode, getRedisStats } from '../lib/cache';
import { getSocketMode, getConnectedSocketCount } from '../lib/socket';
import { getTelemetrySnapshot } from '../lib/telemetry';

// =============================================================================
// VENDOR PORTAL CONTROLLER METHODS
// =============================================================================

export async function getVendorProfile(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || !req.user.vendorProfileId) {
      return res.status(404).json({ success: false, error: 'Vendor profile not found for this account' });
    }

    const vendor = await prisma.vendorProfile.findUnique({
      where: { id: req.user.vendorProfileId },
      include: {
        user: { select: { id: true, name: true, phone: true, email: true, preferredLang: true } }
      }
    });

    return res.json({ success: true, vendor });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function toggleVendorOnline(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || !req.user.vendorProfileId) {
      return res.status(404).json({ success: false, error: 'Vendor profile not found' });
    }

    const { isOnline, is24x7Emergency } = req.body;

    const data: any = {};
    if (isOnline !== undefined) data.isOnline = Boolean(isOnline);
    if (is24x7Emergency !== undefined) data.is24x7Emergency = Boolean(is24x7Emergency);

    const updated = await prisma.vendorProfile.update({
      where: { id: req.user.vendorProfileId },
      data
    });

    return res.json({
      success: true,
      message: `Vendor availability updated: Online = ${updated.isOnline}, 24x7 Emergency = ${updated.is24x7Emergency}`,
      vendor: updated
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function updateVendorSettings(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || !req.user.vendorProfileId) {
      return res.status(404).json({ success: false, error: 'Vendor profile not found' });
    }

    const {
      businessName,
      categories,
      description,
      address,
      city,
      latitude,
      longitude,
      serviceRadiusKm,
      dayRunnerFee,
      nightRunnerFee,
      perKmCharge,
      instagramUrl,
      youtubeUrl,
      facebookUrl,
      websiteUrl,
      idProofNumber,
      kycDocumentUrl,
      kycDocuments,
      submitForVerification
    } = req.body;

    const serializedKycDocs =
      kycDocuments !== undefined
        ? (typeof kycDocuments === 'string' ? kycDocuments : JSON.stringify(kycDocuments))
        : undefined;

    const updated = await prisma.vendorProfile.update({
      where: { id: req.user.vendorProfileId },
      data: {
        businessName,
        categories,
        description,
        address,
        city: city !== undefined ? city : undefined,
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        serviceRadiusKm: serviceRadiusKm ? parseFloat(serviceRadiusKm) : undefined,
        dayRunnerFee: dayRunnerFee ? parseFloat(dayRunnerFee) : undefined,
        nightRunnerFee: nightRunnerFee ? parseFloat(nightRunnerFee) : undefined,
        perKmCharge: perKmCharge ? parseFloat(perKmCharge) : undefined,
        instagramUrl: instagramUrl !== undefined ? instagramUrl : undefined,
        youtubeUrl: youtubeUrl !== undefined ? youtubeUrl : undefined,
        facebookUrl: facebookUrl !== undefined ? facebookUrl : undefined,
        websiteUrl: websiteUrl !== undefined ? websiteUrl : undefined,
        idProofNumber: idProofNumber !== undefined ? idProofNumber : undefined,
        kycDocumentUrl: kycDocumentUrl !== undefined ? kycDocumentUrl : undefined,
        kycDocuments: serializedKycDocs,
        kycStatus: submitForVerification ? 'PENDING' : undefined
      }
    });

    return res.json({ success: true, vendor: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function submitVendorKycVerification(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || !req.user.vendorProfileId) {
      return res.status(404).json({ success: false, error: 'Vendor profile not found' });
    }

    const { idProofNumber, kycDocumentUrl, kycDocuments, businessName, address, categories } = req.body;

    const serializedKycDocs =
      kycDocuments !== undefined
        ? (typeof kycDocuments === 'string' ? kycDocuments : JSON.stringify(kycDocuments))
        : undefined;

    const updated = await prisma.vendorProfile.update({
      where: { id: req.user.vendorProfileId },
      data: {
        idProofNumber: idProofNumber !== undefined ? idProofNumber : undefined,
        kycDocumentUrl: kycDocumentUrl !== undefined ? kycDocumentUrl : undefined,
        kycDocuments: serializedKycDocs,
        businessName: businessName !== undefined ? businessName : undefined,
        address: address !== undefined ? address : undefined,
        categories: categories !== undefined ? categories : undefined,
        kycStatus: 'PENDING'
      }
    });

    return res.json({
      success: true,
      message: 'Details submitted for admin verification! ShortEdge Admin will review and verify your account.',
      vendor: updated
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getVendorEarnings(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || !req.user.vendorProfileId) {
      return res.status(404).json({ success: false, error: 'Vendor profile not found' });
    }

    const vendorId = req.user.vendorProfileId;

    const completedDispatches = await prisma.dispatchBooking.findMany({
      where: { vendorId, status: 'COMPLETED' },
      select: { totalAmount: true, runnerServiceFee: true, createdAt: true }
    });

    const acceptedQuotes = await prisma.vendorQuote.findMany({
      where: { vendorId, status: 'ACCEPTED' },
      select: { totalAmount: true, createdAt: true }
    });

    const completedOrders = await prisma.commerceOrder.findMany({
      where: { vendorId, status: 'DELIVERED' },
      select: { totalAmount: true, createdAt: true }
    });

    const dispatchEarnings = completedDispatches.reduce((acc, d) => acc + d.totalAmount, 0);
    const quotesEarnings = acceptedQuotes.reduce((acc, q) => acc + q.totalAmount, 0);
    const commerceEarnings = completedOrders.reduce((acc, o) => acc + o.totalAmount, 0);

    return res.json({
      success: true,
      earnings: {
        totalRevenue: dispatchEarnings + quotesEarnings + commerceEarnings,
        dispatchEarnings,
        quotesEarnings,
        commerceEarnings,
        counts: {
          dispatches: completedDispatches.length,
          contracts: acceptedQuotes.length,
          orders: completedOrders.length
        }
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

// =============================================================================
// ADMIN CONSOLE CONTROLLER METHODS
// =============================================================================

export async function getAdminDashboardStats(req: AuthenticatedRequest, res: Response) {
  try {
    const [totalUsers, totalVendors, pendingKyc, activeDispatches, openRfqs, totalOrders] = await Promise.all([
      prisma.user.count({ where: { role: 'USER' } }),
      prisma.vendorProfile.count(),
      prisma.vendorProfile.count({ where: { kycStatus: 'PENDING' } }),
      prisma.dispatchBooking.count({ where: { status: { in: ['REQUESTED', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'] } } }),
      prisma.quotationRequest.count({ where: { status: { in: ['OPEN', 'QUOTES_RECEIVED'] } } }),
      prisma.commerceOrder.count()
    ]);

    return res.json({
      success: true,
      stats: {
        totalUsers,
        totalVendors,
        pendingKyc,
        activeDispatches,
        openRfqs,
        totalOrders
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getVendorsList(req: AuthenticatedRequest, res: Response) {
  try {
    const { kycStatus, city, page = '1', limit = '50' } = req.query;
    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const takeNum = Math.min(200, Math.max(1, parseInt(String(limit), 10) || 50));
    const skip = (pageNum - 1) * takeNum;

    const where: any = {};
    if (kycStatus && typeof kycStatus === 'string') {
      where.kycStatus = kycStatus;
    }
    if (city && typeof city === 'string' && city !== 'ALL') {
      where.city = city;
    }

    const [vendors, total] = await Promise.all([
      prisma.vendorProfile.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, phone: true, email: true, createdAt: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: takeNum
      }),
      prisma.vendorProfile.count({ where })
    ]);

    return res.json({
      success: true,
      vendors,
      pagination: {
        page: pageNum,
        limit: takeNum,
        total,
        totalPages: Math.ceil(total / takeNum)
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function updateKycStatus(req: AuthenticatedRequest, res: Response) {
  try {
    const { vendorId } = req.params;
    const status = req.body.status || req.body.kycStatus; // "APPROVED" | "REJECTED" | "PENDING"

    if (!['APPROVED', 'REJECTED', 'PENDING'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid KYC status' });
    }

    const updated = await prisma.vendorProfile.update({
      where: { id: vendorId },
      data: { kycStatus: status }
    });

    return res.json({ success: true, message: `KYC status updated to ${status}`, vendor: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getLiveDispatchesMap(req: AuthenticatedRequest, res: Response) {
  try {
    const liveDispatches = await prisma.dispatchBooking.findMany({
      where: {
        status: { in: ['REQUESTED', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'] }
      },
      include: {
        category: true,
        customer: { select: { name: true, phone: true } },
        vendor: { select: { businessName: true, latitude: true, longitude: true } }
      }
    });

    return res.json({
      success: true,
      liveDispatches: liveDispatches.map(d => ({
        ...d,
        requestDetails: JSON.parse(d.requestDetails)
      }))
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getCustomersList(req: AuthenticatedRequest, res: Response) {
  try {
    const { page = '1', limit = '50' } = req.query;
    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const takeNum = Math.min(200, Math.max(1, parseInt(String(limit), 10) || 50));
    const skip = (pageNum - 1) * takeNum;

    const [customers, total] = await Promise.all([
      prisma.user.findMany({
        where: { role: 'USER' },
        include: {
          _count: {
            select: {
              dispatches: true,
              rfqs: true,
              subscriptions: true,
              commerceOrders: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: takeNum
      }),
      prisma.user.count({ where: { role: 'USER' } })
    ]);

    return res.json({
      success: true,
      customers,
      pagination: {
        page: pageNum,
        limit: takeNum,
        total,
        totalPages: Math.ceil(total / takeNum)
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getSystemCoreTelemetry(req: AuthenticatedRequest, res: Response) {
  try {
    const telemetry = getTelemetrySnapshot();
    const cpus = os.cpus();
    const loadAvg = os.loadavg();
    const totalMemBytes = os.totalmem();
    const freeMemBytes = os.freemem();
    const usedMemBytes = totalMemBytes - freeMemBytes;
    const procMem = process.memoryUsage();

    const dbStart = performance.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbLatencyMs = Number((performance.now() - dbStart).toFixed(2));

    let dbSizeMb = 0;
    let dbEngine = 'PostgreSQL';
    try {
      const sizeRes: any = await prisma.$queryRaw`SELECT pg_database_size(current_database())::bigint AS size`;
      if (Array.isArray(sizeRes) && sizeRes[0]?.size) {
        dbSizeMb = Number((Number(sizeRes[0].size) / (1024 * 1024)).toFixed(2));
      }
    } catch {
      dbEngine = 'SQLite';
    }

    const [
      usersCount,
      vendorsCount,
      dispatchesCount,
      rfqsCount,
      quotesCount,
      ordersCount,
      reviewsCount,
      categoriesCount
    ] = await Promise.all([
      prisma.user.count(),
      prisma.vendorProfile.count(),
      prisma.dispatchBooking.count(),
      prisma.quotationRequest.count(),
      prisma.vendorQuote.count(),
      prisma.commerceOrder.count(),
      prisma.review.count(),
      prisma.serviceCategory.count()
    ]);

    const redisStats = await getRedisStats();

    let disk = { totalGb: 0, usedGb: 0, freeGb: 0, usedPct: 0 };
    try {
      if (process.platform !== 'win32') {
        const out = execSync('df -k / | tail -n 1', { encoding: 'utf8' }).trim().split(/\s+/);
        const totalKb = parseInt(out[1], 10) || 0;
        const usedKb = parseInt(out[2], 10) || 0;
        const availKb = parseInt(out[3], 10) || 0;
        disk = {
          totalGb: Number((totalKb / (1024 * 1024)).toFixed(1)),
          usedGb: Number((usedKb / (1024 * 1024)).toFixed(1)),
          freeGb: Number((availKb / (1024 * 1024)).toFixed(1)),
          usedPct: totalKb > 0 ? Math.round((usedKb / totalKb) * 100) : 0
        };
      }
    } catch {}

    return res.json({
      success: true,
      core: {
        status: 'HEALTHY',
        cpu: {
          cores: cpus.length,
          model: cpus[0]?.model || 'Oracle Ampere ARM64',
          load1m: Number(loadAvg[0].toFixed(2)),
          loadPct: Math.min(100, Math.round((loadAvg[0] / Math.max(1, cpus.length)) * 100)),
          eventLoopLagMs: telemetry.eventLoopLagMs
        },
        memory: {
          totalGb: Number((totalMemBytes / (1024 ** 3)).toFixed(2)),
          usedGb: Number((usedMemBytes / (1024 ** 3)).toFixed(2)),
          freeGb: Number((freeMemBytes / (1024 ** 3)).toFixed(2)),
          usedPct: Math.round((usedMemBytes / totalMemBytes) * 100),
          v8HeapMb: Number((procMem.heapUsed / (1024 * 1024)).toFixed(1)),
          rssMb: Number((procMem.rss / (1024 * 1024)).toFixed(1))
        },
        database: {
          engine: dbEngine,
          latencyMs: dbLatencyMs,
          sizeMb: dbSizeMb,
          tables: {
            users: usersCount,
            vendors: vendorsCount,
            dispatches: dispatchesCount,
            rfqs: rfqsCount,
            quotes: quotesCount,
            orders: ordersCount,
            reviews: reviewsCount,
            categories: categoriesCount
          }
        },
        redis: {
          cacheMode: getCacheMode(),
          socketMode: getSocketMode(),
          connected: redisStats.connected,
          latencyMs: redisStats.latencyMs,
          keysCount: redisStats.keysCount,
          socketClients: getConnectedSocketCount()
        },
        disk,
        traffic: {
          totalRequests: telemetry.totalRequests,
          requestsLastMinute: telemetry.requestsLastMinute,
          uptimeSeconds: telemetry.uptimeSeconds,
          pid: process.pid,
          nodeVersion: process.version,
          arch: process.arch,
          platform: process.platform
        }
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
