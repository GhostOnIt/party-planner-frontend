import { PiggyBank } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface EventBudgetSummaryProps {
  estimated: number | string | null | undefined;
  actual: number | string | null | undefined;
  paid: number | string | null | undefined;
  isLoading?: boolean;
}

function amount(value: EventBudgetSummaryProps['estimated']): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? Math.max(parsed, 0) : 0;
}

const formatAmount = (value: number) =>
  `${value.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} FCFA`;

export function EventBudgetSummary({ estimated, actual, paid, isLoading = false }: EventBudgetSummaryProps) {
  const forecast = amount(estimated);
  const expenses = amount(actual);
  const payments = amount(paid);
  const remaining = Math.max(expenses - payments, 0);
  const paidPercent = expenses > 0 ? Math.round((payments / expenses) * 100) : 0;
  const items = [
    { label: 'Budget prévisionnel', value: forecast, description: 'Total des coûts prévus', color: 'text-[#1a1a2e]' },
    { label: 'Dépenses enregistrées', value: expenses, description: 'Total des coûts réels saisis', color: 'text-[#1a1a2e]' },
    { label: 'Montant payé', value: payments, description: 'Paiements déjà enregistrés', color: 'text-[#4F46E5]' },
    { label: 'Solde à régler', value: remaining, description: 'Dépenses enregistrées − montant payé', color: 'text-[#1a1a2e]' },
  ];

  return (
    <section aria-labelledby="event-budget-summary-title" className="overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white">
      <div className="flex items-center gap-2 border-b border-[#f3f4f6] bg-[#f9fafb] px-6 py-4">
        <PiggyBank className="h-5 w-5 text-[#4F46E5]" aria-hidden="true" />
        <h3 id="event-budget-summary-title" className="font-semibold text-[#1a1a2e]">Synthèse du budget</h3>
      </div>
      <div className="p-6">
        {isLoading ? (
          <div role="status" aria-label="Chargement du budget" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {items.map(item => <Skeleton key={item.label} className="h-24 rounded-xl" />)}
          </div>
        ) : (
          <>
            <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {items.map(item => (
                <div key={item.label} className="min-w-0 rounded-xl border border-[#e5e7eb] p-4">
                  <dt className="text-sm font-medium text-[#6b7280]">{item.label}</dt>
                  <dd className={`mt-2 text-xl font-bold tabular-nums xl:text-2xl ${item.color}`}>{formatAmount(item.value)}</dd>
                  <p className="mt-1 text-xs text-[#6b7280]">{item.description}</p>
                </div>
              ))}
            </dl>
            {expenses > 0 ? (
              <div className="mt-5">
                <div role="progressbar" aria-label="Part des dépenses enregistrées réglée" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(paidPercent, 100)} className="h-2 overflow-hidden rounded-full bg-[#f3f4f6]">
                  <div className="h-full rounded-full bg-[#4F46E5]" style={{ width: `${Math.min(paidPercent, 100)}%` }} />
                </div>
                <p className="mt-2 text-sm text-[#6b7280]">{paidPercent}% des dépenses enregistrées réglées</p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-[#6b7280]">Aucune dépense enregistrée pour le moment.</p>
            )}
            {payments > expenses && (
              <p className="mt-2 text-sm text-amber-700">Le montant payé dépasse les dépenses enregistrées. Vérifiez les coûts et les paiements saisis.</p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
