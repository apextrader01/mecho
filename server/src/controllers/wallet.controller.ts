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
      take: 50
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
    const allowMock = process.env.ALLOW_MOCK_PAYMENTS === 'true' || process.env.NODE_ENV !== 'production';
    if (!allowMock) {
      return res.status(403).json({
        success: false,
        error: 'Direct wallet top-up is disabled in production. Use /api/wallet/create-order and /api/wallet/verify-payment.'
      });
    }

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

/**
 * Admin: List All Customer Wallets & Search by Phone/Name/ID
 */
export async function getAdminCustomerLedgers(req: AuthenticatedRequest, res: Response) {
  try {
    const search = (req.query.search as string || '').trim();
    const page = parseInt(req.query.page as string || '1');
    const limit = parseInt(req.query.limit as string || '30');
    const skip = (page - 1) * limit;

    const whereClause: any = {
      role: 'USER'
    };

    if (search) {
      whereClause.OR = [
        { id: { contains: search } },
        { phone: { contains: search } },
        { name: { contains: search } },
        { email: { contains: search } }
      ];
    }

    const [totalUsers, users] = await Promise.all([
      prisma.user.count({ where: whereClause }),
      prisma.user.findMany({
        where: whereClause,
        include: {
          wallet: {
            include: {
              _count: {
                select: {
                  transactions: true,
                  ledgerEntries: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      })
    ]);

    const customerLedgers = await Promise.all(
      users.map(async (u) => {
        let wallet: any = u.wallet;
        if (!wallet) {
          wallet = await LedgerService.getOrCreateWallet(u.id, 'CUSTOMER');
        }

        const walletId = wallet.id;
        const lastTxn = await prisma.walletTransaction.findFirst({
          where: { walletId },
          orderBy: { createdAt: 'desc' }
        });

        const stats = await prisma.walletTransaction.groupBy({
          by: ['type'],
          where: { walletId },
          _sum: { amount: true },
          _count: true
        });

        const totalDeposits = stats
          .filter(s => s.type === 'DEPOSIT' || s.type === 'CASHBACK' || s.type === 'REFUND')
          .reduce((acc, curr) => acc + (curr._sum.amount || 0), 0);

        const totalSpends = stats
          .filter(s => s.type === 'PAYMENT')
          .reduce((acc, curr) => acc + (curr._sum.amount || 0), 0);

        return {
          userId: u.id,
          name: u.name,
          phone: u.phone,
          email: u.email,
          createdAt: u.createdAt,
          wallet: {
            id: wallet.id,
            balance: wallet.balance,
            lockedBalance: wallet.lockedBalance,
            currency: wallet.currency,
            status: wallet.status,
            totalTransactions: (wallet as any)._count?.transactions || 0,
            totalDeposits,
            totalSpends,
            lastTransaction: lastTxn ? {
              ref: lastTxn.transactionRef,
              type: lastTxn.type,
              amount: lastTxn.amount,
              description: lastTxn.description,
              createdAt: lastTxn.createdAt
            } : null
          }
        };
      })
    );

    return res.json({
      success: true,
      total: totalUsers,
      page,
      limit,
      totalPages: Math.ceil(totalUsers / limit),
      customers: customerLedgers
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

/**
 * Admin: Get Complete Immutable Ledger for Specific Customer ID
 */
export async function getAdminCustomerLedgerDetail(req: AuthenticatedRequest, res: Response) {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ success: false, error: 'Customer User ID is required' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }

    const wallet = await LedgerService.getOrCreateWallet(userId, 'CUSTOMER');

    // Fetch all transactions for this customer's wallet
    const transactions = await prisma.walletTransaction.findMany({
      where: { walletId: wallet.id },
      orderBy: { createdAt: 'desc' },
      take: 100
    });

    // Fetch raw double-entry ledger entries for mathematical audit
    const ledgerEntries = await prisma.ledgerEntry.findMany({
      where: { walletId: wallet.id },
      orderBy: { createdAt: 'desc' },
      take: 200
    });

    // Calculate customer-specific balance audit
    const userWalletCredits = await prisma.ledgerEntry.aggregate({
      where: {
        walletId: wallet.id,
        accountName: 'USER_WALLET',
        entryType: 'CREDIT'
      },
      _sum: { amount: true }
    });

    const userWalletDebits = await prisma.ledgerEntry.aggregate({
      where: {
        walletId: wallet.id,
        accountName: 'USER_WALLET',
        entryType: 'DEBIT'
      },
      _sum: { amount: true }
    });

    const totalCredits = userWalletCredits._sum.amount || 0;
    const totalDebits = userWalletDebits._sum.amount || 0;
    const mathematicalBalance = Number((totalCredits - totalDebits).toFixed(2));
    const isBalanced = Math.abs(mathematicalBalance - wallet.balance) < 0.01;

    return res.json({
      success: true,
      customer: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        createdAt: user.createdAt
      },
      wallet: {
        id: wallet.id,
        balance: wallet.balance,
        currency: wallet.currency,
        status: wallet.status,
        version: wallet.version,
        updatedAt: wallet.updatedAt
      },
      audit: {
        totalCredits,
        totalDebits,
        mathematicalBalance,
        currentBalance: wallet.balance,
        status: isBalanced ? 'VERIFIED_BALANCED' : 'DISCREPANCY_FLAGGED',
        totalTransactions: transactions.length,
        totalLedgerEntries: ledgerEntries.length
      },
      transactions,
      ledgerEntries
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

/**
 * Admin: Issue Manual Adjustment / Refund to Customer Wallet
 */
export async function adminAdjustCustomerWallet(req: AuthenticatedRequest, res: Response) {
  try {
    const { userId, type, amount, reason } = req.body;
    const adminUser = req.user!;

    if (!userId || !amount || !reason) {
      return res.status(400).json({ success: false, error: 'User ID, amount, and reason are required' });
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ success: false, error: 'Amount must be greater than zero' });
    }

    const wallet = await LedgerService.getOrCreateWallet(userId, 'CUSTOMER');
    let result: any;

    if (type === 'CREDIT') {
      result = await LedgerService.creditWallet({
        walletId: wallet.id,
        amount: numAmount,
        type: 'CASHBACK',
        description: `Admin Credit: ${reason} (Authorized by ${adminUser.phone || adminUser.userId})`,
        idempotencyKey: `ADMIN-CREDIT-${userId}-${Date.now()}`
      });
    } else if (type === 'DEBIT') {
      result = await LedgerService.debitWallet({
        walletId: wallet.id,
        amount: numAmount,
        type: 'PAYMENT',
        description: `Admin Debit Adjustment: ${reason} (Authorized by ${adminUser.phone || adminUser.userId})`,
        idempotencyKey: `ADMIN-DEBIT-${userId}-${Date.now()}`
      });
    } else {
      return res.status(400).json({ success: false, error: 'Type must be CREDIT or DEBIT' });
    }

    return res.json({
      success: true,
      message: `Customer wallet successfully ${type === 'CREDIT' ? 'credited' : 'debited'} with ₹${numAmount}`,
      wallet: result.wallet,
      transaction: result.transaction
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
}
