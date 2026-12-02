import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { m, useReducedMotion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Logo } from '../components/ui/Logo';
import { GoogleIcon, FacebookIcon } from '../components/ui/SocialIcons';
import { signIn, signInWithProvider } from '../lib/auth/supabase';
import { useToast } from '../components/ui/ToastContext';
import { SEO } from '../components/common/SEO';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const shouldReduceMotion = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<'google' | 'facebook' | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  // If user was bounced from protected page, return there
  const from = (location.state as { from?: { pathname?: string; search?: string } })?.from;
  const redirectTo = from?.pathname ? `${from.pathname}${from.search || ''}` : '/account';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      rememberMe: true,
    },
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      await signIn(data.email, data.password);
      toast({ title: 'Welcome back', variant: 'success' });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast({
        title: 'Unable to sign in',
        description: error instanceof Error ? error.message : 'Please check your email and password.',
        variant: 'danger',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignIn = async (provider: 'google' | 'facebook') => {
    setSocialLoading(provider);
    try {
      if (redirectTo) {
        sessionStorage.setItem('bingooo_auth_redirect', redirectTo);
      }
      await signInWithProvider(provider, `${window.location.origin}/auth/callback`);
    } catch (error) {
      toast({
        title: `${provider === 'google' ? 'Google' : 'Facebook'} Sign-In`,
        description: error instanceof Error ? error.message : 'Authentication was cancelled or failed.',
        variant: 'danger',
      });
      setSocialLoading(null);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#FFFFFF] flex items-center justify-center px-4 py-8 sm:py-12">
      <SEO
        title="Sign In"
        description="Sign in to your Bingooo account to manage your profile, view orders, and access saved 240 GSM custom designs."
        noindex={true}
      />
      <m.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        className="w-full max-w-[440px] bg-white rounded-2xl border border-[#E5E5E5] shadow-sm overflow-hidden"
      >
        {/* Top Brand Accent Bar */}
        <div className="border-b border-[#E5E5E5] bg-[#111111] px-5 py-2.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-white">
          <span>Bingooo Member Sign In</span>
          <span className="flex items-center gap-1.5 text-[#FFFFFF]">
            <span className="w-2 h-2 rounded-full bg-[#111111] animate-pulse" />
            ACTIVE
          </span>
        </div>

        <div className="p-6 sm:p-7">
          {/* Header */}
          <div className="text-center mb-5 flex flex-col items-center">
            <m.div whileHover={{ scale: 1.03 }} transition={{ type: 'spring', stiffness: 400 }}>
              <Logo variant="red" size="md" withLink className="mb-2.5" />
            </m.div>
            <h1 className="font-heading font-bold tracking-tight text-3xl text-[#111111] leading-tight">
              Welcome Back
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#737373]">
              Sign in to manage your orders & bespoke designs
            </p>
          </div>

          {/* Social Sign In Buttons */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              disabled={socialLoading !== null || loading}
              onClick={() => handleSocialSignIn('google')}
              className="w-full flex items-center justify-center gap-3 h-11 px-4 rounded-full border border-[#E5E5E5] bg-white text-xs font-semibold text-[#111111] hover:bg-[#FAFAFA] hover:border-[#111111]/50 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed shadow-xs"
            >
              {socialLoading === 'google' ? (
                <div className="h-4 w-4 rounded-full border-2 border-[#111111] border-t-transparent animate-spin" />
              ) : (
                <GoogleIcon className="w-4 h-4 shrink-0" />
              )}
              <span>Continue with Google</span>
            </button>

            <button
              type="button"
              disabled={socialLoading !== null || loading}
              onClick={() => handleSocialSignIn('facebook')}
              className="w-full flex items-center justify-center gap-3 h-11 px-4 rounded-full border border-[#E5E5E5] bg-white text-xs font-semibold text-[#111111] hover:bg-[#FAFAFA] hover:border-[#111111]/50 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed shadow-xs"
            >
              {socialLoading === 'facebook' ? (
                <div className="h-4 w-4 rounded-full border-2 border-[#1877F2] border-t-transparent animate-spin" />
              ) : (
                <FacebookIcon className="w-4 h-4 shrink-0" />
              )}
              <span>Continue with Facebook</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative my-5 flex items-center justify-center">
            <div className="w-full border-t border-[#E5E5E5]" />
            <span className="absolute bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
              or email
            </span>
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5">
            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              leftIcon={<Mail size={16} />}
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="flex flex-col gap-1">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                leftIcon={<Lock size={16} />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[#737373] hover:text-[#111111] focus:outline-none p-1 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                }
                error={errors.password?.message}
                {...register('password')}
              />
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer select-none text-[#111111] font-medium">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border border-[#E5E5E5] text-[#111111] focus:ring-0 cursor-pointer accent-[#111111]"
                  {...register('rememberMe')}
                />
                <span className="text-xs">Remember me</span>
              </label>

              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-[#111111] hover:text-[#111111] transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              size="md"
              fullWidth
              loading={loading}
              className="mt-2"
            >
              Sign In
            </Button>
          </form>

          {/* Footer */}
          <p className="mt-6 text-center text-xs font-medium text-[#737373]">
            Don't have an account?{' '}
            <Link to="/signup" className="text-[#111111] font-bold hover:text-[#111111] hover:underline">
              Create an account
            </Link>
          </p>

          {/* Security Guarantee */}
          <div className="mt-6 pt-5 border-t border-[#E5E5E5] flex items-center justify-center gap-2 text-[11px] font-medium text-[#737373]">
            <ShieldCheck size={14} className="text-[#111111] shrink-0" />
            <span>256-bit encrypted secure authentication</span>
          </div>
        </div>
      </m.div>
    </div>
  );
}
