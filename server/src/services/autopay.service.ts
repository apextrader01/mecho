import prisma from '../config/prisma';
import { LedgerService } from './ledger.service';
import crypto from 'crypto';

export class AutoPayService {
  /**
   * Authorize a new UPI AutoPay recurring mandate (e.g. up to ₹5,000 per RBI mandate)
   */
  static async registerMandate(userId: string, vpa: string, maxAmount = 5000.0, provider = 'RAZORPAY') {
    const mandateNumber = `MND-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const umrn = `UMRN${Date.now()}IN${crypto.randomInt(100, 999)}`;

    const mandate = await prisma.recurringMandate.create({
      data: {
        mandateNumber,
        userId,
        provider,
        gatewayMandateId: `${provider.toLowerCase()}_sub_${Date.now()}`,
        umrn,
        vpa,
        maxAmount,
        frequency: 'AS_PRESENTED',
        status: 'ACTIVE',
        purpose: 'DAILY_SUBSCRIPTIONS_AND_AUTORELOAD',
        authorizedAt: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1-year mandate
      }
    });

    // Link mandate to user's wallet for auto-reload
    const wallet = await LedgerService.getOrCreateWallet(userId, 'CUSTOMER');
    await prisma.wallet.update({
      where: { id: wallet.id },
      data: {
        autoReloadEnabled: true,
        activeMandateId: mandate.id,
        lowBalanceThreshold: 150.0,
        autoReloadAmount: 500.0
      }
    });

    return mandate;
  }

  /**
   * Execute AutoPay deduction for an active subscription delivery (e.g. morning water/milk)
   */
  static async executeSubscriptionCharge(subscriptionId: string, amount: number) {
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: { customer: true, product: true }
    });

    if (!subscription) throw new Error('Subscription not found');

    const customerWallet = await LedgerService.getOrCreateWallet(subscription.customerId, 'CUSTOMER');

    // 1. Check if wallet has sufficient balance
    if (customerWallet.balance >= amount) {
      return LedgerService.debitWallet({
        walletId: customerWallet.id,
        amount,
        type: 'PAYMENT',
        description: `AutoPay: Daily ${subscription.product.name} subscription delivery`,
        orderId: subscription.id
      });
    }

    // 2. If wallet balance is insufficient, check for active UPI AutoPay mandate
    const activeMandate = await prisma.recurringMandate.findFirst({
      where: {
        userId: subscription.customerId,
        status: 'ACTIVE'
      }
    });

    if (activeMandate) {
      // Auto-reload wallet first via mandate
      const reloadAmount = Math.max(500.0, amount);
      await LedgerService.creditWallet({
        walletId: customerWallet.id,
        amount: reloadAmount,
        type: 'DEPOSIT',
        description: `UPI AutoPay: Auto-reload ₹${reloadAmount} via mandate ${activeMandate.mandateNumber}`,
        gatewayPaymentId: activeMandate.gatewayMandateId || undefined
      });

      // Now deduct the subscription cost
      return LedgerService.debitWallet({
        walletId: customerWallet.id,
        amount,
        type: 'PAYMENT',
        description: `AutoPay: Daily ${subscription.product.name} delivery`,
        orderId: subscription.id
      });
    }

    throw new Error('Insufficient wallet balance and no active AutoPay mandate found');
  }

  /**
   * Batch Worker: Processes all morning deliveries for active subscriptions
   */
  static async processMorningSubscriptionBatch() {
    const activeSubscriptions = await prisma.subscription.findMany({
      where: { status: 'ACTIVE' },
      include: { product: true }
    });

    const results: any[] = [];
    for (const sub of activeSubscriptions) {
      const deliveryCost = sub.product.price * sub.quantityPerDelivery;
      try {
        const res = await this.executeSubscriptionCharge(sub.id, deliveryCost);
        results.push({ subscriptionId: sub.id, success: true, amount: deliveryCost });
      } catch (err: any) {
        results.push({ subscriptionId: sub.id, success: false, error: err.message });
      }
    }

    return {
      totalProcessed: activeSubscriptions.length,
      successCount: results.filter(r => r.success).length,
      failureCount: results.filter(r => !r.success).length,
      results
    };
  }
}
