import { useState } from 'react';
import { Picture } from '../components/ui/Picture';
import { IMAGES } from '../lib/images';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Eye, EyeOff, ShieldCheck, ArrowRight } from 'lucide-react';

import { Logo } from '../components/ui/Logo';
import { confirmPasswordReset } from '../lib/auth/supabase';
import { useToast } from '../components/ui/ToastContext';
import { SEO } from '../components/common/SEO';
import { triggerHaptic } from '../lib/native/capacitorBridge';

const resetSchema = z
  .object({
    token: z.string().min(1, 'Reset token is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type ResetForm = z.infer<typeof resetSchema>;

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const queryToken = searchParams.get('token') || '';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetForm>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      token: queryToken,
    },
  });

  const onSubmit = async (data: ResetForm) => {
    triggerHaptic('medium');
    setLoading(true);
    try {
      await confirmPasswordReset(data.token, data.password);
      setIsSuccess(true);
      toast({
        title: 'Password updated successfully',
        description: 'You can now sign in with your new password.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Failed to reset password',
        description: error instanceof Error ? error.message : 'Please request a new reset link.',
        variant: 'danger',
      });
    } finally {
      setLoading(false);
    }
  };


  return (
    <main className="bg-[#F7EEDB] text-[#171717] font-sans antialiased min-h-[calc(100vh-104px)] flex flex-col justify-center py-8 sm:py-16">
      <SEO
        title="Set New Password — BINGOOO"
        description="Choose a secure new password for your Bingooo account."
        noindex={true}
      />

      <div className="container-bingooo">
        <div className="max-w-[1040px] mx-auto grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] overflow-hidden border border-[#DDD3C5] rounded-2xl bg-white shadow-sm">
          {/* Editorial Visual Column */}
          <div className="relative hidden lg:flex flex-col justify-between p-10 bg-[#0F3540] text-white overflow-hidden">
            <div className="absolute inset-0 opacity-30">
              <Picture
                image={IMAGES.realFit2}
                sizes="550px"
                alt="Bingooo Security"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F3540] via-[#0F3540]/75 to-transparent" />
            </div>

            <div className="relative z-10">
              <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#F7EEDB]/80 mb-2">
                Account Integrity
              </div>
              <h2 className="font-script text-4xl lg:text-5xl leading-[1.08] text-white">
                Protect Your <span className="text-[#F7EEDB]">Atelier.</span>
              </h2>
            </div>

            <div className="relative z-10 space-y-4 pt-12">
              <p className="text-xs text-[#F7EEDB]/85 leading-relaxed max-w-[280px]">
                Create a strong, unique password with at least 8 characters to safeguard your customized graphics, orders, and saved addresses.
              </p>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F7EEDB]/70">
                Bingooo Atelier &bull; Est. 2026
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-[#FAF6EE]">
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <Logo variant="red" size="sm" />
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0F3540] pl-2.5 border-l border-[#DDD3C5]">
                  New Credentials
                </span>
              </div>
              <h1 className="font-script text-3xl sm:text-4xl text-[#0F3540]">
                Set New Password
              </h1>
              <p className="mt-1.5 text-xs text-[#6F6A63] leading-relaxed">
                Choose a strong password of at least 8 characters.
              </p>
            </div>

            {isSuccess ? (
              <div className="p-6 rounded-2xl border border-[#DDD3C5] bg-white shadow-sm text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#0F3540] text-white mx-auto flex items-center justify-center shadow-xs">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h3 className="font-script text-xl text-[#0F3540]">
                    Password Updated
                  </h3>
                  <p className="mt-1 text-xs text-[#6F6A63] leading-relaxed">
                    Your account password has been successfully updated.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    navigate('/login');
                  }}
                  className="w-full h-12 rounded-full bg-[#0F3540] text-white text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#0B2831] shadow-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Sign In Now</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label htmlFor="token" className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F3540] mb-1.5">
                    Security Reset Code / Token
                  </label>
                  <div className="relative">
                    <input
                      id="token"
                      type="text"
                      placeholder="Paste your reset token"
                      {...register('token')}
                      className="w-full h-12 px-4 bg-white border border-[#DDD3C5] rounded-xl text-xs font-medium text-[#171717] placeholder:text-[#999] outline-none focus:border-[#0F3540] focus:ring-2 focus:ring-[#0F3540]/15 transition-all font-mono"
                    />
                    <ShieldCheck size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6F6A63] pointer-events-none" />
                  </div>
                  {errors.token && (
                    <p className="mt-1 text-xs font-semibold text-[#e6321c]">
                      {errors.token.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="password" className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F3540] mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Minimum 8 characters"
                      {...register('password')}
                      className="w-full h-12 px-4 pr-10 bg-white border border-[#DDD3C5] rounded-xl text-xs font-medium text-[#171717] placeholder:text-[#999] outline-none focus:border-[#0F3540] focus:ring-2 focus:ring-[#0F3540]/15 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6F6A63] hover:text-[#0F3540] p-1 transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-xs font-semibold text-[#e6321c]">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F3540] mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Repeat your password"
                      {...register('confirmPassword')}
                      className="w-full h-12 px-4 pr-10 bg-white border border-[#DDD3C5] rounded-xl text-xs font-medium text-[#171717] placeholder:text-[#999] outline-none focus:border-[#0F3540] focus:ring-2 focus:ring-[#0F3540]/15 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6F6A63] hover:text-[#0F3540] p-1 transition-colors"
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-xs font-semibold text-[#e6321c]">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  onClick={() => triggerHaptic('light')}
                  className="w-full h-12 rounded-full bg-[#0F3540] text-white text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#0B2831] shadow-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
                >
                  {loading ? (
                    <span>Updating...</span>
                  ) : (
                    <>
                      <span>Update Password</span>
                      <ArrowRight size={13} />
                    </>
                  )}
                </button>

                <div className="pt-3 text-center">
                  <Link
                    to="/login"
                    onClick={() => triggerHaptic('light')}
                    className="text-xs font-semibold text-[#0F3540] hover:text-[#e6321c] transition-colors"
                  >
                    Remember your password? Sign In →
                  </Link>
                </div>
              </form>
            )}

            <div className="mt-8 pt-4 border-t border-[#DDD3C5] flex items-center gap-2 text-[11px] font-medium text-[#6F6A63]">
              <ShieldCheck size={14} className="text-[#0F3540] shrink-0" />
              <span>256-bit encrypted password hashing &amp; protection</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
