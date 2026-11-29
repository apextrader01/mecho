import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { LedgerService } from '../services/ledger.service';
import { GatewayRouterService } from '../services/gateway-router.service';
import { AutoPayService } from '../services/autopay.service';
import { PayoutService } from '../services/payout.service';
import { ReconciliationService } from '../services/reconciliation.service';
import prisma from '../config/prisma';

export async function getCustomerWallet(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.userId;
    const wallet = await LedgerService.getOrCreateWallet(userId, 'CUSTOMER');
    
    const recentTransactions = await prisma.walletTransaction.findMany({
      where: { walletId: wallet.id },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    const activeMandate = wallet.activeMandateId
      ? await prisma.recurringMandate.findUnique({ where: { id: wallet.activeMandateId } })
      : null;

    return res.json({
      success: true,
      wallet: {
        id: wallet.id,
        balance: wallet.balance,
        currency: wallet.currency,
        autoReloadEnabled: wallet.autoReloadEnabled,
        lowBalanceThreshold: wallet.lowBalanceThreshold,
        autoReloadAmount: wallet.autoReloadAmount,
        activeMandate: activeMandate ? {
          umrn: activeMandate.umrn,
          maxAmount: activeMandate.maxAmount,
          status: activeMandate.status
        } : null
      },
      transactions: recentTransactions
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function createTopupOrder(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.userId;
    const { amount, gateway } = req.body;

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      return res.status(400).json({ success: false, error: 'Valid top-up amount is required' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const wallet = await LedgerService.getOrCreateWallet(userId, 'CUSTOMER');

    const intent = await GatewayRouterService.createPaymentIntent({
      orderId: `TOPUP-${wallet.id.slice(0, 8)}`,
      amount: numAmount,
      customerId: userId,
      customerName: user?.name,
      customerPhone: user?.phone,
      customerEmail: user?.email || undefined,
      preferredGateway: gateway
    });

    return res.json({
      success: true,
      order: intent
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function verifyTopupPayment(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.userId;
    const { orderId, paymentId, signature, amount, provider = 'RAZORPAY', idempotencyKey } = req.body;

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid payment amount' });
    }

    // 1. Verify Cryptographic HMAC Signature
    await GatewayRouterService.verifyPaymentSignature({
      provider,
      orderId,
      paymentId,
      signature
    });

    // 2. Credit Customer Wallet via Double-Entry Ledger
    const wallet = await LedgerService.getOrCreateWallet(userId, 'CUSTOMER');
    const result = await LedgerService.creditWallet({
      walletId: wallet.id,
      amount: numAmount,
      type: 'DEPOSIT',
      description: `Loaded money via ${provider} (Payment ID: ${paymentId})`,
      idempotencyKey: idempotencyKey || `PAY-${paymentId}`,
      gatewayPaymentId: paymentId
    });

    return res.json({
      success: true,
      message: `₹${numAmount} successfully added to ShortEdge Wallet!`,
      wallet: result.wallet,
      transaction: result.transaction
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
}

export async function topupWallet(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.userId;
    const { amount, idempotencyKey, gateway } = req.body;

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      return res.status(400).json({ success: false, error: 'Valid top-up amount is required' });
    }

    const wallet = await LedgerService.getOrCreateWallet(userId, 'CUSTOMER');
    const intent = await GatewayRouterService.createPaymentIntent({
      orderId: `TOPUP-${wallet.id.slice(0, 8)}`,
      amount: numAmount,
      customerId: userId,
      preferredGateway: gateway
    });

    // In testing/demo mode: automatically credit wallet
    const result = await LedgerService.creditWallet({
      walletId: wallet.id,
      amount: numAmount,
      type: 'DEPOSIT',
      description: `Loaded money via ${intent.providerName}`,
      idempotencyKey: idempotencyKey || `TOPUP-${Date.now()}-${Math.random()}`,
      gatewayPaymentId: intent.gatewayOrderId
    });

    return res.json({
      success: true,
      message: `₹${numAmount} successfully added to your ShortEdge Wallet!`,
      wallet: result.wallet,
      intent
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function payWithWallet(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.userId;
    const { amount, description, orderId, dispatchId, idempotencyKey } = req.body;

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      return res.status(400).json({ success: false, error: 'Valid payment amount is required' });
    }

    const wallet = await LedgerService.getOrCreateWallet(userId, 'CUSTOMER');
    const result = await LedgerService.debitWallet({
      walletId: wallet.id,
      amount: numAmount,
      type: 'PAYMENT',
      description: description || 'Payment for ShortEdge booking',
      orderId,
      dispatchId,
      idempotencyKey
    });

    return res.json({
      success: true,
      message: `1-Tap Wallet payment of ₹${numAmount} successful!`,
      wallet: result.wallet,
      transaction: result.transaction
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
}

export async function setupAutoPayMandate(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.userId;
    const { vpa = 'customer@upi', maxAmount = 5000.0 } = req.body;

    const mandate = await AutoPayService.registerMandate(userId, vpa, parseFloat(maxAmount));

    return res.json({
      success: true,
      message: 'UPI AutoPay mandate authorized successfully! Auto-reload active.',
      mandate
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getVendorWallet(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.userId;
    const wallet = await LedgerService.getOrCreateWallet(userId, 'VENDOR');

    const recentTransactions = await prisma.walletTransaction.findMany({
      where: { walletId: wallet.id },
      orderBy: { createdAt: 'desc' },
      take: 15
    });

    // Calculate today's earnings
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const todayCredits = await prisma.walletTransaction.aggregate({
      where: {
        walletId: wallet.id,
        type: 'PAYOUT',
        createdAt: { gte: startOfToday }
      },
      _sum: { amount: true }
    });

    return res.json({
      success: true,
      wallet: {
        id: wallet.id,
        balance: wallet.balance,
        currency: wallet.currency,
        todayEarnings: todayCredits._sum.amount || 0.0
      },
      transactions: recentTransactions
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function withdrawVendorWallet(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.userId;
    const { amount, destinationVpa } = req.body;

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      return res.status(400).json({ success: false, error: 'Valid withdrawal amount is required' });
    }

    const result = await PayoutService.requestVendorWithdrawal(userId, numAmount, destinationVpa);
    return res.json(result);
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
}

export async function getAdminFinancials(req: AuthenticatedRequest, res: Response) {
  try {
    const gatewayHealth = await GatewayRouterService.getHealthDashboard();
    const auditSummary = await ReconciliationService.runReconciliationAudit();
    const recentAudits = await ReconciliationService.getRecentAudits(5);

    // Total float across user wallets and vendor balances
    const customerFloat = await prisma.wallet.aggregate({
      where: { accountType: 'CUSTOMER' },
      _sum: { balance: true }
    });

    const vendorFloat = await prisma.wallet.aggregate({
      where: { accountType: 'VENDOR' },
      _sum: { balance: true }
    });

    return res.json({
      success: true,
      metrics: {
        customerWalletFloat: customerFloat._sum.balance || 0,
        vendorWithdrawableFloat: vendorFloat._sum.balance || 0,
        totalPlatformFloat: (customerFloat._sum.balance || 0) + (vendorFloat._sum.balance || 0),
        auditStatus: auditSummary.status,
        totalWalletsAudited: auditSummary.totalWalletsAudited
      },
      gatewayHealth,
      auditSummary,
      recentAudits
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function updateAdminGatewaySwitch(req: AuthenticatedRequest, res: Response) {
  try {
    const { provider, isActive, priorityWeight, healthStatus, apiKey, apiSecret, environment } = req.body;
    if (!provider) return res.status(400).json({ success: false, error: 'Gateway provider is required' });

    const updated = await GatewayRouterService.updateGatewayConfig(provider, {
      isActive,
      priorityWeight: priorityWeight !== undefined ? parseInt(priorityWeight) : undefined,
      healthStatus,
      apiKey: apiKey !== undefined ? apiKey.trim() : undefined,
      apiSecret: apiSecret !== undefined ? apiSecret.trim() : undefined,
      environment
    });

    return res.json({
      success: true,
      message: `Gateway ${provider} configuration updated successfully!`,
      gateway: updated
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
