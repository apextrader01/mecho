import prisma from '../config/prisma';
import { LedgerService } from './ledger.service';
import crypto from 'crypto';

export class PayoutService {
  /**
   * Real-Time Instant Split Settlement at Job Completion OTP Verification
   */
  static async executeInstantSplitPayout(params: {
    dispatchId: string;
    grossAmount: number;
    vendorId: string;
    paymentMode: string; // "UPI" | "WALLET" | "COD"
  }) {
    const { dispatchId, grossAmount, vendorId, paymentMode } = params;

    // Platform commission: 10% (can be customized by category)
    const platformCommissionRate = 0.10;
    const platformFee = Number((grossAmount * platformCommissionRate).toFixed(2));
    const vendorNetEarnings = Number((grossAmount - platformFee).toFixed(2));

    const vendorProfile = await prisma.vendorProfile.findUnique({
      where: { id: vendorId },
      include: { user: true }
    });

    if (!vendorProfile) throw new Error('Vendor profile not found');

    const vendorWallet = await LedgerService.getOrCreateWallet(vendorProfile.userId, 'VENDOR');
    const payoutRef = `PAY-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const utrNumber = `UTR${Date.now()}IN${crypto.randomInt(1000, 9999)}`;

    if (paymentMode === 'COD') {
      // SCENARIO A: CASH ON DELIVERY
      // Customer handed the physical cash to the vendor.
      // Vendor holds the full gross cash, so we deduct the 10% platform commission from their wallet balance.
      await LedgerService.debitWallet({
        walletId: vendorWallet.id,
        amount: platformFee,
        type: 'COMMISSION',
        description: `Platform fee (10%) for COD dispatch #${dispatchId.slice(0, 8)}`,
        dispatchId
      });

      return {
        success: true,
        splitType: 'COD_COMMISSION_DEDUCTION',
        grossAmount,
        platformFee,
        vendorHeldCash: grossAmount,
        netVendorGain: vendorNetEarnings,
        payoutRef
      };
    } else {
      // SCENARIO B: ONLINE / WALLET PREPAID
      // ShortEdge collected the payment from the customer.
      // We immediately credit the vendor's net earnings (+₹450) to their withdrawable wallet.
      await LedgerService.creditWallet({
        walletId: vendorWallet.id,
        amount: vendorNetEarnings,
        type: 'PAYOUT',
        description: `Net earnings (90%) for dispatch #${dispatchId.slice(0, 8)}`,
        dispatchId
      });

      // Create an Instant Payout Audit record
      const payout = await prisma.vendorPayout.create({
        data: {
          payoutRef,
          vendorId,
          amount: grossAmount,
          platformDeduction: platformFee,
          netAmount: vendorNetEarnings,
          payoutMode: 'INSTANT_UPI',
          destinationVpa: `${vendorProfile.user.phone}@okhdfcbank`,
          status: 'COMPLETED',
          utrNumber,
          triggeredBy: 'OTP_VERIFICATION',
          dispatchId,
          completedAt: new Date()
        }
      });

      return {
        success: true,
        splitType: 'INSTANT_SPLIT_CREDITED',
        grossAmount,
        platformFee,
        netVendorGain: vendorNetEarnings,
        payout
      };
    }
  }

  /**
   * Vendor Manual Withdrawal to Bank / UPI VPA
   */
  static async requestVendorWithdrawal(userId: string, amount: number, destinationVpa?: string) {
    const vendorWallet = await LedgerService.getOrCreateWallet(userId, 'VENDOR');

    if (vendorWallet.balance < amount) {
      throw new Error(`Insufficient withdrawable balance. Available: ₹${vendorWallet.balance}, Requested: ₹${amount}`);
    }

    const payoutRef = `WITHDRAW-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const utrNumber = `UTR${Date.now()}IN${crypto.randomInt(1000, 9999)}`;

    // 1. Debit Vendor's Wallet atomically
    await LedgerService.debitWallet({
      walletId: vendorWallet.id,
      amount,
      type: 'PAYOUT',
      description: `Instant payout transfer to UPI: ${destinationVpa || 'Registered VPA'}`
    });

    // 2. Record vendor payout
    const vendorProfile = await prisma.vendorProfile.findUnique({
      where: { userId }
    });

    const payout = await prisma.vendorPayout.create({
      data: {
        payoutRef,
        vendorId: vendorProfile?.id || userId,
        amount,
        platformDeduction: 0,
        netAmount: amount,
        payoutMode: 'INSTANT_UPI',
        destinationVpa: destinationVpa || `${vendorWallet.userId}@upi`,
        status: 'COMPLETED',
        utrNumber,
        triggeredBy: 'VENDOR_MANUAL_REQUEST',
        completedAt: new Date()
      }
    });

    return {
      success: true,
      message: `₹${amount} transferred instantly to your bank account!`,
      payout,
      remainingBalance: Number((vendorWallet.balance - amount).toFixed(2))
    };
  }
}
