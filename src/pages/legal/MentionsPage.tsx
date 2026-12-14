import { Link } from 'react-router-dom';
import { Seo } from '@/components/seo';
export function MentionsPage() {
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-12 pb-36">
    <Seo title="Mentions légales" canonicalPath="/legal/mentions" />
    <Link to="/" className="text-primary underline">Retour à l’accueil</Link>
    <h1 className="mt-8 text-3xl font-bold">Mentions légales</h1>
    <h2 className="mt-6 text-xl font-semibold">Éditeur</h2><p className="mt-2">Party Planner est édité par ETS GROBURO.</p>
    <address className="mt-3 not-italic">344 Av. Dr CARDORELLE — Raffinerie<br />Pointe-Noire, République du Congo</address>
    <p className="mt-3 rounded border border-amber-300 bg-amber-50 p-4 text-amber-950">Version de préparation : les coordonnées de l’éditeur et les informations d’immatriculation doivent être complétées avant publication de cette page en production.</p>
    <h2 className="mt-6 text-xl font-semibold">Prestataires techniques</h2>
    <p className="mt-2">Vercel pour le site public, Railway pour les services applicatifs, Amazon Web Services pour le stockage des médias et Cloudflare pour le domaine et la distribution du trafic.</p>
    <h2 className="mt-6 text-xl font-semibold">Documents associés</h2>
    <ul className="mt-3 space-y-3"><li><Link className="text-primary underline" to="/legal/privacy">Politique de confidentialité</Link></li><li><Link className="text-primary underline" to="/legal/terms">Conditions générales d’utilisation</Link></li></ul>
  </main>;
}
