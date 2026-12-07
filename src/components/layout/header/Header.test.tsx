import { describe, it, expect, vi } from 'vitest';
import { fireEvent, screen, within, waitFor } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from '@/test/utils';
import { Header } from './Header';

vi.mock('./NotificationsDropdown', () => ({ NotificationsDropdown: () => <button>Notifications</button> }));
vi.mock('./ProfileDropdown', () => ({ ProfileDropdown: () => <button>Menu du compte</button> }));
vi.mock('@/hooks/useSearch', () => ({ useSearch: () => ({ data: { events: [{ id: 'test-event', name: 'Événement de test', type: 'Anniversaire' }], guests: [] }, isLoading: false }) }));

const header = <Header user={{ name: 'Test', email: 'test@example.test' }} onLogout={vi.fn()} onMenuClick={vi.fn()} />;

describe('Dedicated mobile search', () => {
  it('opens a labelled search dialog, clears the search and closes with Escape', async () => {
    renderWithProviders(header);
    fireEvent.click(screen.getByRole('button', { name: 'Rechercher événements et invités' }));
    const dialog = screen.getByRole('dialog', { name: 'Rechercher' });
    const input = within(dialog).getByRole('searchbox', { name: 'Rechercher événements et invités' });
    fireEvent.change(input, { target: { value: 'test' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Effacer la recherche' }));
    expect(input).toHaveValue('');
    fireEvent.keyDown(input, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Rechercher événements et invités' })).toHaveFocus();
  });

  it('navigates to a search result and closes the search dialog', async () => {
    renderWithProviders(<Routes><Route path="/" element={header} /><Route path="/events/test-event" element={<h1>Événement sélectionné</h1>} /></Routes>);
    fireEvent.click(screen.getByRole('button', { name: 'Rechercher événements et invités' }));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByRole('searchbox'), { target: { value: 'test' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /Événement de test/ }));
    expect(await screen.findByRole('heading', { name: 'Événement sélectionné' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
