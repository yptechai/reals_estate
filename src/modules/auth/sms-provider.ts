import { getEnv } from "@/shared/config/env";

export interface SendOtpResult {
  sent: boolean;
  provider: string;
  /** Returned ONLY by MockSmsProvider in non-production environments. */
  devOtp?: string;
}

export interface SmsOtpProvider {
  name: string;
  sendOtp(phoneE164: string, code: string): Promise<SendOtpResult>;
}

class MockSmsProvider implements SmsOtpProvider {
  name = "mock";

  async sendOtp(phoneE164: string, code: string): Promise<SendOtpResult> {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[MockSMS] OTP for ${phoneE164}: ${code}`);
    }
    return {
      sent: true,
      provider: this.name,
      devOtp: process.env.NODE_ENV !== "production" ? code : undefined,
    };
  }
}

export function getSmsOtpProvider(): SmsOtpProvider {
  const { smsProvider } = getEnv();
  if (smsProvider === "mock") {
    return new MockSmsProvider();
  }
  throw new Error(
    `Unsupported SMS_PROVIDER "${smsProvider}". Plug in your provider adapter in src/modules/auth/sms-provider.ts.`
  );
}

export function generateSixDigitOtp(): string {
  const buf = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buf);
  return String(100000 + (buf[0] % 900000));
}
