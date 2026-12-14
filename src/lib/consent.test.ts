import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isPublicAnalyticsPath, readConsent, saveConsent } from './consent';
import { initGoogleTagManager } from './gtm';

describe('optional analytics privacy boundary', () => {
  beforeEach(() => { localStorage.clear(); document.head.innerHTML = ''; document.body.innerHTML = ''; window.history.replaceState({}, '', '/'); });
  it('does not load any tag before consent or after refusal', () => {
    initGoogleTagManager('GTM-TEST');
    expect(document.querySelector('script')).toBeNull();
    saveConsent('rejected'); initGoogleTagManager('GTM-TEST');
    expect(document.querySelector('script')).toBeNull();
  });
  it('loads one container only with consent on a public page', () => {
    saveConsent('accepted'); initGoogleTagManager('GTM-TEST'); initGoogleTagManager('GTM-TEST');
    expect(document.querySelectorAll('script[data-gtm-id]')).toHaveLength(1);
  });
  it.each(['/verify-otp', '/login', '/events/private-id', '/invitation/secret', '/offers/secret', '/admin'])('never starts a container on %s', route => {
    saveConsent('accepted'); window.history.replaceState({}, '', route); initGoogleTagManager('GTM-TEST');
    expect(document.querySelector('script')).toBeNull();
    expect(isPublicAnalyticsPath(route)).toBe(false);
  });
  it.each(['/?token=secret', '/#private-token'])('excludes query strings and fragments: %s', route => {
    saveConsent('accepted'); window.history.replaceState({}, '', route); initGoogleTagManager('GTM-TEST');
    expect(document.querySelector('script')).toBeNull();
  });
  it('expires consent and fails closed with malformed storage', () => {
    saveConsent('accepted'); const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now + 181 * 86400000);
    expect(readConsent()).toBeNull(); vi.restoreAllMocks();
    localStorage.setItem('party-planner:consent:v1', '{invalid'); expect(readConsent()).toBeNull();
  });
});
