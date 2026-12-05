export const OTP_LENGTH = 6;

export function normalizeOtp(value: string): string {
  return value.replace(/[^a-z0-9]/gi, '').toUpperCase();
}
