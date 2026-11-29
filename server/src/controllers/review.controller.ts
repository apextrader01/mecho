import { Request, Response } from 'express';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { Role } from '../types';

/**
 * Helper: Recalculate vendor's average rating and reviewCount from real verified reviews.
 */
async function recalculateVendorRating(vendorId: string) {
  const agg = await prisma.review.aggregate({
    where: { vendorId },
    _avg: { rating: true },
    _count: { id: true }
  });
  await prisma.vendorProfile.update({
    where: { id: vendorId },
    data: {
      rating: agg._avg.rating ? Number(agg._avg.rating.toFixed(1)) : 5.0,
      reviewCount: agg._count.id
    }
  });
}

/**
 * POST /api/reviews
 * Strict Verified-Purchase / Verified-Booking Review creation.
 * Only customers who actually completed the Dispatch, RFQ, CommerceOrder, or Subscription
 * with that vendor can submit a review (with optional photos).
 */
export async function createVerifiedReview(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required to submit a review' });
    }

    const { targetType, targetId, rating, comment, photoUrls } = req.body;
    const numericRating = parseInt(rating, 10);

    if (!targetType || !targetId || isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        error: 'targetType, targetId, and a rating between 1 and 5 are required'
      });
    }

    const cleanPhotos: string[] = Array.isArray(photoUrls)
      ? photoUrls.filter((u: any) => typeof u === 'string' && u.trim().length > 0).slice(0, 3)
      : [];

    let vendorId: string | null = null;
    let serviceName: string = 'ShortEdge Service';
    const relationData: any = {};

    if (targetType === 'DISPATCH') {
      const dispatch = await prisma.dispatchBooking.findUnique({
        where: { id: targetId },
        include: { category: true, review: true }
      });
      if (!dispatch) {
        return res.status(404).json({ success: false, error: 'Booking not found' });
      }
      if (dispatch.customerId !== req.user.userId) {
        return res.status(403).json({ success: false, error: 'Only the customer who booked this service can review it' });
      }
      if (dispatch.status !== 'COMPLETED') {
        return res.status(403).json({ success: false, error: 'You can only review after the service is completed' });
      }
      if (!dispatch.vendorId) {
        return res.status(400).json({ success: false, error: 'No partner was assigned to this booking' });
      }
      if (dispatch.review) {
        return res.status(409).json({ success: false, error: 'You have already reviewed this booking' });
      }
      vendorId = dispatch.vendorId;
      serviceName = dispatch.category?.name || 'On-Demand Service';
      relationData.dispatchId = dispatch.id;
    } else if (targetType === 'RFQ') {
      const rfq = await prisma.quotationRequest.findUnique({
        where: { id: targetId },
        include: {
          category: true,
          review: true,
          quotes: { where: { status: 'ACCEPTED' }, take: 1 }
        }
      });
      if (!rfq) {
        return res.status(404).json({ success: false, error: 'Quote request not found' });
      }
      if (rfq.customerId !== req.user.userId) {
        return res.status(403).json({ success: false, error: 'Only the customer who placed this request can review it' });
      }
      if (!['ACCEPTED', 'COMPLETED'].includes(rfq.status)) {
        return res.status(403).json({ success: false, error: 'You can only review after accepting/completing a quote' });
      }
      const acceptedQuote = rfq.quotes[0];
      if (!acceptedQuote) {
        return res.status(400).json({ success: false, error: 'No accepted vendor quote found for this request' });
      }
      if (rfq.review) {
        return res.status(409).json({ success: false, error: 'You have already reviewed this service' });
      }
      vendorId = acceptedQuote.vendorId;
      serviceName = rfq.category?.name || rfq.title;
      relationData.rfqId = rfq.id;
    } else if (targetType === 'ORDER') {
      const order = await prisma.commerceOrder.findUnique({
        where: { id: targetId },
        include: { review: true }
      });
      if (!order) {
        return res.status(404).json({ success: false, error: 'Order not found' });
      }
      if (order.customerId !== req.user.userId) {
        return res.status(403).json({ success: false, error: 'Only the buyer can review this order' });
      }
      if (order.status !== 'DELIVERED') {
        return res.status(403).json({ success: false, error: 'You can only review after the order is delivered' });
      }
      if (order.review) {
        return res.status(409).json({ success: false, error: 'You have already reviewed this order' });
      }
      vendorId = order.vendorId;
      serviceName = `Order #${order.orderNumber}`;
      relationData.orderId = order.id;
    } else if (targetType === 'SUBSCRIPTION') {
      const sub = await prisma.subscription.findUnique({
        where: { id: targetId },
        include: { product: true, review: true }
      });
      if (!sub) {
        return res.status(404).json({ success: false, error: 'Subscription not found' });
      }
      if (sub.customerId !== req.user.userId) {
        return res.status(403).json({ success: false, error: 'Only the subscriber can review this plan' });
      }
      if (sub.review) {
        return res.status(409).json({ success: false, error: 'You have already reviewed this subscription' });
      }
      vendorId = sub.vendorId;
      serviceName = sub.product?.name || 'Daily Subscription';
      relationData.subscriptionId = sub.id;
    } else {
      return res.status(400).json({ success: false, error: 'Invalid targetType' });
    }

    const review = await prisma.review.create({
      data: {
        customerId: req.user.userId,
        vendorId,
        serviceName,
        rating: numericRating,
        comment: comment ? String(comment).trim() : null,
        photoUrls: cleanPhotos.length > 0 ? JSON.stringify(cleanPhotos) : null,
        ...relationData
      },
      include: {
        customer: { select: { id: true, name: true } },
        vendor: { select: { id: true, businessName: true } }
      }
    });

    await recalculateVendorRating(vendorId);

    return res.status(201).json({
      success: true,
      message: 'Verified review published!',
      review: {
        ...review,
        photoUrls: cleanPhotos
      }
    });
  } catch (error: any) {
    console.error('Create review error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}

/**
 * GET /api/reviews/vendor/:vendorId
 * Returns all verified reviews (with photos) for a given vendor.
 */
export async function getVendorReviews(req: Request, res: Response) {
  try {
    const { vendorId } = req.params;
    const reviews = await prisma.review.findMany({
      where: { vendorId },
      include: {
        customer: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json({
      success: true,
      reviews: reviews.map((r) => ({
        ...r,
        photoUrls: r.photoUrls ? JSON.parse(r.photoUrls) : [],
        verifiedPurchase: true
      }))
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

/**
 * GET /api/reviews/public
 * Returns recent verified reviews across ShortEdge (for social proof & gallery).
 */
export async function getPublicReviews(req: Request, res: Response) {
  try {
    const reviews = await prisma.review.findMany({
      take: 20,
      include: {
        customer: { select: { id: true, name: true } },
        vendor: { select: { id: true, businessName: true, kycStatus: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json({
      success: true,
      reviews: reviews.map((r) => ({
        ...r,
        photoUrls: r.photoUrls ? JSON.parse(r.photoUrls) : [],
        verifiedPurchase: true
      }))
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
