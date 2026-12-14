import { useState } from 'react';
import { readConsent, saveConsent, type Consent } from '@/lib/consent';
import { Button } from '@/components/ui/button';
export function CookiePreferences() {
  const [open, setOpen] = useState(() => readConsent() === null);
  const choose = (choice: Consent) => {
    const wasEnabled = readConsent() === 'accepted';
    saveConsent(choice);
    setOpen(false);
    if (wasEnabled && choice === 'rejected') window.location.reload();
  };
  return <>
    <button type="button" onClick={() => setOpen(true)} className="fixed bottom-2 left-2 z-40 rounded-md border bg-white px-3 py-2 text-xs text-gray-800 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2" aria-expanded={open}>Confidentialité et cookies</button>
    {open && <section aria-label="Préférences de confidentialité" className="fixed bottom-0 inset-x-0 z-50 max-h-[75dvh] overflow-y-auto border-t bg-white p-4 text-gray-900 shadow-lg sm:p-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 md:flex-row md:items-center">
        <div className="flex-1"><h2 className="font-semibold">Vos choix de confidentialité</h2>
          <p className="mt-1 text-sm">Le stockage nécessaire permet de vous connecter et de conserver vos préférences. La mesure d’audience facultative est désactivée sans votre accord. Vous pouvez modifier votre choix à tout moment.</p>
          <a href="/legal/privacy" className="text-sm underline">Politique de confidentialité</a>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => choose('rejected')}>Refuser la mesure d’audience</Button>
          <Button variant="outline" onClick={() => choose('accepted')}>Accepter la mesure d’audience</Button>
        </div>
      </div>
    </section>}
  </>;
}
