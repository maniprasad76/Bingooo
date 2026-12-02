import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useToast } from '../components/Toast';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
  ArrowRight,
} from 'lucide-react';
import { adminLogin, adminGoogleLogin } from '../lib/auth';

export function LoginPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/dashboard';

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('error') === 'unauthorized') {
      const msg = 'Access Denied: That Google account does not have Super Admin permissions.';
      setError(msg);
      toast.error('Unauthorized', msg);
    }
  }, [location.search, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin(email, password);
      toast.success('Welcome Back', 'Signed in to Bingooo Console.');
      navigate(from, { replace: true });
    } catch (err: any) {
      const msg = err.message || 'Authentication failed. Please verify your credentials.';
      setError(msg);
      toast.error('Sign In Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await adminGoogleLogin();
    } catch (err: any) {
      const msg = err.message || 'Google authentication failed. Please verify your connection.';
      setError(msg);
      toast.error('Google Sign In Failed', msg);
      setGoogleLoading(false);
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-[52%_48%] bg-white text-[#111111] font-sans antialiased selection:bg-[#111111] selection:text-white">
      {/* =======================================================
           LEFT MINIMAL MONOCHROME BRAND PANEL (Desktop)
      ======================================================= */}
      <section className="relative hidden lg:flex flex-col justify-between p-12 lg:p-16 border-r border-[#E5E5E5] bg-[#F3F3F3]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-baseline font-sans font-extrabold text-[24px] uppercase tracking-[-0.05em] leading-none text-[#111111] select-none">
            BINGOOO
            <sup className="text-[0.38em] font-semibold tracking-normal ml-[1px] -top-[0.75em]">®</sup>
          </span>
          <span className="ml-1 px-3 py-1 rounded-full bg-white border border-[#E5E5E5] text-[10px] font-medium text-[#737373] -rotate-2">
            Admin Console
          </span>
        </div>

        <div className="max-w-lg my-auto py-10">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373] mb-3">
            OPERATIONS &amp; INVENTORY
          </div>

          <h1 className="text-[clamp(34px,4vw,52px)] font-bold leading-[1.08] tracking-[-0.03em] text-[#111111] mb-5">
            Catalog control,{' '}
            <span className="text-[#737373]">orders, and custom studio.</span>
          </h1>

          <p className="text-[#737373] text-sm leading-relaxed max-w-md">
            Manage 240–430 GSM inventory, review custom print uploads, and process pan-India dispatches from one minimal workspace.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6 pt-8 border-t border-[#E5E5E5]">
          <div>
            <span className="font-mono text-lg font-bold text-[#111111] block">19,000+</span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#737373] block mt-0.5">
              Pincodes
            </span>
          </div>
          <div>
            <span className="font-mono text-lg font-bold text-[#111111] block">240–430</span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#737373] block mt-0.5">
              GSM Blanks
            </span>
          </div>
          <div>
            <span className="font-mono text-lg font-bold text-[#111111] block">24H</span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#737373] block mt-0.5">
              Refund SLA
            </span>
          </div>
        </div>
      </section>

      {/* =======================================================
           RIGHT AUTHENTICATION PANEL
      ======================================================= */}
      <section className="flex flex-col justify-between p-8 sm:p-12 lg:p-16 bg-white">
        <div className="lg:hidden flex items-center justify-between mb-8 pb-4 border-b border-[#E5E5E5]">
          <span className="inline-flex items-baseline font-sans font-extrabold text-[20px] uppercase tracking-[-0.05em] leading-none text-[#111111] select-none">
            BINGOOO
            <sup className="text-[0.38em] font-semibold tracking-normal ml-[1px] -top-[0.75em]">®</sup>
          </span>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#737373] px-2.5 py-1 bg-[#F3F3F3] border border-[#E5E5E5] rounded-full">
            Admin
          </div>
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-8">
          <div className="mb-8 text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F3F3F3] border border-[#E5E5E5] text-[#525252] font-mono text-[10px] font-semibold uppercase tracking-[0.14em] rounded-full mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-[#111111]" />
              <span>Role-Based Access</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] mb-2">
              Sign in to Admin
            </h2>
            <p className="text-xs text-[#737373] leading-relaxed">
              Enter your staff credentials to manage catalog products, orders, and Custom Studio settings.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-[#F5F5F5] border border-[#111111] flex items-start gap-3 text-left">
              <AlertCircle className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
              <div className="text-xs font-medium text-[#111111] leading-snug">
                {error}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-[#111111] mb-1.5"
              >
                Staff Email
              </label>
              <div className="relative">
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@bingooo.in"
                  required
                  autoComplete="email"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E5E5E5] bg-white text-xs text-[#111111] placeholder:text-[#A3A3A3] outline-none focus:border-[#111111] transition-colors"
                />
                <Mail className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#111111] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  autoComplete="current-password"
                  className="w-full h-11 pl-10 pr-10 rounded-xl border border-[#E5E5E5] bg-white text-xs text-[#111111] placeholder:text-[#A3A3A3] outline-none focus:border-[#111111] transition-colors"
                />
                <Lock className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#111111] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-[#111111] text-white text-xs font-semibold tracking-wide hover:bg-[#262626] transition-colors flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <LoaderCircle className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="relative my-6 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E5E5E5]" />
            </div>
            <span className="relative bg-white px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373]">
              Or continue with
            </span>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading || loading}
            className="w-full h-11 rounded-full bg-white text-[#111111] border border-[#E5E5E5] hover:border-[#111111] text-xs font-semibold transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
          >
            {googleLoading ? (
              <>
                <LoaderCircle className="w-4 h-4 animate-spin text-[#111111]" />
                <span>Connecting with Google...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
                </svg>
                <span>Google Admin Sign In</span>
              </>
            )}
          </button>
        </div>

        <div className="pt-6 border-t border-[#EFEFEF] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#737373]">
          <span>Encrypted TLS 1.3</span>
          <span>Bingooo &middot; Srikakulam, India</span>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
