import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { initGoogleTagManager, pushGtmSpaPageView } from '@/lib/gtm';
import { CONSENT_EVENT, isPublicAnalyticsPath, readConsent } from '@/lib/consent';

export function GtmRouteListener() {
  const location = useLocation();
  useEffect(() => {
    const update = () => {
      const loaded = document.querySelector('script[data-gtm-id]');
      const permitted = readConsent() === 'accepted' && isPublicAnalyticsPath(location.pathname) && !location.search && !location.hash;
      if (loaded && !permitted) { window.location.reload(); return; }
      if (permitted) {
        if (loaded) pushGtmSpaPageView(location.pathname);
        else initGoogleTagManager(import.meta.env.VITE_GTM_CONTAINER_ID);
      }
    };
    // Start a fresh document before any private/token page, unloading optional tags.
    const navigate = (event: MouseEvent) => {
      if (!document.querySelector('script[data-gtm-id]') || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element)?.closest('a');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const target = new URL(anchor.href, window.location.href);
      if (target.origin !== window.location.origin) return;
      event.preventDefault();
      event.stopPropagation();
      window.location.assign(target.href);
    };
    update();
    window.addEventListener(CONSENT_EVENT, update);
    document.addEventListener('click', navigate, true);
    return () => {
      window.removeEventListener(CONSENT_EVENT, update);
      document.removeEventListener('click', navigate, true);
    };
  }, [location.pathname, location.search, location.hash]);
  return null;
}
