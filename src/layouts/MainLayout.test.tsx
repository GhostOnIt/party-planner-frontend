import type { Ref } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from '@/test/utils';
import { MainLayout } from './MainLayout';

vi.mock('react-helmet-async', () => ({ Helmet: () => null }));
vi.mock('@/components/onboarding/OnboardingRunner', () => ({ OnboardingRunner: () => null }));
vi.mock('@/api/client', () => ({ default: { post: vi.fn() } }));
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => ({ user: { name: 'Test', role: 'user' }, logout: vi.fn() }) }));
vi.mock('@/components/layout/header', () => ({ Header: ({ onMenuClick, menuButtonRef }: { onMenuClick: () => void; menuButtonRef: Ref<HTMLButtonElement> }) => <button ref={menuButtonRef} onClick={onMenuClick}>Ouvrir le menu</button> }));
vi.mock('@/hooks/useNotifications', () => ({ useUnreadNotificationsCount: () => ({ data: 0 }) }));

describe('Mobile navigation', () => {
  it('also closes when selecting the current page', async () => {
    renderWithProviders(<Routes><Route element={<MainLayout />}><Route path="/events" element={<h1>Événements</h1>} /></Route></Routes>, { initialRoute: '/events' });
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));
    fireEvent.click(screen.getByRole('dialog').querySelector('a[href="/events"]')!);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { name: 'Événements' })).toBeInTheDocument();
  });
  it('closes the drawer after selecting a page and restores the menu trigger focus', async () => {
    renderWithProviders(<Routes><Route element={<MainLayout />}><Route path="/dashboard" element={<h1>Dashboard</h1>} /><Route path="/events" element={<h1>Événements</h1>} /></Route></Routes>, { initialRoute: '/dashboard' });
    const trigger = screen.getByRole('button', { name: 'Ouvrir le menu' });
    trigger.focus();
    fireEvent.click(trigger);
    const drawer = screen.getByRole('dialog');
    expect(drawer).toHaveAccessibleName('Navigation principale');
    fireEvent.click(drawer.querySelector('a[href="/events"]')!);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { name: 'Événements' })).toBeInTheDocument();
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});
