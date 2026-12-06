import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearOtpStateFromStorage, loadOtpStateFromStorage, openLatestOtpPage, saveOtpStateToStorage, type VerifyOtpLocationState } from './otpNavigation';

const state: VerifyOtpLocationState = {
  identifier: 'test@example.test', type: 'login', channel: 'email', otp_id: 'test-otp-id',
  redirect: '/events/test?tab=guests', remember_me: true,
};

afterEach(() => { vi.restoreAllMocks(); sessionStorage.clear(); });

describe('Fresh OTP document navigation', () => {
  it('persists the complete challenge before loading the current OTP page', () => {
    const replace = vi.fn(() => expect(loadOtpStateFromStorage()).toEqual(state));
    expect(openLatestOtpPage(state, { replace })).toBe(true);
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith('/verify-otp');
    expect(sessionStorage.getItem('verify_otp_state')).not.toContain('password');
  });

  it('restores the challenge after a full document navigation and clears it after login', () => {
    expect(saveOtpStateToStorage(state)).toBe(true);
    expect(loadOtpStateFromStorage()).toEqual(state);
    clearOtpStateFromStorage();
    expect(loadOtpStateFromStorage()).toBeNull();
  });

  it('keeps the SPA fallback available if browser storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('Blocked'); });
    const replace = vi.fn();
    expect(openLatestOtpPage(state, { replace })).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });

  it('ignores a corrupted or incomplete stored challenge', () => {
    for (const raw of ['{broken', '{}', JSON.stringify({ ...state, channel: 'invalid' })]) {
      sessionStorage.setItem('verify_otp_state', raw);
      expect(loadOtpStateFromStorage()).toBeNull();
    }
  });
});
