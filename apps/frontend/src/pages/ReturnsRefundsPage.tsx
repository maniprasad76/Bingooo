import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/common/SEO';
import { triggerHaptic } from '../lib/native/capacitorBridge';
import { WhatsAppIcon } from '../components/ui/SocialIcons';
import { getWhatsAppUrl } from '../lib/social';
import {
  RefreshCw,
  Truck,
  ShieldCheck,
  CreditCard,
  ArrowRight,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  PackageCheck,
  Clock,
  Sparkles,
  HelpCircle,
  FileText,
  Mail,
  MapPin,
  ExternalLink,
} from 'lucide-react';

const RETURN_STEPS = [
  {
    step: '01',
    label: 'REQUEST',
    title: 'Lodge in 60 Seconds',
    desc: 'Navigate to Account > Orders and select "Exchange Size", or drop your Order ID to our WhatsApp concierge desk.',
    highlight: 'No paper forms or printing required',
  },
  {
    step: '02',
    label: 'PICKUP',
    title: 'Doorstep Courier Arrival',
    desc: 'Our logistics courier (Blue Dart / Delhivery / DTDC) arrives at your door within 24–48 hours to collect the packed piece.',
    highlight: 'Sealed tamper-proof bag provided at doorstep',
  },
  {
    step: '03',
    label: 'FULFILLMENT',
    title: 'Fresh Dispatch or 24H Refund',
    desc: 'Your replacement size dispatches immediately from our Srikakulam atelier, or your full refund is credited via UPI/source.',
    highlight: 'Zero restocking or hidden deductions',
  },
];

const FAQS = [
  {
    question: 'How and when do refunds get processed?',
    answer:
      'All orders are processed through our encrypted Razorpay gateway. Once reverse pickup is verified and inspected by our atelier team, refunds are credited directly back to your original payment method (UPI account or bank card) within 24 to 48 hours.',
  },
  {
    question: 'How long does a size exchange take from pickup to delivery?',
    answer:
      'Once your reverse pickup is handed over to the courier executive, our system automatically initiates dispatch of your replacement size from our Srikakulam atelier. Most exchanges are completed door-to-door within 3 to 6 business days depending on your pincode.',
  },
  {
    question: 'Can I exchange for a completely different style or colorway?',
    answer:
      'Yes. If the size you need is out of stock, or if you prefer an alternate colorway or product of equal value, our atelier concierge desk can process a direct swap. Alternatively, we can issue an instant Bingooo Atelier store credit with lifetime validity.',
  },
  {
    question: 'What exact condition must the garment be in to pass inspection?',
    answer:
      'Garments must be unworn, unwashed, unaltered, and free from perfume, body spray, deodorant residue, or smoke stains. The original Bingooo brand tags, care labels, and poly packaging must be returned intact. Trying on the garment for fit is of course completely welcomed.',
  },
  {
    question: 'What is the refund timeline for Prepaid orders (Card / UPI / Net Banking)?',
    answer:
      'Prepaid refunds are initiated via Razorpay immediately upon return inspection. UPI payments typically reflect within 2 to 24 hours. Credit card, debit card, and net banking transactions reflect within 3 to 5 business days, subject to your issuing bank’s settlement cycle.',
  },
  {
    question: 'What if my package arrives damaged, flawed, or misprinted?',
    answer:
      'We stand behind every seam. If an item arrives damaged, defective, with flawed stitching, or with any print error, take 1 or 2 quick photos and message our concierge within 48 hours of delivery. We bypass regular inspection, ship an immediate fresh replacement via air priority, or issue a 100% instant refund with zero fees.',
  },
  {
    question: 'What if the courier misses the reverse pickup slot?',
    answer:
      'Courier executives make up to 2 attempts. If a pickup fails due to address access or unexpected courier delay, our logistics team automatically re-triggers a priority slot or routes an alternate partner within 24 hours. You can also nudge us on WhatsApp for an immediate manual dispatch push.',
  },
];

