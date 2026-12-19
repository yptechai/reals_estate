interface StoredOtp {
  code: string;
  expiresAt: number;
  attempts: number;
}

const MAX_ATTEMPTS = 5;
const TTL_MS = 5 * 60 * 1000;

const globalStore = globalThis as typeof globalThis & {
  __pqDevOtpStore?: Map<string, StoredOtp>;
};

function getStore(): Map<string, StoredOtp> {
  if (!globalStore.__pqDevOtpStore) {
    globalStore.__pqDevOtpStore = new Map();
  }
  return globalStore.__pqDevOtpStore;
}

export function saveDevOtp(phoneE164: string, code: string): void {
  getStore().set(phoneE164, {
    code,
    expiresAt: Date.now() + TTL_MS,
    attempts: 0,
  });
}

export function verifyDevOtp(
  phoneE164: string,
  code: string
): { ok: boolean; reason?: string } {
  const store = getStore();
  const entry = store.get(phoneE164);
  if (!entry) {
    return { ok: false, reason: "OTP not found or expired. Request a new code." };
  }
  if (Date.now() > entry.expiresAt) {
    store.delete(phoneE164);
    return { ok: false, reason: "OTP expired. Request a new code." };
  }
  if (entry.attempts >= MAX_ATTEMPTS) {
    store.delete(phoneE164);
    return { ok: false, reason: "Too many invalid attempts. Request a new code." };
  }
  if (entry.code !== code) {
    entry.attempts += 1;
    return { ok: false, reason: "Invalid OTP code." };
  }
  store.delete(phoneE164);
  return { ok: true };
}
