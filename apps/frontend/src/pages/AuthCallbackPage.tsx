import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSupabase } from '../lib/auth/supabase';
import { useAuthStore } from '../store/auth';
import { Logo } from '../components/ui/Logo';

const TRUSTED_ADMIN_ORIGINS = [
  'https://admin.bingooo.co.in',
  'https://bingooo-admin.vercel.app',
  'https://bingooo-admin-three.vercel.app',
  'http://localhost:5174',
];

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function handleAuth() {
      const supabase = await getSupabase();
      if (!supabase) {
        if (isMounted) {
          navigate('/login', { replace: true });
        }
        return;
      }

      try {
        const searchParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));

        // Check for admin intent from cookies, searchParams, or hashParams
        const hasAdminCookie = document.cookie.includes('bingooo_admin_login=1');
        const cookieOriginMatch = document.cookie.match(/bingooo_admin_origin=([^;]+)/);
        const cookieAdminOrigin = cookieOriginMatch ? decodeURIComponent(cookieOriginMatch[1]) : null;

        const isFromAdmin =
          searchParams.get('source') === 'admin' ||
          hashParams.get('source') === 'admin' ||
          hasAdminCookie;

        // admin_origin comes from the URL/cookie, so it is attacker-controllable.
        // Session tokens are appended to it below, so only known admin hosts are
        // accepted; anything else falls back to the default admin origin.
        const defaultAdminOrigin =
          window.location.hostname === 'localhost' ? 'http://localhost:5174' : 'https://admin.bingooo.co.in';
        const requestedAdminOrigin =
          searchParams.get('admin_origin') || hashParams.get('admin_origin') || cookieAdminOrigin;
        const adminOrigin =
          requestedAdminOrigin && TRUSTED_ADMIN_ORIGINS.includes(requestedAdminOrigin)
            ? requestedAdminOrigin
            : defaultAdminOrigin;

        const handleUserSession = (session: any) => {
          const authStorageKey = 'bingooo_auth_token';
          localStorage.setItem(authStorageKey, session.access_token);
          useAuthStore.getState().setAuth(session.user.id, {
            id: session.user.id,
            email: session.user.email || '',
            fullName: session.user.user_metadata?.full_name || session.user.user_metadata?.name,
          });

          const userEmail = session.user.email?.toLowerCase();
          const SUPER_ADMIN_EMAILS = [
            'basaprasaduu@gmail.com',
            'admin@bingooo.in',
            'prasad@bingooo.co.in',
          ];

          // If from admin panel OR authorized Super Admin
          if (userEmail && SUPER_ADMIN_EMAILS.includes(userEmail) && isFromAdmin) {
            // Clean up admin cookies
            document.cookie = 'bingooo_admin_login=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
            document.cookie = 'bingooo_admin_origin=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
            sessionStorage.removeItem('bingooo_auth_redirect');

            const targetUrl = `${adminOrigin}/dashboard#access_token=${encodeURIComponent(session.access_token)}&refresh_token=${encodeURIComponent(session.refresh_token || '')}`;
            window.location.href = targetUrl;
            return;
          }

          if (isFromAdmin) {
            // User tried to log into admin but their email is not an authorized Super Admin
            document.cookie = 'bingooo_admin_login=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
            document.cookie = 'bingooo_admin_origin=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
            window.location.href = `${adminOrigin}/login?error=unauthorized`;
            return;
          }

          const destination = sessionStorage.getItem('bingooo_auth_redirect') || '/account';
          sessionStorage.removeItem('bingooo_auth_redirect');
          if (isMounted) {
            navigate(destination, { replace: true });
          }
        };

        // Exchange code/tokens for session
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (data.session) {
          handleUserSession(data.session);
          return;
        }

        // Listen for auth state change if session is still settling
        const { data: authListener } = supabase.auth.onAuthStateChange((_event: unknown, session: any) => {
          if (session) {
            handleUserSession(session);
          }
        });

        // Fallback safety timeout after 6s
        const timer = setTimeout(() => {
          if (isMounted) {
            navigate('/account', { replace: true });
          }
        }, 6000);

        return () => {
          authListener.subscription.unsubscribe();
          clearTimeout(timer);
        };
      } catch (err) {
        if (isMounted) {
          setErrorMsg(err instanceof Error ? err.message : 'Authentication could not be completed.');
          setTimeout(() => {
            navigate('/login', { replace: true });
          }, 2500);
        }
      }
    }

    handleAuth();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-12 text-center bg-[#FFFFFF]">
      <div className="flex flex-col items-center gap-4 max-w-sm rounded-2xl border border-[#E5E5E5] bg-white p-8 shadow-sm">
        <Logo variant="red" size="md" />

        <div className="relative flex items-center justify-center mt-2">
          <div className="w-12 h-12 rounded-full border-2 border-[#E5E5E5] border-t-[#111111] animate-spin" />
        </div>

        <div className="space-y-1.5 mt-1">
          <h2 className="font-heading font-bold tracking-tight text-2xl text-[#111111]">
            {errorMsg ? 'Authentication Note' : 'Completing Secure Sign-In'}
          </h2>
          <p className="text-xs text-[#737373] leading-relaxed">
            {errorMsg || 'Verifying your credentials and setting up your Bingooo session...'}
          </p>
        </div>
      </div>
    </div>
  );
}
export default AuthCallbackPage;
