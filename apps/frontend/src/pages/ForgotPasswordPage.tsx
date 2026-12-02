import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, CheckCircle2, Mail, ShieldCheck, ArrowRight } from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { requestPasswordReset } from '../lib/auth/supabase';
import { useToast } from '../components/ui/ToastContext';
import { SEO } from '../components/common/SEO';
import { triggerHaptic } from '../lib/native/capacitorBridge';

const forgotSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
});

type ForgotForm = z.infer<typeof forgotSchema>;

export function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotForm) => {
    triggerHaptic('medium');
    setLoading(true);
    try {
      await requestPasswordReset(data.email);
      setSubmittedEmail(data.email);
      toast({
        title: 'Reset instructions sent',
        description: 'Please check your email inbox.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Unable to send reset email',
        description: error instanceof Error ? error.message : 'Please try again later.',
        variant: 'danger',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-[#FFFFFF] text-[#111111] font-sans antialiased min-h-[calc(100vh-104px)] flex flex-col justify-center py-8 sm:py-16">
      <SEO
        title="Forgot Password — BINGOOO"
        description="Reset your Bingooo account password safely and regain access to your orders and bespoke designs."
        noindex={true}
      />

      <div className="container-bingooo">
        <div className="max-w-[1040px] mx-auto grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] overflow-hidden border border-[#E5E5E5] rounded-2xl bg-white shadow-sm">
          <div className="relative hidden lg:flex flex-col justify-between p-10 bg-[#111111] text-white overflow-hidden">
            <div className="relative z-10">
              <div className="text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-neutral-400 mb-2">
                Account Recovery
              </div>
              <h2 className="font-heading font-bold tracking-tight text-4xl leading-[1.08] text-white">
                Regain Your Access.
              </h2>
            </div>

            <div className="relative z-10 space-y-4 pt-12">
              <p className="text-xs text-neutral-400 leading-relaxed max-w-[280px]">
                Enter your registered email. We will send a secure link to reset your credentials and access your saved orders.
              </p>
              <div className="text-[10px] font-mono font-semibold uppercase tracking-[0.16em] text-neutral-500">
                Bingooo &bull; Est. 2026
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-[#FAFAFA]">
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <Logo variant="red" size="sm" />
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#111111] pl-2.5 border-l border-[#E5E5E5]">
                  Security
                </span>
              </div>
              <h1 className="font-heading font-bold tracking-tight text-3xl sm:text-4xl text-[#111111]">
                Reset Password
              </h1>
              <p className="mt-1.5 text-xs text-[#737373] leading-relaxed">
                Enter your email address and we'll send you recovery instructions.
              </p>
            </div>

            {submittedEmail ? (
              <div className="p-6 rounded-2xl border border-[#E5E5E5] bg-white shadow-sm space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#111111] text-white flex items-center justify-center shadow-xs">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h3 className="font-heading font-bold tracking-tight text-xl text-[#111111]">
                    Instructions Dispatched
                  </h3>
                  <p className="mt-1 text-xs text-[#737373] leading-relaxed">
                    We sent password reset instructions to <strong className="text-[#111111]">{submittedEmail}</strong>.
                  </p>
                  <p className="mt-2 text-[11px] text-[#737373]">
                    Please check your inbox or spam folder within the next few minutes.
                  </p>
                </div>
                <div className="pt-2 flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setSubmittedEmail(null);
                    }}
                    className="flex-1 py-3 px-4 rounded-full border border-[#E5E5E5] bg-white text-[#111111] text-xs font-semibold hover:bg-[#FAFAFA] transition-all cursor-pointer"
                  >
                    Try Another Email
                  </button>
                  <Link
                    to="/login"
                    onClick={() => triggerHaptic('light')}
                    className="flex-1 py-3 px-4 rounded-full bg-[#111111] text-white text-xs font-semibold hover:bg-[#262626] transition-all text-center inline-flex items-center justify-center gap-1"
                  >
                    <span>Back to Login</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label htmlFor="email" className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#111111] mb-1.5">
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="e.g. yourname@gmail.com"
                      {...register('email')}
                      className="w-full h-12 px-4 bg-white border border-[#E5E5E5] rounded-xl text-xs font-medium text-[#111111] placeholder:text-[#999] outline-none focus:border-[#111111] focus:ring-2 focus:ring-[#111111]/15 transition-all"
                    />
                    <Mail size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none" />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-xs font-semibold text-[#111111]">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  onClick={() => triggerHaptic('light')}
                  className="w-full h-12 rounded-full bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#262626] shadow-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {loading ? (
                    <span>Dispatching...</span>
                  ) : (
                    <>
                      <span>Send Recovery Link</span>
                      <ArrowRight size={13} />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between pt-4 border-t border-[#E5E5E5] text-xs">
                  <Link
                    to="/login"
                    onClick={() => triggerHaptic('light')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:text-[#111111] transition-colors"
                  >
                    <ArrowLeft size={13} />
                    <span>Back to Sign In</span>
                  </Link>
                  <Link
                    to="/contact"
                    onClick={() => triggerHaptic('light')}
                    className="text-xs font-semibold text-[#737373] hover:text-[#111111] transition-colors"
                  >
                    Need Help?
                  </Link>
                </div>
              </form>
            )}

            {/* Trust Assurance */}
            <div className="mt-8 pt-4 border-t border-[#E5E5E5] flex items-center gap-2 text-[11px] font-medium text-[#737373]">
              <ShieldCheck size={14} className="text-[#111111] shrink-0" />
              <span>Bingooo encrypted account security &bull; Srikakulam Atelier</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
