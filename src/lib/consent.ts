export const CONSENT_EVENT = 'party-planner-consent';
const KEY = 'party-planner:consent:v1';
export type Consent = 'accepted' | 'rejected';
export function readConsent(): Consent | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!value || !['accepted', 'rejected'].includes(value.choice) || !Number.isFinite(value.time) || value.time > Date.now() || Date.now() - value.time > 180 * 86400000) return null;
    return value.choice;
  } catch { return null; }
}
export function saveConsent(choice: Consent): void {
  try { localStorage.setItem(KEY, JSON.stringify({ choice, time: Date.now() })); } catch { /* No persistent permission if storage is disabled. */ }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}
export function isPublicAnalyticsPath(path: string): boolean {
  return ['/', '/plans', '/legal/terms', '/legal/privacy', '/legal/mentions'].includes(path);
}
