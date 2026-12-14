import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { ServerErrorListener } from '@/components/ServerErrorListener';
import { Skeleton } from '@/components/ui/skeleton';

// Layouts (chargés immédiatement car utilisés partout)
import { MainLayout } from '@/layouts/MainLayout';
import { AuthLayout } from '@/layouts/AuthLayout';

// Auth components (chargés immédiatement)
import { PrivateRoute, PublicRoute, AdminRoute, SessionGuard } from '@/components/auth';
import { GtmRouteListener } from '@/components/analytics/GtmRouteListener';
import { CookiePreferences } from '@/components/CookiePreferences';

// Lazy loading des pages pour améliorer les performances
// Auth pages
const LoginPage = lazy(() => import('@/pages/auth').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/pages/auth').then(m => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('@/pages/auth').then(m => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('@/pages/auth').then(m => ({ default: m.ResetPasswordPage })));
const OtpPage = lazy(() => import('@/pages/auth').then(m => ({ default: m.OtpPage })));
const VerifyOtpPage = lazy(() => import('@/pages/auth').then(m => ({ default: m.VerifyOtpPage })));
const SendOtpPage = lazy(() => import('@/pages/auth').then(m => ({ default: m.SendOtpPage })));
const ResetPasswordOtpPage = lazy(() => import('@/pages/auth').then(m => ({ default: m.ResetPasswordOtpPage })));

// Main pages
const DashboardPage = lazy(() => import('@/pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const InvitationsPage = lazy(() => import('@/pages/InvitationsPage').then(m => ({ default: m.InvitationsPage })));
const InviteByTokenPage = lazy(() => import('@/pages/InviteByTokenPage').then(m => ({ default: m.InviteByTokenPage })));
const EventCreatedForYouPage = lazy(() => import('@/pages/EventCreatedForYouPage'));
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage').then(m => ({ default: m.NotificationsPage })));
const SubscriptionsPage = lazy(() => import('@/pages/SubscriptionsPage').then(m => ({ default: m.SubscriptionsPage })));
const PlansPage = lazy(() => import('@/pages/PlansPage').then(m => ({ default: m.PlansPage })));
const SubscribePage = lazy(() => import('@/pages/SubscribePage').then(m => ({ default: m.SubscribePage })));
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const CheckInTabletPage = lazy(() => import('@/pages/CheckInTabletPage').then((m) => ({ default: m.default })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

// Event pages
const EventsListPage = lazy(() => import('@/pages/events').then(m => ({ default: m.EventsListPage })));
const GuestDirectoryPage = lazy(() => import('@/pages/GuestDirectory'));
const CreateEventPage = lazy(() => import('@/pages/events').then(m => ({ default: m.CreateEventPage })));
const DuplicateEventPage = lazy(() => import('@/pages/events').then(m => ({ default: m.DuplicateEventPage })));
const EventDetailsPage = lazy(() => import('@/pages/events').then(m => ({ default: m.EventDetailsPage })));
const EditEventPage = lazy(() => import('@/pages/events').then(m => ({ default: m.EditEventPage })));

// Public pages
const InvitationResponsePage = lazy(() => import('@/pages/public').then(m => ({ default: m.InvitationResponsePage })));
const PublicPhotoUploadPage = lazy(() => import('@/pages/public').then(m => ({ default: m.PublicPhotoUploadPage })));

// Legal pages
const LegalPage = lazy(() => import('@/pages/legal').then(m => ({ default: m.LegalPage })));
const MentionsPage = lazy(() => import('@/pages/legal/MentionsPage').then(m => ({ default: m.MentionsPage })));

// Landing page (marketing)
const LandingPage = lazy(() => import('@/pages/LandingPage'));

// Admin pages
const AdminDashboardPage = lazy(() => import('@/pages/admin').then(m => ({ default: m.AdminDashboardPage })));
const AdminUsersPage = lazy(() => import('@/pages/admin').then(m => ({ default: m.AdminUsersPage })));
const AdminEventsPage = lazy(() => import('@/pages/admin').then(m => ({ default: m.AdminEventsPage })));
const AdminPaymentsPage = lazy(() => import('@/pages/admin').then(m => ({ default: m.AdminPaymentsPage })));
const AdminSubscriptionsPage = lazy(() => import('@/pages/admin').then(m => ({ default: m.AdminSubscriptionsPage })));
const AdminPlansPage = lazy(() => import('@/pages/admin').then(m => ({ default: m.AdminPlansPage })));
const AdminTemplatesPage = lazy(() => import('@/pages/admin').then(m => ({ default: m.AdminTemplatesPage })));
const AdminActivityLogsPage = lazy(() => import('@/pages/admin').then(m => ({ default: m.AdminActivityLogsPage })));
const AdminCommunicationPage = lazy(() => import('@/pages/admin').then(m => ({ default: m.AdminCommunicationPage })));
const AdminQuoteRequestsPage = lazy(() => import('@/pages/admin').then(m => ({ default: m.AdminQuoteRequestsPage })));
const AdminQuoteRequestDetailPage = lazy(() => import('@/pages/admin').then(m => ({ default: m.AdminQuoteRequestDetailPage })));
const PublicOfferPage = lazy(() => import('@/pages/PublicOfferPage').then(m => ({ default: m.PublicOfferPage })));

// Composant de chargement
function PageLoader() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="space-y-4 w-full max-w-md p-6">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="space-y-2 mt-6">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

// Root route: la landing est toujours visible (même connecté), la LandingPage
// adapte ses CTAs en fonction de l'état d'auth.
function RootRoute() {
  return <LandingPage />;
}

// Create QueryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <GtmRouteListener />
        <CookiePreferences />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<SessionGuard />}>
            {/* Public routes (redirect if authenticated) */}
            <Route element={<PublicRoute />}>
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/otp" element={<OtpPage />} />
                <Route path="/verify-otp" element={<VerifyOtpPage />} />
                <Route path="/send-otp" element={<SendOtpPage />} />
                <Route path="/reset-password-otp" element={<ResetPasswordOtpPage />} />
              </Route>
            </Route>

            {/* Public pricing page - accessible sans auth (mais pas d'achat sans login) */}
            <Route path="/plans" element={<PlansPage />} />

            {/* Protected routes */}
            <Route element={<PrivateRoute />}>
              <Route path="/subscribe/:slug" element={<SubscribePage />} />
              {/* Check-in tablette - sans MainLayout (meilleure perf sur mobile/tablette) */}
              <Route path="/check-in/:token" element={<CheckInTabletPage />} />
              
              {/* Routes avec MainLayout */}
              <Route element={<MainLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/events" element={<EventsListPage />} />
                <Route path="/events/create" element={<CreateEventPage />} />
                <Route path="/events/duplicate/:id" element={<DuplicateEventPage />} />
                <Route path="/events/:id" element={<EventDetailsPage />} />
                <Route path="/events/:id/edit" element={<EditEventPage />} />
                <Route path="/invitations" element={<InvitationsPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/subscriptions" element={<SubscriptionsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>

            {/* Admin routes */}
            <Route element={<AdminRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/events" element={<AdminEventsPage />} />
                <Route path="/admin/guests" element={<GuestDirectoryPage />} />
                <Route path="/admin/events/:id" element={<EventDetailsPage />} />
                <Route path="/admin/payments" element={<AdminPaymentsPage />} />
                <Route path="/admin/subscriptions" element={<AdminSubscriptionsPage />} />
                <Route path="/admin/plans" element={<AdminPlansPage />} />
                <Route path="/admin/templates" element={<AdminTemplatesPage />} />
                <Route path="/admin/activity-logs" element={<AdminActivityLogsPage />} />
                <Route path="/admin/communication" element={<AdminCommunicationPage />} />
                <Route path="/admin/quote-requests" element={<AdminQuoteRequestsPage />} />
                <Route path="/admin/quote-requests/:requestId" element={<AdminQuoteRequestDetailPage />} />
                <Route path="/admin/settings/quote-stages" element={<Navigate to="/settings?tab=quote-stages" replace />} />
              </Route>
            </Route>

            {/* Legal pages (public, no auth required) */}
            <Route path="/legal/:slug" element={<LegalPage />} />
            <Route path="/legal/mentions" element={<MentionsPage />} />

            {/* Collaboration invitation by token (redirects to login if not auth or wrong account) */}
            <Route path="/invite/:token" element={<InviteByTokenPage />} />
            {/* Event created for you by admin (non-registered email): claim then redirect to event */}
            <Route path="/event-created-for-you/:token" element={<EventCreatedForYouPage />} />

            {/* Public invitation page (no auth required) */}
            <Route path="/invitation/:token" element={<InvitationResponsePage />} />

            {/* Public photo upload page (no auth required) */}
            <Route path="/upload-photo/:eventId/:token" element={<PublicPhotoUploadPage />} />

            {/* Public offer page (no auth required, token-based) */}
            <Route path="/offers/:clientToken" element={<PublicOfferPage />} />

            {/* Landing page (marketing) — redirige vers /dashboard si déjà connecté */}
            <Route path="/" element={<RootRoute />} />

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
      <Toaster />
      <ServerErrorListener />
    </QueryClientProvider>
  );
}

export default App;
