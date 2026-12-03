const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

process.env.NODE_ENV = 'production';
process.env.JWT_SECRET = 'test_production_jwt_secret_for_verification_only_12345';

const { generate4DigitOtp } = require('../dist/services/otp');
const { signToken, verifyToken } = require('../dist/utils/jwt');
const { SmsService } = require('../dist/services/sms');
const { Role } = require('../dist/types');

test('generate4DigitOtp produces valid 4-digit random numeric strings', () => {
  const seen = new Set();
  for (let i = 0; i < 20; i += 1) {
    const otp = generate4DigitOtp();
    assert.match(otp, /^[1-9][0-9]{3}$/);
    seen.add(otp);
  }
  assert.ok(seen.size > 1, 'OTP generator should not return a fixed constant');
});

test('JWT signToken and verifyToken round-trip and reject tampered tokens', () => {
  const token = signToken({
    userId: 'user-123',
    role: Role.USER,
    phone: '+919876543210',
    email: 'test@shortedge.in'
  });

  const decoded = verifyToken(token);
  assert.equal(decoded.userId, 'user-123');
  assert.equal(decoded.role, Role.USER);

  const tampered = `${token.slice(0, -4)}xxxx`;
  assert.throws(() => verifyToken(tampered));
});

test('SmsService.isConfigured accurately checks provider env vars', () => {
  const prevProvider = process.env.SMS_PROVIDER;
  delete process.env.SMS_PROVIDER;
  assert.equal(SmsService.isConfigured(), false);

  process.env.SMS_PROVIDER = 'FAST2SMS';
  delete process.env.FAST2SMS_API_KEY;
  assert.equal(SmsService.isConfigured(), false);

  process.env.FAST2SMS_API_KEY = 'dummy_key';
  assert.equal(SmsService.isConfigured(), true);

  if (prevProvider) process.env.SMS_PROVIDER = prevProvider;
  else delete process.env.SMS_PROVIDER;
  delete process.env.FAST2SMS_API_KEY;
});

test('GatewayRouterService rejects mock payment verification in production by default', async () => {
  const prisma = require('../dist/config/prisma').default;
  const origFindUnique = prisma.paymentGatewayConfig.findUnique;
  prisma.paymentGatewayConfig.findUnique = async () => ({
    provider: 'RAZORPAY',
    apiSecret: null
  });

  delete process.env.RAZORPAY_KEY_SECRET;
  delete process.env.ALLOW_MOCK_PAYMENTS;

  const { GatewayRouterService } = require('../dist/services/gateway-router.service');

  await assert.rejects(
    () =>
      GatewayRouterService.verifyPaymentSignature({
        provider: 'RAZORPAY',
        orderId: 'order_123',
        paymentId: 'pay_123',
        signature: 'MOCK_SIG_abcdef12'
      }),
    /Payment gateway secret is not configured/
  );

  // Verify real HMAC-SHA256 succeeds when secret is present
  const testSecret = 'rzp_live_secret_test';
  prisma.paymentGatewayConfig.findUnique = async () => ({
    provider: 'RAZORPAY',
    apiSecret: testSecret
  });
  const validSig = crypto.createHmac('sha256', testSecret).update('order_123|pay_123').digest('hex');

  const res = await GatewayRouterService.verifyPaymentSignature({
    provider: 'RAZORPAY',
    orderId: 'order_123',
    paymentId: 'pay_123',
    signature: validSig
  });
  assert.deepEqual(res, { verified: true, live: true });

  await assert.rejects(
    () =>
      GatewayRouterService.verifyPaymentSignature({
        provider: 'RAZORPAY',
        orderId: 'order_123',
        paymentId: 'pay_123',
        signature: 'bad_signature'
      }),
    /Invalid Razorpay signature/
  );

  prisma.paymentGatewayConfig.findUnique = origFindUnique;
});
