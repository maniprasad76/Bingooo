import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { m, useReducedMotion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Logo } from '../components/ui/Logo';
import { GoogleIcon, FacebookIcon } from '../components/ui/SocialIcons';
import { signUp, signInWithProvider } from '../lib/auth/supabase';
import { useToast } from '../components/ui/ToastContext';
import { SEO } from '../components/common/SEO';

const signupSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  terms: z.boolean().refine((val) => val === true, {
    message: 'You must agree to the Terms and Privacy Policy',
  }),
});

type SignupForm = z.infer<typeof signupSchema>;

export function SignupPage() {
  const shouldReduceMotion = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<'google' | 'facebook' | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    const ref = searchParams.get('ref')?.trim();
    if (ref) {
      try {
        localStorage.setItem('bingooo_pending_ref', ref.toUpperCase());
      } catch {
        // Ignore private browsing storage error
      }
    }
  }, [searchParams]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      terms: true,
    },
  });

  const onSubmit = async (data: SignupForm) => {
    setLoading(true);
    try {
      await signUp(data.email, data.password, data.fullName);
      toast({
        title: 'Account created successfully',
        description: 'Welcome to the Bingooo community.',
        variant: 'success',
      });
      navigate('/account');
    } catch (error) {
      toast({
        title: 'Unable to create account',
        description: error instanceof Error ? error.message : 'Please check your information and try again.',
        variant: 'danger',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignUp = async (provider: 'google' | 'facebook') => {
    setSocialLoading(provider);
    try {
      sessionStorage.setItem('bingooo_auth_redirect', '/account');
      await signInWithProvider(provider, `${window.location.origin}/auth/callback`);
    } catch (error) {
      toast({
        title: `${provider === 'google' ? 'Google' : 'Facebook'} Registration`,
        description: error instanceof Error ? error.message : 'Authentication was cancelled or failed.',
        variant: 'danger',
      });
      setSocialLoading(null);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#FFFFFF] flex items-center justify-center px-4 py-8 sm:py-12">
      <SEO
        title="Create Account"
        description="Join Bingooo for exclusive access to heavyweight apparel drops, saved custom studio drafts, and expedited checkout."
        noindex={true}
      />
      <m.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        className="w-full max-w-[460px] bg-white rounded-2xl border border-[#E5E5E5] shadow-sm overflow-hidden"
      >
        {/* Top Brand Accent Bar */}
        <div className="border-b border-[#E5E5E5] bg-[#111111] px-5 py-2.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-white">
          <span>Bingooo Member Registration</span>
          <span className="flex items-center gap-1.5 text-[#FFFFFF]">
            <span className="w-2 h-2 rounded-full bg-[#111111] animate-pulse" />
            ACTIVE
          </span>
        </div>

        <div className="p-6 sm:p-8">
          {/* Header */}
          <div className="text-center mb-5 flex flex-col items-center">
            <m.div whileHover={{ scale: 1.03 }} transition={{ type: 'spring', stiffness: 400 }}>
              <Logo variant="red" size="md" withLink className="mb-2.5" />
            </m.div>
            <h1 className="font-heading font-bold tracking-tight text-3xl text-[#111111] leading-tight">
              Create Account
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#737373]">
              Join Bingooo for bespoke custom drops &amp; fast checkout
            </p>
          </div>

          {/* Social Sign Up Buttons */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              disabled={socialLoading !== null || loading}
              onClick={() => handleSocialSignUp('google')}
              className="w-full flex items-center justify-center gap-3 h-11 px-4 rounded-full border border-[#E5E5E5] bg-white text-xs font-semibold text-[#111111] hover:bg-[#FAFAFA] hover:border-[#111111]/50 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed shadow-xs"
            >
              {socialLoading === 'google' ? (
                <div className="h-4 w-4 rounded-full border-2 border-[#111111] border-t-transparent animate-spin" />
              ) : (
                <GoogleIcon className="w-4 h-4 shrink-0" />
              )}
              <span>Sign up with Google</span>
            </button>

            <button
              type="button"
              disabled={socialLoading !== null || loading}
              onClick={() => handleSocialSignUp('facebook')}
              className="w-full flex items-center justify-center gap-3 h-11 px-4 rounded-full border border-[#E5E5E5] bg-white text-xs font-semibold text-[#111111] hover:bg-[#FAFAFA] hover:border-[#111111]/50 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed shadow-xs"
            >
              {socialLoading === 'facebook' ? (
                <div className="h-4 w-4 rounded-full border-2 border-[#1877F2] border-t-transparent animate-spin" />
              ) : (
                <FacebookIcon className="w-4 h-4 shrink-0" />
              )}
              <span>Sign up with Facebook</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative my-5 flex items-center justify-center">
            <div className="w-full border-t border-[#E5E5E5]" />
            <span className="absolute bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
              or register
            </span>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
            <Input
              label="Full Name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Arjun Sharma"
              leftIcon={<User size={16} />}
              error={errors.fullName?.message}
              {...register('fullName')}
            />

            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              leftIcon={<Mail size={16} />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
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
              hint="Must contain at least 8 characters"
              {...register('password')}
            />

            {/* Terms Checkbox */}
            <div className="pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-[#111111] font-medium leading-relaxed">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border border-[#E5E5E5] text-[#111111] focus:ring-0 cursor-pointer accent-[#111111] shrink-0"
                  {...register('terms')}
                />
                <span>
                  I agree to Bingooo's{' '}
                  <Link to="/terms" className="text-[#111111] underline font-semibold hover:text-[#111111]">
                    Terms &amp; Conditions
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy-policy" className="text-[#111111] underline font-semibold hover:text-[#111111]">
                    Privacy Policy
                  </Link>
                </span>
              </label>
              {errors.terms && (
                <p className="mt-1 text-[11px] font-bold text-[#111111]" role="alert">
                  {errors.terms.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              size="md"
              fullWidth
              loading={loading}
              className="mt-2"
            >
              Create Account
            </Button>
          </form>

          {/* Footer */}
          <p className="mt-6 text-center text-xs font-medium text-[#737373]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#111111] font-bold hover:text-[#111111] hover:underline">
              Sign In
            </Link>
          </p>

          {/* Trust / Guarantee note */}
          <div className="mt-6 pt-5 border-t border-[#E5E5E5] flex items-center justify-center gap-2 text-[11px] font-medium text-[#737373]">
            <ShieldCheck size={14} className="text-[#111111] shrink-0" />
            <span>Encrypted data &amp; verified privacy protection</span>
          </div>
        </div>
      </m.div>
    </div>
  );
}
