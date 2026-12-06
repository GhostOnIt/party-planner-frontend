import { act } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHookWithProviders } from '@/test/utils';

const spies = vi.hoisted(() => ({ navigate: vi.fn(), setAuth: vi.fn() }));
vi.mock('react-router-dom', async () => ({
  ...await vi.importActual<typeof import('react-router-dom')>('react-router-dom'),
  useNavigate: () => spies.navigate,
}));
vi.mock('@/api/client', () => ({ default: { post: vi.fn() }, publicApi: { post: vi.fn() } }));
vi.mock('@/stores/authStore', () => ({ useAuthStore: (select: (state: { setAuth: typeof spies.setAuth }) => unknown) => select({ setAuth: spies.setAuth }) }));
vi.mock('@/lib/otpNavigation', async () => ({
  ...await vi.importActual<typeof import('@/lib/otpNavigation')>('@/lib/otpNavigation'),
  openLatestOtpPage: vi.fn(),
}));

import api, { publicApi } from '@/api/client';
import { openLatestOtpPage, saveOtpStateToStorage, loadOtpStateFromStorage } from '@/lib/otpNavigation';
import { useAuthMutation } from './useAuthMutation';
import { useVerifyOtp } from './useOtp';

const challenge = { requires_otp: true, identifier: 'test@example.test', channel: 'email', otp_id: 'test-id', remember_me: true };
beforeEach(() => { vi.clearAllMocks(); sessionStorage.clear(); });

describe('OTP transition across document navigation', () => {
  it('loads the fresh OTP document with the challenge and remember-me option', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: challenge });
    vi.mocked(openLatestOtpPage).mockReturnValue(true);
    const { result } = renderHookWithProviders(() => useAuthMutation({ endpoint: '/auth/login', includeRememberMe: true }));
    await act(async () => { await result.current.mutateAsync({}); });
    expect(openLatestOtpPage).toHaveBeenCalledWith(expect.objectContaining({ identifier: challenge.identifier, otp_id: challenge.otp_id, remember_me: true }));
    expect(spies.navigate).not.toHaveBeenCalled();
    expect(spies.setAuth).not.toHaveBeenCalled();
  });

  it('preserves the router fallback when session storage cannot be used', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: challenge });
    vi.mocked(openLatestOtpPage).mockReturnValue(false);
    const { result } = renderHookWithProviders(() => useAuthMutation({ endpoint: '/auth/login', includeRememberMe: true }));
    await act(async () => { await result.current.mutateAsync({}); });
    expect(spies.navigate).toHaveBeenCalledWith('/verify-otp', { replace: true, state: expect.objectContaining({ identifier: challenge.identifier, remember_me: true }) });
  });

  it('restores the intended destination and clears the saved challenge after successful verification', async () => {
    saveOtpStateToStorage({ identifier: 'test@example.test', type: 'login', channel: 'email', otp_id: 'test-id', redirect: '/events/test?tab=guests', remember_me: true });
    vi.mocked(publicApi.post).mockResolvedValue({ data: { user: { id: 'test-user', role: 'user' }, token: 'test-token' } });
    const { result } = renderHookWithProviders(() => useVerifyOtp(), { initialRoute: '/verify-otp' });
    await act(async () => { await result.current.mutateAsync({ identifier: 'test@example.test', code: 'AB12C3', type: 'login', remember_me: true }); });
    expect(spies.navigate).toHaveBeenCalledWith('/events/test?tab=guests', { replace: true });
    expect(loadOtpStateFromStorage()).toBeNull();
  });
});
