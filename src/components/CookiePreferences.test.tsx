import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { CookiePreferences } from './CookiePreferences';
import { readConsent } from '@/lib/consent';
beforeEach(() => localStorage.clear());
it('offers refusal and acceptance then allows changing preferences', () => {
  render(<CookiePreferences />);
  expect(screen.getByRole('button', { name: 'Accepter la mesure d’audience' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Refuser la mesure d’audience' }));
  expect(readConsent()).toBe('rejected');
  expect(screen.queryByRole('region', { name: 'Préférences de confidentialité' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Confidentialité et cookies' }));
  expect(screen.getByRole('region', { name: 'Préférences de confidentialité' })).toBeVisible();
});
