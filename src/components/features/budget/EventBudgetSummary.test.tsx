import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EventBudgetSummary } from './EventBudgetSummary';

const displayedAmount = (label: string) => screen.getByText(label).parentElement?.querySelector('dd')?.textContent;

describe('Event budget overview', () => {
  it('groups forecast, recorded expenses, payments and their outstanding balance', () => {
    render(<EventBudgetSummary estimated={800000} actual={425000} paid={400000} />);
    expect(screen.getByRole('region', { name: 'Synthèse du budget' })).toBeInTheDocument();
    expect(displayedAmount('Budget prévisionnel')).toMatch(/800\s000 FCFA/);
    expect(displayedAmount('Dépenses enregistrées')).toMatch(/425\s000 FCFA/);
    expect(displayedAmount('Montant payé')).toMatch(/400\s000 FCFA/);
    expect(displayedAmount('Solde à régler')).toMatch(/25\s000 FCFA/);
    expect(screen.getByText('94% des dépenses enregistrées réglées')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '94');
    expect(screen.queryByText(/50%/)).not.toBeInTheDocument();
  });

  it('does not treat the forecast as an outstanding invoice when there are no expenses', () => {
    render(<EventBudgetSummary estimated={800000} actual={0} paid={0} />);
    expect(displayedAmount('Solde à régler')).toBe('0 FCFA');
    expect(screen.getByText('Aucune dépense enregistrée pour le moment.')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('keeps a zero balance once recorded expenses are fully paid', () => {
    render(<EventBudgetSummary estimated={800000} actual={425000} paid={425000} />);
    expect(displayedAmount('Solde à régler')).toBe('0 FCFA');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });

  it('accepts API decimal strings and displays full amounts above one million', () => {
    render(<EventBudgetSummary estimated="1200000.00" actual="425000.00" paid="400000.00" />);
    expect(displayedAmount('Budget prévisionnel')).toMatch(/1\s200\s000 FCFA/);
    expect(displayedAmount('Solde à régler')).toMatch(/25\s000 FCFA/);
  });

  it('uses recorded expenses for the balance even when they exceed the forecast', () => {
    render(<EventBudgetSummary estimated={300000} actual={425000} paid={400000} />);
    expect(displayedAmount('Solde à régler')).toMatch(/25\s000 FCFA/);
    expect(screen.getByText('94% des dépenses enregistrées réglées')).toBeInTheDocument();
  });

  it('flags excess payments and never displays a negative outstanding balance', () => {
    render(<EventBudgetSummary estimated={800000} actual={425000} paid={450000} />);
    expect(displayedAmount('Solde à régler')).toBe('0 FCFA');
    expect(screen.getByText(/Le montant payé dépasse les dépenses enregistrées/)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });

  it('shows a loading state instead of temporary monetary values', () => {
    render(<EventBudgetSummary estimated={800000} actual={undefined} paid={undefined} isLoading />);
    expect(screen.getByRole('status', { name: 'Chargement du budget' })).toBeInTheDocument();
    expect(screen.queryByText('0 FCFA')).not.toBeInTheDocument();
  });

  it('handles absent or non-finite amounts without NaN values', () => {
    render(<EventBudgetSummary estimated={undefined} actual="invalid" paid={Number.NaN} />);
    expect(displayedAmount('Budget prévisionnel')).toBe('0 FCFA');
    expect(displayedAmount('Solde à régler')).toBe('0 FCFA');
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });
});
