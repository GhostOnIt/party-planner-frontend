import type { OtpChannel } from '@/types';

const VERIFY_OTP_STATE_KEY = 'verify_otp_state';

export interface VerifyOtpLocationState {
  identifier: string;
  type: 'login';
  channel: OtpChannel;
  otp_id: string | number;
  redirect?: string;
  remember_me?: boolean;
}

export function saveOtpStateToStorage(state: VerifyOtpLocationState): boolean {
  try {
    sessionStorage.setItem(VERIFY_OTP_STATE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadOtpStateFromStorage(): VerifyOtpLocationState | null {
  try {
    const raw = sessionStorage.getItem(VERIFY_OTP_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as VerifyOtpLocationState;
    if (parsed?.identifier && parsed?.type === 'login'
      && ['email', 'sms', 'whatsapp'].includes(parsed.channel)
      && parsed.otp_id != null) return parsed;
  } catch {
    // A blocked or invalid session must not prevent returning to login.
  }
  return null;
}

export function clearOtpStateFromStorage(): void {
  try {
    sessionStorage.removeItem(VERIFY_OTP_STATE_KEY);
  } catch {
    // Storage may be unavailable in a restricted browser.
  }
}

/** Fetch the current app document instead of reusing an old SPA auth chunk. */
export function openLatestOtpPage(
  state: VerifyOtpLocationState,
  navigation: Pick<Location, 'replace'> = window.location,
): boolean {
  if (!saveOtpStateToStorage(state)) return false;
  try {
    navigation.replace('/verify-otp');
    return true;
  } catch {
    return false;
  }
}
