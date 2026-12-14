import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { loadEnv, type Plugin } from 'vite';

const pages: Record<string, [string, string]> = {
  '/': ['Party Planner — Organisez vos événements simplement', 'Centralisez vos événements, invitations, réponses des invités, tâches et budgets avec Party Planner. Découvrez les fonctionnalités et les tarifs.'],
  '/plans': ['Tarifs — Party Planner', 'Découvrez les forfaits Party Planner pour organiser vos événements, gérer vos invités et suivre votre budget.'],
  '/legal/privacy': ['Politique de confidentialité — Party Planner', 'Consultez les informations relatives aux données personnelles et à la confidentialité sur Party Planner.'],
  '/legal/terms': ['Conditions générales d’utilisation — Party Planner', 'Consultez les conditions d’utilisation de la plateforme Party Planner.'],
  '/legal/mentions': ['Mentions légales — Party Planner', 'Informations relatives à l’éditeur et aux prestataires techniques de Party Planner.'],
};
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function publicMetadata(): Plugin {
  let root = '', out = '', site = '', noindex = true;
  const render = (html: string, route: string, notFound = false) => {
    const [title, description] = notFound ? ['Page introuvable — Party Planner', 'Cette page n’existe pas. Retrouvez l’accueil de Party Planner.'] : pages[route];
    const canonical = `${site}${route}`;
    const metadata = `<title data-rh="true">${escape(title)}</title>
    <meta data-rh="true" name="description" content="${escape(description)}" />
    <meta data-rh="true" name="robots" content="${noindex || notFound ? 'noindex,nofollow' : 'index,follow'}" />
    <link data-rh="true" rel="canonical" href="${escape(canonical)}" />
    <meta data-rh="true" property="og:type" content="website" />
    <meta data-rh="true" property="og:site_name" content="Party Planner" />
    <meta data-rh="true" property="og:title" content="${escape(title)}" />
    <meta data-rh="true" property="og:description" content="${escape(description)}" />
    <meta data-rh="true" property="og:url" content="${escape(canonical)}" />
    <meta data-rh="true" property="og:image" content="${escape(site)}/social-preview.png" />
    <meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />
    <meta data-rh="true" name="twitter:card" content="summary_large_image" />
    <meta data-rh="true" name="twitter:title" content="${escape(title)}" />
    <meta data-rh="true" name="twitter:description" content="${escape(description)}" />
    <meta data-rh="true" name="twitter:image" content="${escape(site)}/social-preview.png" />`;
    return html.replace(/<!-- public-metadata:start -->[\s\S]*?<!-- public-metadata:end -->/g, '')
      .replace(/<title[^>]*>[\s\S]*?<\/title>/g, '').replace(/<meta[^>]*name="robots"[^>]*>/g, '')
      .replace('</head>', `<!-- public-metadata:start -->${metadata}<!-- public-metadata:end --></head>`);
  };
  return {
    name: 'party-planner-public-metadata',
    apply: 'build',
    configResolved(config) {
      root = config.root; out = path.resolve(root, config.build.outDir);
      const env = loadEnv(config.mode, root, 'VITE_');
      const url = new URL(env.VITE_SITE_URL || 'https://www.party-planner.cg');
      if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') throw new Error('VITE_SITE_URL must be an HTTPS origin');
      site = url.origin;
      noindex = env.VITE_NOINDEX !== 'false';
      // Client-side variables are public. Fail closed instead of bundling new credentials.
      if (Object.keys(env).some(key => /KEY|SECRET|TOKEN|PASSWORD|CREDENTIAL/i.test(key))) throw new Error('Secret-like VITE variable refused: move credentials to the backend');
    },
    transformIndexHtml(html) { return render(html, '/'); },
    closeBundle() {
      const html = readFileSync(path.join(out, 'index.html'), 'utf8');
      for (const route of Object.keys(pages).filter(p => p !== '/')) {
        const dir = path.join(out, route.slice(1)); mkdirSync(dir, { recursive: true });
        writeFileSync(path.join(dir, 'index.html'), render(html, route));
      }
      writeFileSync(path.join(out, '404.html'), render(html, '/', true));
      writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${noindex ? '' : Object.keys(pages).map(route => `<url><loc>${escape(site + route)}</loc></url>`).join('')}</urlset>`);
      writeFileSync(path.join(out, 'robots.txt'), noindex ? 'User-agent: *\nDisallow: /\n' :
        'User-agent: *\nAllow: /\n' + ['dashboard','events','invitations','notifications','subscriptions','subscribe','profile','settings','admin','check-in','invite','event-created-for-you','invitation','upload-photo','offers','otp','verify-otp','send-otp','reset-password','reset-password-otp'].map(route => `Disallow: /${route}\n`).join('') + `Sitemap: ${site}/sitemap.xml\n`);
    },
  };
}
