import { Link } from 'react-router-dom';
import { m, useReducedMotion } from 'framer-motion';
import { Truck, RotateCcw, XCircle, Shield, FileText, Ruler, ArrowRight } from 'lucide-react';
import { SEO } from '../components/common/SEO';

const POLICY_CARDS = [
  {
    title: 'Shipping & Delivery Policy',
    desc: '24–48h atelier dispatch schedules, express courier transit times, and all-India coverage details.',
    to: '/shipping-policy',
    icon: Truck,
  },
  {
    title: 'Returns & Doorstep Exchanges',
    desc: '7-day hassle-free doorstep size exchanges, condition criteria, and refund timelines.',
    to: '/returns-refunds',
    icon: RotateCcw,
  },
  {
    title: 'Cancellation Policy',
    desc: 'Pre-dispatch order cancellation windows and custom on-demand print guidelines.',
    to: '/cancellation-policy',
    icon: XCircle,
  },
  {
    title: 'Privacy Policy',
    desc: 'How we protect your personal information, Razorpay payment encryption, and data rights.',
    to: '/privacy-policy',
    icon: Shield,
  },
  {
    title: 'Terms of Service',
    desc: 'Store terms, custom artwork upload representations, pricing policies, and jurisdiction.',
    to: '/terms',
    icon: FileText,
  },
  {
    title: 'Size & Fit Guide',
    desc: 'Precision chest, length, and sleeve measurements for our 240+ GSM heavyweight fits.',
    to: '/size-guide',
    icon: Ruler,
  },
];

export function PoliciesPage() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="w-full bg-[#FFFFFF] text-[#111111] min-h-screen py-10 sm:py-16 font-sans">
      <SEO
        title="Store Policies & Legal Standards"
        description="Explore Bingooo customer policies: pan-India delivery, 7-day exchanges, cancellations, data privacy, and size guides."
      />
      <div className="max-w-[1100px] mx-auto px-4 sm:px-8 space-y-12">

        {/* ─── Breadcrumb & Header ─── */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#737373]">
            <Link to="/" className="py-1.5 hover:text-[#111111] transition-colors">Home</Link>
            <span>/</span>
            <span className="text-[#111111] font-semibold">Policies &amp; Standards</span>
          </div>

          <h1 className="font-heading font-bold tracking-tight text-4xl sm:text-5xl text-[#111111]">
            Store Policies &amp; Legal Hub
          </h1>

          <p className="text-sm sm:text-base text-[#737373] leading-relaxed">
            Transparent, customer-first standards governing your orders, custom printing, doorstep exchanges, and privacy.
          </p>
        </div>

        {/* ─── Policies Grid ─── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {POLICY_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <m.div
                key={card.to}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, type: 'spring', stiffness: 350, damping: 25 }}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                className="rounded-2xl"
              >
                <Link
                  to={card.to}
                  className="p-6 rounded-2xl bg-white hover:bg-[#FAFAFA] border border-[#E5E5E5] hover:border-[#111111]/40 transition-all flex flex-col justify-between group shadow-sm hover:shadow-md h-full"
                >
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] text-[#111111] flex items-center justify-center group-hover:bg-[#111111] group-hover:text-white group-hover:border-[#111111] transition-colors">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-heading font-bold tracking-tight text-xl text-[#111111] group-hover:text-[#111111] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#737373] leading-relaxed">
                      {card.desc}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#E5E5E5] flex items-center justify-between text-xs font-bold text-[#111111] group-hover:text-[#111111] uppercase tracking-wider">
                    <span>Read Full Policy</span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                  </div>
                </Link>
              </m.div>
            );
          })}
        </div>

        {/* ─── Need Quick Help? ─── */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#FAFAFA] border border-[#E5E5E5] flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="font-heading font-bold tracking-tight text-2xl text-[#111111]">Have questions regarding a specific order?</h3>
            <p className="text-xs text-[#737373]">Our customer concierge is available 6 days a week to assist you.</p>
          </div>

          <div className="flex items-center gap-3">
            <m.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/faq"
                className="inline-block px-5 py-2.5 rounded-full bg-white hover:bg-[#FAFAFA] text-[#111111] border border-[#E5E5E5] text-xs font-semibold transition-all shadow-xs"
              >
                Browse FAQ
              </Link>
            </m.div>
            <m.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/contact"
                className="inline-block px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold transition-all shadow-sm"
              >
                Contact Desk
              </Link>
            </m.div>
          </div>
        </div>

      </div>
    </div>
  );
}
