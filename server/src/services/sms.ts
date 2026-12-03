/**
 * Modular SMS OTP Delivery Service
 * Supports MSG91, Twilio, Fast2SMS, or generic HTTP Webhook.
 */
export interface SmsSendResult {
  sent: boolean;
  provider: string;
  configured: boolean;
  error?: string;
}

export class SmsService {
  static isConfigured(): boolean {
    const provider = (process.env.SMS_PROVIDER || '').toUpperCase();
    if (provider === 'TWILIO') {
      return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER);
    }
    if (provider === 'MSG91') {
      return Boolean(process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID);
    }
    if (provider === 'FAST2SMS') {
      return Boolean(process.env.FAST2SMS_API_KEY);
    }
    if (provider === 'WEBHOOK') {
      return Boolean(process.env.SMS_WEBHOOK_URL);
    }
    return false;
  }

  static async sendOtp(phone: string, otp: string, messageBody: string): Promise<SmsSendResult> {
    const provider = (process.env.SMS_PROVIDER || '').toUpperCase();

    if (!this.isConfigured()) {
      return { sent: false, provider: 'NONE', configured: false };
    }

    try {
      if (provider === 'TWILIO') {
        const sid = process.env.TWILIO_ACCOUNT_SID!;
        const token = process.env.TWILIO_AUTH_TOKEN!;
        const from = process.env.TWILIO_FROM_NUMBER!;
        const auth = Buffer.from(`${sid}:${token}`).toString('base64');
        const body = new URLSearchParams({ To: phone, From: from, Body: messageBody });

        const resp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
          method: 'POST',
          headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString()
        });
        if (!resp.ok) {
          return { sent: false, provider, configured: true, error: await resp.text() };
        }
        return { sent: true, provider, configured: true };
      }

      if (provider === 'MSG91') {
        const cleanDigits = phone.replace(/[^0-9]/g, '');
        const resp = await fetch('https://control.msg91.com/api/v5/otp', {
          method: 'POST',
          headers: {
            authkey: process.env.MSG91_AUTH_KEY!,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            template_id: process.env.MSG91_TEMPLATE_ID!,
            mobile: cleanDigits,
            otp
          })
        });
        if (!resp.ok) {
          return { sent: false, provider, configured: true, error: await resp.text() };
        }
        return { sent: true, provider, configured: true };
      }

      if (provider === 'FAST2SMS') {
        const tenDigits = phone.replace(/[^0-9]/g, '').slice(-10);
        const resp = await fetch('https://www.fast2sms.com/dev/bulkV2', {
          method: 'POST',
          headers: {
            authorization: process.env.FAST2SMS_API_KEY!,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            route: 'otp',
            variables_values: otp,
            numbers: tenDigits
          })
        });
        if (!resp.ok) {
          return { sent: false, provider, configured: true, error: await resp.text() };
        }
        return { sent: true, provider, configured: true };
      }

      if (provider === 'WEBHOOK') {
        const resp = await fetch(process.env.SMS_WEBHOOK_URL!, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(process.env.SMS_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.SMS_WEBHOOK_TOKEN}` } : {})
          },
          body: JSON.stringify({ phone, otp, message: messageBody })
        });
        if (!resp.ok) {
          return { sent: false, provider, configured: true, error: await resp.text() };
        }
        return { sent: true, provider, configured: true };
      }

      return { sent: false, provider: 'NONE', configured: false };
    } catch (err: any) {
      return { sent: false, provider, configured: true, error: err?.message || 'SMS request failed' };
    }
  }
}
