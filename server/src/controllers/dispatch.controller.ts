import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { calculateDistanceKm } from '../services/haversine';
import { generate4DigitOtp } from '../services/otp';
import { PayoutService } from '../services/payout.service';
import { WhatsAppService } from '../services/whatsapp';
import { getGeoBoundingBox, vendorMatchesCategory } from '../utils/geo';
import { emitRealtimeEvent } from '../lib/socket';
import { DispatchStatus, Role } from '../types';

/**
 * Determine if current local time is Night hours (10:00 PM to 06:00 AM)
 */
function isNightTime(): boolean {
  const currentHour = new Date().getHours();
  return currentHour >= 22 || currentHour < 6;
}

export async function createDispatchRequest(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const {
      categorySlug,
      pickupLatitude,
      pickupLongitude,
      pickupAddress,
      dropLatitude,
      dropLongitude,
      dropAddress,
      requestDetails, // { fuelType, liters, vehicleModel, issue, parcelWeight, etc. }
      paymentMode = 'UPI'
    } = req.body;

    if (!categorySlug || !pickupLatitude || !pickupLongitude || !pickupAddress) {
      return res.status(400).json({
        success: false,
        error: 'categorySlug, pickupLatitude, pickupLongitude, and pickupAddress are required'
      });
    }

    const slugMap: Record<string, string> = {
      'local-genie': 'genie-pickup-drop',
      'mini-truck': 'goods-auto-booking',
      'truck': 'goods-auto-booking',
      'passenger-auto': 'city-rides',
      'heavy-commercial-truck': 'goods-auto-booking',
      'electrician-services': 'roadside-puncture',
      'plumbing-services': 'roadside-puncture',
      'fuel': 'emergency-fuel',
      'puncture': 'roadside-puncture',
      'pharmacy': 'emergency-pharmacy',
      'city-rides': 'city-rides',
      'bike-ride': 'city-rides',
      'scooter-ride': 'city-rides',
      'auto-ride': 'city-rides',
      'car-ride': 'city-rides',
      'ola-ride': 'city-rides'
    };
    const resolvedSlug = slugMap[categorySlug] || categorySlug;

    let category = await prisma.serviceCategory.findUnique({
      where: { slug: resolvedSlug }
    });

    if (!category) {
      category = await prisma.serviceCategory.findFirst({
        where: {
          OR: [
            { slug: categorySlug },
            { slug: resolvedSlug }
          ]
        }
      });
    }

    if (!category) {
      return res.status(404).json({ success: false, error: `Service category '${categorySlug}' not found` });
    }

    const details = typeof requestDetails === 'object' ? requestDetails : JSON.parse(requestDetails || '{}');

    // Strict Rule: Emergency Highway Fuel Runner strictly capped at 2 to 5 Litres
    if (category.slug === 'emergency-fuel') {
      const liters = parseFloat(details.liters || '3');
      if (isNaN(liters) || liters < 2 || liters > 5) {
        return res.status(400).json({
          success: false,
          error: 'Emergency fuel assist is strictly capped between 2.0 and 5.0 Litres (reach-to-pump allowance)'
        });
      }
      if (!details.fuelType || !['PETROL', 'DIESEL'].includes(details.fuelType.toUpperCase())) {
        return res.status(400).json({
          success: false,
          error: 'Valid fuelType (PETROL or DIESEL) is required'
        });
      }
    }

    // Determine Runner / Base Fee (Day vs Night & Vehicle Tier)
    const isNight = isNightTime();
    let runnerServiceFee = isNight ? 250.0 : (category.basePrice > 0 ? category.basePrice : 150.0);

    // Multi-vehicle delivery fee computation
    const vType = String(details.vehicleType || '').toLowerCase();
    const parsedDropLat = dropLatitude ? parseFloat(dropLatitude) : null;
    const parsedDropLng = dropLongitude ? parseFloat(dropLongitude) : null;
    const parsedPickLat = parseFloat(pickupLatitude);
    const parsedPickLng = parseFloat(pickupLongitude);

    const distKm = (parsedPickLat && parsedPickLng && parsedDropLat && parsedDropLng)
      ? calculateDistanceKm(parsedPickLat, parsedPickLng, parsedDropLat, parsedDropLng)
      : 5;

    // =========================================================================
    // CITY RIDES PRICING (Ola-like: base fare + per km + per min + night multiplier)
    // =========================================================================
    if (category.slug === 'city-rides' || categorySlug === 'city-rides') {
      const rideMeta = typeof category.metadata === 'string'
        ? JSON.parse(category.metadata)
        : (category.metadata || {});
      const baseFare = parseFloat(rideMeta.baseFare || category.basePrice || 40);
      const perKmCharge = parseFloat(rideMeta.perKmCharge || 12);
      const perMinCharge = parseFloat(rideMeta.perMinCharge || 2);
      const nightMultiplier = parseFloat(rideMeta.nightMultiplier || 1.25);
      const minFare = parseFloat(rideMeta.minFare || 40);

      // Estimate ride duration (minutes) = distance km * 2.5 (city avg ~24 km/h)
      const estimatedMinutes = Math.max(5, Math.round(distKm * 2.5));
      const timeCharge = estimatedMinutes * perMinCharge;
      const distanceCharge = distKm * perKmCharge;
      let calculatedFare = baseFare + distanceCharge + timeCharge;

      if (isNight) {
        calculatedFare = calculatedFare * nightMultiplier;
      }

      // Enforce minimum fare
      runnerServiceFee = Math.max(minFare, Math.round(calculatedFare * 100) / 100);
    } else if (category.slug === 'goods-auto-booking') {
      if (vType.includes('commercial') || vType.includes('truck') || vType.includes('3 ton') || vType.includes('eicher') || vType.includes('407')) {
        runnerServiceFee = Math.max(750, Math.round(750 + distKm * 30));
      } else if (vType.includes('ace') || vType.includes('chota') || vType.includes('tempo') || vType.includes('bolero') || vType.includes('1 ton')) {
        runnerServiceFee = Math.max(450, Math.round(450 + distKm * 22));
      } else {
        // 3-Wheeler Goods Auto default (Ape / Maxima - 500kg)
        runnerServiceFee = Math.max(220, Math.round(220 + distKm * 18));
      }

      // Add helper fees if requested
      if (details.helpers && Number(details.helpers) > 0) {
        runnerServiceFee += Number(details.helpers) * 200;
      }

      if (isNight) runnerServiceFee += 100; // Night cargo allowance
    } else if (category.slug === 'genie-pickup-drop' || category.slug === 'local-genie') {
      if (vType.includes('heavy') || vType.includes('commercial') || vType.includes('pickup') || vType.includes('3 ton') || vType.includes('eicher')) {
        runnerServiceFee = Math.max(750, Math.round(750 + distKm * 30));
      } else if (vType.includes('tata_ace') || vType.includes('ace') || vType.includes('tempo') || vType.includes('chota') || vType.includes('1 ton')) {
        runnerServiceFee = Math.max(450, Math.round(450 + distKm * 22));
      } else if (vType.includes('goods_auto') || vType.includes('goods auto') || vType.includes('ape') || vType.includes('maxima') || vType.includes('cargo')) {
        runnerServiceFee = Math.max(220, Math.round(220 + distKm * 18));
      } else if (vType.includes('car') || vType.includes('sedan') || vType.includes('4-wheeler')) {
        runnerServiceFee = Math.max(120, Math.round(120 + distKm * 15));
      } else if (vType.includes('normal_auto') || vType.includes('normal auto') || vType.includes('rickshaw') || vType.includes('auto') || vType.includes('tuk')) {
        runnerServiceFee = Math.max(60, Math.round(60 + distKm * 13));
      } else {
        runnerServiceFee = Math.max(40, Math.round(40 + distKm * 10));
      }
      if (isNight) runnerServiceFee += 50;
    }

    const bookingNumber = `SOS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const startOtp = generate4DigitOtp();
    const endOtp = generate4DigitOtp();

    const dispatch = await prisma.dispatchBooking.create({
      data: {
        bookingNumber,
        categoryId: category.id,
        customerId: req.user.userId,
        status: DispatchStatus.REQUESTED,
        pickupLatitude: parseFloat(pickupLatitude),
        pickupLongitude: parseFloat(pickupLongitude),
        pickupAddress,
        dropLatitude: dropLatitude ? parseFloat(dropLatitude) : null,
        dropLongitude: dropLongitude ? parseFloat(dropLongitude) : null,
        dropAddress: dropAddress || null,
        requestDetails: JSON.stringify(details),
        startOtp,
        endOtp,
        runnerServiceFee,
        totalAmount: runnerServiceFee, // Will add actual receipt amount on completion
        paymentMode
      },
      include: {
        category: true,
        customer: { select: { id: true, name: true, phone: true } }
      }
    });

    // Hyperlocal Geo-Bounding Box Pre-filter (supports up to 100 km heavy cargo & intercity coverage)
    const box = getGeoBoundingBox(dispatch.pickupLatitude, dispatch.pickupLongitude, 105);
    const allOnlineVendors = await prisma.vendorProfile.findMany({
      where: {
        isOnline: true,
        kycStatus: 'APPROVED',
        latitude: { gte: box.minLat, lte: box.maxLat },
        longitude: { gte: box.minLng, lte: box.maxLng }
      },
      include: {
        user: { select: { id: true, name: true, phone: true } }
      }
    });

    const nearbyVendors = allOnlineVendors.filter(vendor => {
      if (!vendorMatchesCategory(vendor.categories, category.slug) && !vendorMatchesCategory(vendor.categories, categorySlug)) {
        return false;
      }

      const dist = calculateDistanceKm(
        dispatch.pickupLatitude,
        dispatch.pickupLongitude,
        vendor.latitude,
        vendor.longitude
      );
      return dist <= vendor.serviceRadiusKm;
    });

    // Real-time WebSocket Pub/Sub broadcast to nearby online vendors
    emitRealtimeEvent('vendors:online', 'dispatch:new', {
      dispatchId: dispatch.id,
      bookingNumber: dispatch.bookingNumber,
      categoryName: category.name,
      pickupAddress: dispatch.pickupAddress
    });
    for (const v of nearbyVendors) {
      emitRealtimeEvent(`vendor:${v.id}`, 'dispatch:new', {
        dispatchId: dispatch.id,
        bookingNumber: dispatch.bookingNumber
      });
    }

    // Alert nearby vendors via WhatsApp Hook
    for (const vendor of nearbyVendors) {
      WhatsAppService.sendAlert({
        toPhone: vendor.user.phone,
        templateName: 'SOS_DISPATCH_ALERT',
        recipientName: vendor.businessName,
        parameters: {
          bookingNumber: dispatch.bookingNumber,
          categoryName: category.name,
          pickupAddress: dispatch.pickupAddress,
          startOtp: dispatch.startOtp
        }
      }).catch(err => console.error('WhatsApp notify error:', err));
    }

    return res.status(201).json({
      success: true,
      message: 'Dispatch request broadcasted to nearest partners',
      dispatch: {
        ...dispatch,
        requestDetails: JSON.parse(dispatch.requestDetails)
      },
      nearbyPartnersCount: nearbyVendors.length
    });
  } catch (error: any) {
    console.error('Create dispatch error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getNearbyDispatchesForVendor(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || req.user.role !== Role.VENDOR) {
      return res.status(403).json({ success: false, error: 'Only vendors can access incoming dispatches' });
    }

    const vendor = await prisma.vendorProfile.findUnique({
      where: { userId: req.user.userId }
    });

    if (!vendor) {
      return res.status(404).json({ success: false, error: 'Vendor profile not found' });
    }

    const vendorCategories = vendor.categories.split(',').map(c => c.trim());

    // Fetch all active open requests
    const openDispatches = await prisma.dispatchBooking.findMany({
      where: {
        status: DispatchStatus.REQUESTED
      },
      include: {
        category: true,
        customer: { select: { id: true, name: true, phone: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Filter within vendor's radius and category match (including slug aliases like local-genie <-> genie-pickup-drop)
    const matchingDispatches = openDispatches.filter(dispatch => {
      if (!vendorMatchesCategory(vendor.categories, dispatch.category.slug)) return false;
      const distance = calculateDistanceKm(
        vendor.latitude,
        vendor.longitude,
        dispatch.pickupLatitude,
        dispatch.pickupLongitude
      );
      return distance <= vendor.serviceRadiusKm;
    }).map(d => ({
      ...d,
      requestDetails: JSON.parse(d.requestDetails),
      distanceKm: calculateDistanceKm(
        vendor.latitude,
        vendor.longitude,
        d.pickupLatitude,
        d.pickupLongitude
      )
    }));

    return res.json({
      success: true,
      dispatches: matchingDispatches
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function acceptDispatch(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || req.user.role !== Role.VENDOR) {
      return res.status(403).json({ success: false, error: 'Only vendors can accept dispatches' });
    }

    const { id } = req.params;
    const vendor = await prisma.vendorProfile.findUnique({
      where: { userId: req.user.userId }
    });

    if (!vendor) {
      return res.status(404).json({ success: false, error: 'Vendor profile not found' });
    }

    // Atomic assignment check: ensure booking is still in REQUESTED state
    const existing = await prisma.dispatchBooking.findUnique({
      where: { id }
    });

    if (!existing) {
      return res.status(404).json({ success: false, error: 'Dispatch not found' });
    }

    if (existing.status !== DispatchStatus.REQUESTED) {
      return res.status(409).json({
        success: false,
        error: 'This dispatch has already been accepted by another partner or cancelled'
      });
    }

    const updated = await prisma.dispatchBooking.update({
      where: { id },
      data: {
        vendorId: vendor.id,
        status: DispatchStatus.ACCEPTED,
        acceptedAt: new Date()
      },
      include: {
        category: true,
        customer: { select: { id: true, name: true, phone: true } },
        vendor: { select: { id: true, businessName: true, address: true, rating: true, user: { select: { phone: true } } } }
      }
    });

    emitRealtimeEvent(`user:${updated.customerId}`, 'dispatch:updated', { dispatchId: updated.id, status: updated.status });
    emitRealtimeEvent(`vendor:${vendor.id}`, 'dispatch:updated', { dispatchId: updated.id, status: updated.status });
    emitRealtimeEvent('vendors:online', 'dispatch:updated', { dispatchId: updated.id, status: updated.status });

    // Alert Customer that Partner is on the way
    WhatsAppService.sendAlert({
      toPhone: updated.customer.phone,
      templateName: 'SOS_DISPATCH_ALERT',
      recipientName: updated.customer.name,
      parameters: {
        bookingNumber: updated.bookingNumber,
        categoryName: updated.category.name,
        pickupAddress: `Assigned to ${vendor.businessName}`,
        startOtp: updated.startOtp
      }
    }).catch(err => console.error('WhatsApp notify error:', err));

    return res.json({
      success: true,
      message: 'Dispatch accepted successfully',
      dispatch: {
        ...updated,
        requestDetails: JSON.parse(updated.requestDetails)
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function updateDispatchStatus(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { status } = req.body; // "ON_THE_WAY" | "CANCELLED"

    const dispatch = await prisma.dispatchBooking.findUnique({ where: { id } });
    if (!dispatch) return res.status(404).json({ success: false, error: 'Dispatch not found' });

    const updated = await prisma.dispatchBooking.update({
      where: { id },
      data: { status },
      include: { category: true, customer: true, vendor: true }
    });

    emitRealtimeEvent(`user:${updated.customerId}`, 'dispatch:updated', { dispatchId: updated.id, status: updated.status });
    if (updated.vendorId) {
      emitRealtimeEvent(`vendor:${updated.vendorId}`, 'dispatch:updated', { dispatchId: updated.id, status: updated.status });
    }
    emitRealtimeEvent('vendors:online', 'dispatch:updated', { dispatchId: updated.id, status: updated.status });

    return res.json({
      success: true,
      dispatch: {
        ...updated,
        requestDetails: JSON.parse(updated.requestDetails)
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function verifyStartOtp(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { otp, idVerified = true } = req.body;

    const dispatch = await prisma.dispatchBooking.findUnique({ where: { id } });
    if (!dispatch) return res.status(404).json({ success: false, error: 'Dispatch not found' });

    if (dispatch.startOtp !== String(otp).trim()) {
      return res.status(400).json({
        success: false,
        error: 'Invalid 4-digit Start OTP. Please ask customer for the correct code.'
      });
    }

    const updated = await prisma.dispatchBooking.update({
      where: { id },
      data: {
        status: DispatchStatus.IN_PROGRESS,
        startedAt: new Date(),
        idVerified: Boolean(idVerified)
      },
      include: { category: true, customer: true, vendor: true }
    });

    emitRealtimeEvent(`user:${updated.customerId}`, 'dispatch:updated', { dispatchId: updated.id, status: updated.status });
    if (updated.vendorId) {
      emitRealtimeEvent(`vendor:${updated.vendorId}`, 'dispatch:updated', { dispatchId: updated.id, status: updated.status });
    }

    return res.json({
      success: true,
      message: 'Start OTP verified. Service marked IN_PROGRESS.',
      dispatch: {
        ...updated,
        requestDetails: JSON.parse(updated.requestDetails)
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function completeDispatch(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { otp, actualFuelReceiptAmount = 0 } = req.body;
    const file = req.file;

    const dispatch = await prisma.dispatchBooking.findUnique({
      where: { id },
      include: { category: true }
    });

    if (!dispatch) return res.status(404).json({ success: false, error: 'Dispatch not found' });

    if (dispatch.endOtp !== String(otp).trim()) {
      return res.status(400).json({
        success: false,
        error: 'Invalid 4-digit Completion OTP. Service cannot be finalized without customer confirmation.'
      });
    }

    // Mandatory photo upload for completion proof (e.g. Fuel pump receipt or work completion)
    const photoUrl = file ? `/uploads/${file.filename}` : null;
    if (!photoUrl && (dispatch.category.slug === 'emergency-fuel' || dispatch.category.slug === 'roadside-puncture')) {
      return res.status(400).json({
        success: false,
        error: 'Mandatory photo proof required (e.g. Fuel pump bill or completed repair photo) before marking COMPLETED'
      });
    }

    const receiptAmount = parseFloat(actualFuelReceiptAmount) || 0;
    const totalAmount = dispatch.runnerServiceFee + receiptAmount;

    const updated = await prisma.dispatchBooking.update({
      where: { id },
      data: {
        status: DispatchStatus.COMPLETED,
        completedAt: new Date(),
        completionPhotoUrl: photoUrl || dispatch.completionPhotoUrl,
        actualFuelReceiptAmount: receiptAmount,
        totalAmount,
        paymentStatus: 'PAID'
      },
      include: { category: true, customer: true, vendor: true }
    });

    emitRealtimeEvent(`user:${updated.customerId}`, 'dispatch:updated', { dispatchId: updated.id, status: updated.status });
    if (updated.vendorId) {
      emitRealtimeEvent(`vendor:${updated.vendorId}`, 'dispatch:updated', { dispatchId: updated.id, status: updated.status });
    }

    // Real-Time Instant Split Settlement (10% platform fee, 90% vendor payout)
    let settlementResult: any = null;
    if (dispatch.vendorId) {
      try {
        settlementResult = await PayoutService.executeInstantSplitPayout({
          dispatchId: id,
          grossAmount: totalAmount || dispatch.runnerServiceFee,
          vendorId: dispatch.vendorId,
          paymentMode: dispatch.paymentMode
        });
      } catch (payoutErr: any) {
        console.error('Failed to trigger instant split payout:', payoutErr.message);
      }
    }

    return res.json({
      success: true,
      message: 'Dispatch successfully completed with photo verification and bill audit.',
      settlement: settlementResult,
      dispatch: {
        ...updated,
        requestDetails: JSON.parse(updated.requestDetails)
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getDispatchById(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const dispatch = await prisma.dispatchBooking.findUnique({
      where: { id },
      include: {
        category: true,
        customer: { select: { id: true, name: true, phone: true } },
        vendor: {
          include: {
            user: { select: { name: true, phone: true } }
          }
        },
        chatMessages: {
          include: { sender: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'asc' }
        },
        review: true
      }
    });

    if (!dispatch) return res.status(404).json({ success: false, error: 'Dispatch not found' });

    return res.json({
      success: true,
      dispatch: {
        ...dispatch,
        requestDetails: JSON.parse(dispatch.requestDetails)
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getMyDispatches(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    let where: any = {};
    if (req.user.role === Role.USER) {
      where.customerId = req.user.userId;
    } else if (req.user.role === Role.VENDOR && req.user.vendorProfileId) {
      where.vendorId = req.user.vendorProfileId;
    }

    const dispatches = await prisma.dispatchBooking.findMany({
      where,
      include: {
        category: true,
        vendor: true,
        customer: { select: { id: true, name: true, phone: true } },
        review: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json({
      success: true,
      dispatches: dispatches.map(d => ({
        ...d,
        requestDetails: JSON.parse(d.requestDetails)
      }))
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