export function ReturnsRefundsPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    triggerHaptic('light');
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <main className="bg-[#FFFFFF] text-[#111111] font-sans antialiased selection:bg-[#111111] selection:text-white">
      <SEO
        title="Returns & Refunds Policy — BINGOOO Atelier"
        description="Learn about Bingooo's hassle-free 7-day doorstep size exchange policy, reverse courier pickups across 19,000+ Indian pincodes, and rapid 24h refund timelines."
        canonical="https://www.bingooo.co.in/returns-refunds"
      />

      {/* =======================================================
           TOP BREADCRUMB & LOGISTICS LIVE STATUS
      ======================================================= */}
      <div className="border-b border-[#E5E5E5] bg-[#F5F5F5]/60 px-4 sm:px-8 py-3 text-[11px]">
        <div className="container-bingooo flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono uppercase tracking-wider text-[#737373]">
            <Link to="/" className="py-1.5 hover:text-[#111111] transition-colors">HOME</Link>
            <span>/</span>
            <span className="text-[#737373]">POLICIES</span>
            <span>/</span>
            <span className="text-[#111111] font-bold">RETURNS & EXCHANGES</span>
          </nav>
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-wider text-[#111111] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#111111] animate-pulse" />
            <span>REVERSE LOGISTICS ACTIVE ACROSS 19,000+ PINCODES</span>
          </div>
        </div>
      </div>

      {/* =======================================================
           HERO SECTION: EDITORIAL SPLIT
      ======================================================= */}
      <section className="min-h-[620px] lg:min-h-[680px] grid grid-cols-1 lg:grid-cols-[48%_52%] border-b border-[#E5E5E5]">
        {/* Left Editorial Copy */}
        <div className="flex flex-col justify-center py-12 px-6 sm:px-10 lg:py-[clamp(50px,7vw,100px)] lg:px-[clamp(30px,5vw,80px)] bg-[#FFFFFF]">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 bg-[#FAFAFA] border border-[#E5E5E5] text-[#111111] text-[10px] font-bold tracking-[0.18em] uppercase rounded-full mb-4">
            <Sparkles className="w-3 h-3 text-[#111111]" />
            <span>Atelier Promise • 7-Day Doorstep Exchange</span>
          </div>

          <h1 className="my-2 mb-6 font-heading font-bold tracking-tight text-[clamp(42px,5.8vw,78px)] leading-[1.04] text-[#111111]">
            <span className="block">Perfect Fit.</span>
            <span className="block">Doorstep Pickup.</span>
            <span className="block text-[#111111]">Zero Friction.</span>
          </h1>

          <p className="max-w-[480px] m-0 mb-8 text-[#737373] text-[13px] leading-[1.8]">
            Every Bingooo garment is cut with heavyweight structure and architectural precision. If the size or fit isn't right, our reverse logistics network picks up straight from your doorstep — no post office runs, no printing slips, and no friction.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <Link
              to="/account/orders"
              onClick={() => triggerHaptic('light')}
              className="rounded-full bg-[#111111] hover:bg-[#262626] text-white px-6 py-3 text-xs font-semibold inline-flex items-center gap-2 transition-colors shadow-sm"
            >
              <span>Initiate Size Exchange</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <a
              href={getWhatsAppUrl('Hi Bingooo, I would like to arrange an exchange or return for my order.')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerHaptic('light')}
              className="rounded-full border border-[#E5E5E5] bg-white hover:bg-[#FAFAFA] text-[#111111] px-6 py-3 text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#111111]" />
              <span>WhatsApp Atelier</span>
            </a>
          </div>

          {/* Quick SLA Badges */}
          <div className="grid grid-cols-3 gap-2 pt-6 border-t border-[#E5E5E5]">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase text-[#111111]">Window</span>
              <span className="text-[12px] font-bold text-[#737373]">7 Calendar Days</span>
            </div>
            <div className="flex flex-col border-l border-[#E5E5E5] pl-3">
              <span className="text-[10px] font-bold uppercase text-[#111111]">Pickup</span>
              <span className="text-[12px] font-bold text-[#737373]">Doorstep Handover</span>
            </div>
            <div className="flex flex-col border-l border-[#E5E5E5] pl-3">
              <span className="text-[10px] font-bold uppercase text-[#111111]">Refund</span>
              <span className="text-[12px] font-bold text-[#111111]">Direct UPI / Source</span>
            </div>
          </div>
        </div>

        <div className="relative min-h-[260px] lg:min-h-full bg-[#111111] text-white p-8 sm:p-12 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-neutral-800">
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-400">
            VERIFIED EXCHANGE PROCESS
          </div>
          <div className="my-auto py-6">
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              7-Day Defect &amp; Sizing Protection
            </div>
            <p className="mt-3 text-xs sm:text-sm text-neutral-400 max-w-sm">
              Free doorstep pickup across India with fast size replacement or source-account refund.
            </p>
          </div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
            Srikakulam Workshop &middot; Verified Process
          </div>
        </div>
      </section>

      {/* =======================================================
           KEY METRICS / SLA STRIP
      ======================================================= */}
      <section className="bg-[#FFFFFF] border-b border-[#E5E5E5]">
        <div className="container-bingooo">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E5E5]">
            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">EXCHANGE PERIOD</span>
                <Clock className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <div className="text-[clamp(36px,4vw,56px)] font-extrabold tracking-[-0.06em] leading-none text-[#111111]">
                  7 DAYS
                </div>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                  Complimentary Doorstep Size Exchange
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">REVERSE COURIER</span>
                <Truck className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <div className="text-[clamp(36px,4vw,56px)] font-extrabold tracking-[-0.06em] leading-none text-[#111111]">
                  24–48H
                </div>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                  Doorstep Courier Pickup Window
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">GARMENT DEFECTS</span>
                <ShieldCheck className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <div className="text-[clamp(36px,4vw,56px)] font-extrabold tracking-[-0.06em] leading-none text-[#111111]">
                  100%
                </div>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                  Flawless Garment & Print Guarantee
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">REFUND DISPATCH</span>
                <CreditCard className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <div className="text-[clamp(36px,4vw,56px)] font-extrabold tracking-[-0.06em] leading-none text-[#111111]">
                  24H
                </div>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                  UPI / Source Account Payout Post-Scan
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           THREE-STEP REVERSE LOGISTICS TIMELINE
      ======================================================= */}
      <section className="py-20 lg:py-28 bg-[#FAFAFA] border-b border-[#E5E5E5]" id="exchange-process">
        <div className="container-bingooo">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-14 gap-6">
            <div>
              <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#111111] mb-2">
                The Logistics Workflow
              </div>
              <h2 className="m-0 font-heading font-bold tracking-tight text-[clamp(36px,5vw,56px)] leading-[1.04] text-[#111111]">
                Three Steps.<br />
                Zero Paperwork.
              </h2>
            </div>
            <p className="max-w-[360px] m-0 text-[#737373] text-[12px] leading-[1.8]">
              We coordinate end-to-end courier transit directly from your residence or office. No post office visits, no label printing, and no hidden freight charges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {RETURN_STEPS.map((step) => (
              <article key={step.step} className="p-8 sm:p-10 bg-white border border-[#E5E5E5] rounded-2xl flex flex-col justify-between min-h-[300px] shadow-sm transition-transform hover:-translate-y-1">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-[#111111] text-xs font-bold tracking-wider uppercase">
                      Step {step.step}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-0.5 rounded-full bg-[#FAFAFA] border border-[#E5E5E5] text-[#111111]">
                      {step.label}
                    </span>
                  </div>
                  <h3 className="mb-3 font-heading font-bold tracking-tight text-2xl text-[#111111]">
                    {step.title}
                  </h3>
                  <p className="text-[#737373] text-[12px] leading-[1.8]">
                    {step.desc}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-[#E5E5E5]/60 flex items-center gap-2 text-xs font-semibold text-[#111111]">
                  <CheckCircle2 className="w-4 h-4 text-[#111111] shrink-0" />
                  <span>{step.highlight}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/account/orders"
              onClick={() => triggerHaptic('light')}
              className="rounded-full bg-[#111111] hover:bg-[#262626] text-white px-7 py-3 text-xs font-semibold inline-flex items-center gap-2 transition-colors shadow-sm"
            >
              <PackageCheck className="w-4 h-4" />
              <span>Start Your Exchange Request Now</span>
            </Link>
          </div>
        </div>
      </section>

      {/* =======================================================
           CATEGORY BREAKDOWN: STANDARD VS ON-DEMAND CUSTOM
      ======================================================= */}
      <section className="py-20 lg:py-28 bg-[#FFFFFF] border-b border-[#E5E5E5]">
        <div className="container-bingooo">
          <div className="text-center max-w-[700px] mx-auto mb-14">
            <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#111111] mb-2">
              Product Coverage Criteria
            </div>
            <h2 className="font-heading font-bold tracking-tight text-[clamp(32px,4.5vw,52px)] leading-[1.06] text-[#111111]">
              What Is Eligible for Return?
            </h2>
            <p className="text-[#737373] text-[13px] leading-[1.8] mt-4">
              To maintain the highest standards of hygiene and artisanal precision, here is our straightforward breakdown between off-the-rack and bespoke pieces.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Card 1: Standard Atelier Garments */}
            <div className="p-8 sm:p-10 bg-white border border-[#E5E5E5] rounded-2xl flex flex-col justify-between shadow-sm">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAFAFA] border border-[#E5E5E5] text-[10px] font-bold uppercase tracking-wider text-[#111111] mb-6">
                  <RefreshCw className="w-3.5 h-3.5 text-[#111111]" />
                  <span>Off-the-Rack Collection</span>
                </div>

                <h3 className="font-heading font-bold tracking-tight text-3xl text-[#111111] mb-3">
                  Standard Heavyweight Apparel
                </h3>
                <p className="text-[#737373] text-[13px] leading-[1.8] mb-6">
                  Includes all standard catalog pieces: Heavyweight Crewneck Tees, Oversized Hoodies, Vintage Acid Washed Garments, Boxy Polos, and Sweatpants.
                </p>

                <ul className="space-y-3 text-xs text-[#111111]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                    <span><strong>7-Day Window:</strong> Initiate within 7 days of confirmed delivery.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                    <span><strong>Doorstep Pickup:</strong> Free reverse pickup across 19,000+ Indian pincodes.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                    <span><strong>Flexible Modes:</strong> Exchange size, swap for another piece, or receive 100% refund.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                    <span><strong>Condition:</strong> Unworn, unwashed, with original atelier tags and polybag intact.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-[#E5E5E5]">
                <Link
                  to="/account/orders"
                  className="text-xs font-semibold text-[#111111] hover:text-[#111111] hover:underline"
                >
                  View Your Eligible Orders →
                </Link>
              </div>
            </div>

            {/* Card 2: On-Demand Custom DTF Pieces */}
            <div className="p-8 sm:p-10 bg-[#111111] text-white border border-[#111111] rounded-2xl flex flex-col justify-between shadow-sm">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold uppercase tracking-wider text-[#FFFFFF] mb-6">
                  <Sparkles className="w-3.5 h-3.5 text-[#111111]" />
                  <span>On-Demand Custom Work</span>
                </div>

                <h3 className="font-heading font-bold tracking-tight text-3xl text-white mb-3">
                  Bespoke DTF Printed Apparel
                </h3>
                <p className="text-[#FFFFFF]/85 text-[13px] leading-[1.8] mb-6">
                  Items tailored and heat-cured specifically to your artwork upload. Because these items are manufactured on demand, they cannot be returned for subjective change of mind.
                </p>

                <ul className="space-y-3 text-xs text-white/90">
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                    <span><strong>100% Defect Protection:</strong> Misprinted, misaligned, or peeled prints are fully covered.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                    <span><strong>Free Instant Reprint:</strong> Flawed pieces are remade and shipped via express priority air.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                    <span><strong>Zero-Friction Refund:</strong> If a reprint does not satisfy, receive a full 100% refund.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-[#F2C94C] shrink-0 mt-0.5" />
                    <span><strong>Sizing Note:</strong> Please consult our precise sizing chart before custom printing.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/15">
                <Link
                  to="/artwork-guidelines"
                  className="text-xs font-semibold text-white hover:text-[#FFFFFF] hover:underline"
                >
                  REVIEW ARTWORK SPECIFICATIONS →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           INTERACTIVE FAQ ACCORDION
      ======================================================= */}
      <section className="py-20 lg:py-28 bg-[#F5F5F5] border-b border-[#E5E5E5]">
        <div className="container-bingooo max-w-[900px] mx-auto">
          <div className="text-center mb-12">
            <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#737373] mb-2 font-mono">
              FREQUENTLY ASKED QUESTIONS
            </div>
            <h2 className="text-[clamp(32px,4.5vw,56px)] font-extrabold leading-[0.9] tracking-[-0.06em] uppercase text-[#111111]">
              COMMON QUESTIONS & ANSWERS
            </h2>
            <p className="text-[#737373] text-[13px] leading-[1.8] mt-3">
              Clear answers on logistics timelines, payment deposits, and sizing swaps.
            </p>
          </div>

          <div className="border-t border-[#E5E5E5] divide-y divide-[#E5E5E5]">
            {FAQS.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div key={idx} className="transition-colors hover:bg-[#FFFFFF]/50">
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full py-5 px-4 text-left flex items-center justify-between gap-4 font-extrabold uppercase tracking-tight text-sm sm:text-base text-[#111111] focus:outline-none"
                    aria-expanded={isOpen}
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#111111]">0{idx + 1}.</span>
                      <span>{faq.question}</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#111111] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#111111]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-6 pt-1 text-[13px] leading-[1.8] text-[#737373] border-l-2 border-[#111111] ml-4 mb-2 bg-[#FAFAFA] p-4 rounded-xl">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-10 p-6 bg-[#FAFAFA] border border-[#E5E5E5] rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-[#111111] shrink-0" />
              <div>
                <div className="font-bold uppercase text-xs text-[#111111]">
                  Have a question not answered here?
                </div>
                <div className="text-[#737373] text-[11px]">
                  Our Srikakulam atelier team responds in under 15 minutes on WhatsApp.
                </div>
              </div>
            </div>
            <a
              href={getWhatsAppUrl('Hi Bingooo, I have a specific question regarding returns/exchanges.')}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[#E5E5E5] bg-white hover:bg-[#FAFAFA] text-[#111111] px-5 py-2.5 text-xs font-semibold transition-colors"
            >
              Chat with Concierge →
            </a>
          </div>
        </div>
      </section>

      {/* =======================================================
           SELF-SERVICE ACTION CENTER & CONCIERGE
      ======================================================= */}
      <section className="py-20 lg:py-28 bg-[#FFFFFF] border-b border-[#E5E5E5]">
        <div className="container-bingooo">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Action 1: Self-Service Order Hub */}
            <div className="p-8 sm:p-10 bg-white border border-[#E5E5E5] rounded-2xl flex flex-col justify-between shadow-sm">
              <div>
                <div className="text-[10px] font-bold uppercase text-[#111111] tracking-[0.2em] mb-2">
                  Self-Service Hub
                </div>
                <h3 className="font-heading font-bold tracking-tight text-3xl text-[#111111] mb-3">
                  Manage or Exchange Orders
                </h3>
                <p className="text-[#737373] text-[13px] leading-[1.8] mb-6">
                  Log in with your registered phone number or email to view past orders, request doorstep pickup, or download your invoices.
                </p>

                <div className="space-y-3 font-mono text-[11px] text-[#111111] mb-8">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#111111]" />
                    <span>Real-time tracking of reverse courier executive</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#111111]" />
                    <span>1-click size swap selection</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#111111]" />
                    <span>Direct Razorpay UPI payout status updates</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/account/orders"
                  onClick={() => triggerHaptic('light')}
                  className="btn btn-black inline-flex items-center gap-2"
                >
                  <PackageCheck className="w-4 h-4" />
                  <span>GO TO MY ORDERS</span>
                </Link>
                <Link
                  to="/track-order"
                  onClick={() => triggerHaptic('light')}
                  className="btn btn-outline inline-flex items-center gap-2"
                >
                  <Truck className="w-4 h-4" />
                  <span>TRACK PARCEL</span>
                </Link>
              </div>
            </div>

            {/* Action 2: Atelier Concierge Desk */}
            <div className="p-8 sm:p-10 bg-[#FAFAFA] border border-[#E5E5E5] rounded-2xl flex flex-col justify-between shadow-sm">
              <div>
                <div className="text-[10px] font-bold uppercase text-[#111111] tracking-[0.2em] mb-2">
                  Atelier Assistance
                </div>
                <h3 className="font-heading font-bold tracking-tight text-3xl text-[#111111] mb-3">
                  Direct Tailor Support Desk
                </h3>
                <p className="text-[#737373] text-[13px] leading-[1.8] mb-6">
                  Need personalized advice on sizing before exchanging? Speak directly with our production coordinators and tailors.
                </p>

                <div className="space-y-4 text-[12px] mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0">
                      <WhatsAppIcon className="w-4 h-4 text-[#111111]" />
                    </div>
                    <div>
                      <div className="font-bold text-[#111111] uppercase">WhatsApp Concierge (Fastest)</div>
                      <div className="text-[#737373] font-mono text-[11px]"><a href="https://wa.me/917981787317" target="_blank" rel="noopener noreferrer" className="underline">+91 79817 87317</a> • 9:00 AM – 9:00 PM IST</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-[#111111] uppercase">Official Email Inquiries</div>
                      <div className="text-[#737373] font-mono text-[11px]">bingooo.sklm@gmail.com • 24-hour response</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4 text-[#111111]" />
                    </div>
                    <div>
                      <div className="font-bold text-[#111111] uppercase">Atelier Dispatch Workshop</div>
                      <div className="text-[#737373] font-mono text-[11px]">Srikakulam, Andhra Pradesh 532410, India</div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <a
                  href={getWhatsAppUrl('Hi Bingooo Atelier, I need help with an exchange/return request.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerHaptic('medium')}
                  className="rounded-full bg-[#111111] hover:bg-[#262626] text-white px-6 py-3 text-xs font-semibold inline-flex items-center justify-center gap-2 w-full sm:w-auto transition-colors shadow-sm"
                >
                  <WhatsAppIcon className="w-4 h-4 text-[#111111]" />
                  <span>Start WhatsApp Chat</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           STATUTORY COMPLIANCE & LEGAL NOTICE
      ======================================================= */}
      <section className="py-12 bg-[#FFFFFF] border-b border-[#E5E5E5]">
        <div className="container-bingooo max-w-[900px] mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-3 text-[#737373] text-[11px] font-mono uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            <span>STATUTORY COMPLIANCE • CONSUMER PROTECTION ACT (INDIA)</span>
          </div>
          <p className="text-[#737373] text-[11px] leading-[1.7] max-w-[760px] mx-auto">
            Governed by the Consumer Protection (E-Commerce) Rules, 2020. Bingooo Atelier ensures all returns, exchanges, and refunds are processed within statutory timelines without unjustified demur. For grievances, contact our designated Grievance Officer at <a href="mailto:bingooo.sklm@gmail.com" className="underline font-bold text-[#111111]">bingooo.sklm@gmail.com</a>.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-4 text-[10px] font-mono uppercase tracking-wider text-[#737373]">
            <Link to="/terms" className="hover:text-[#111111] underline">TERMS OF SERVICE</Link>
            <span>•</span>
            <Link to="/privacy" className="hover:text-[#111111] underline">PRIVACY POLICY</Link>
            <span>•</span>
            <Link to="/shipping-policy" className="hover:text-[#111111] underline">SHIPPING POLICY</Link>
            <span>•</span>
            <Link to="/artwork-guidelines" className="hover:text-[#111111] underline">ARTWORK GUIDELINES</Link>
          </div>
        </div>
      </section>

      {/* =======================================================
           BOTTOM CALLOUT BANNER (Atelier Red)
      ======================================================= */}
      <section className="py-20 lg:py-24 px-5 bg-[#111111] text-white text-center">
        <div className="container-bingooo max-w-[800px] mx-auto">
          <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#FFFFFF]/80 mb-3">
            Doorstep Reverse Logistics
          </div>

          <h2 className="my-2 mb-6 font-heading font-bold tracking-tight text-[clamp(38px,6vw,74px)] leading-[1.04] text-white">
            Need a Size Swap<br />
            or Rapid Refund?
          </h2>

          <p className="max-w-[480px] mx-auto mb-8 text-[#FFFFFF]/85 text-[13px] leading-[1.8]">
            We will book your reverse courier within minutes. Experience zero-friction service from India's heavyweight custom apparel atelier.
          </p>

          <div className="flex flex-wrap justify-center items-center gap-4">
            <Link
              to="/account/orders"
              onClick={() => triggerHaptic('medium')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-8 rounded-full bg-white text-[#111111] text-xs font-bold uppercase tracking-wider hover:bg-[#FAFAFA] hover:-translate-y-0.5 transition-all shadow-md"
            >
              <PackageCheck className="w-4 h-4" />
              <span>Manage My Orders →</span>
            </Link>

            <a
              href={getWhatsAppUrl('Hi Bingooo Atelier, I need urgent assistance with an order exchange/refund.')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerHaptic('medium')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-8 rounded-full border border-white/25 bg-white/10 text-white text-xs font-bold uppercase tracking-wider hover:bg-white/20 hover:-translate-y-0.5 transition-all shadow-md"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#111111]" />
              <span>WhatsApp Concierge</span>
              <ExternalLink className="w-3 h-3 text-white/75" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ReturnsRefundsPage;
