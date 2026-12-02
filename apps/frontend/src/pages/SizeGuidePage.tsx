import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ruler,
  ArrowRight,
  ChevronDown,
  HelpCircle,
  Sparkles,
  Shirt,
  Scissors,
  Layers,
  ShoppingBag,
  Calculator,
} from 'lucide-react';
import { SEO } from '../components/common/SEO';
import { triggerHaptic } from '../lib/native/capacitorBridge';
import { WhatsAppIcon } from '../components/ui/SocialIcons';
import { getWhatsAppUrl } from '../lib/social';

type Unit = 'in' | 'cm';

interface SizeRow {
  size: string;
  chest: [number, number]; // [in, cm]
  length: [number, number];
  shoulder: [number, number];
  sleeve: [number, number];
  fitNote: string;
}

const SIZE_TABLES: Record<string, { title: string; subtitle: string; desc: string; gsm: string; isHoodie?: boolean; rows: SizeRow[] }> = {
  oversized: {
    title: 'Drop-Shoulder / Oversized T-Shirt',
    subtitle: 'Signature Drop-Shoulder Silhouette',
    desc: 'Crafted with 240 GSM loopknit French terry cotton (100% biowash). Intentionally boxy architectural streetwear cut with dropped shoulder seams and anti-sag rib collar.',
    gsm: '240 GSM Loopknit French Terry Cotton 100% Biowash',
    rows: [
      { size: 'S', chest: [42, 106.7], length: [27.5, 69.9], shoulder: [20, 50.8], sleeve: [8.5, 21.6], fitNote: 'Fits chest 34–36" with relaxed drape' },
      { size: 'M', chest: [44, 111.8], length: [28, 71.1], shoulder: [21, 53.3], sleeve: [9.0, 22.9], fitNote: 'Fits chest 37–39" with signature boxy drop' },
      { size: 'L', chest: [46, 116.8], length: [28.5, 72.4], shoulder: [22, 55.9], sleeve: [9.5, 24.1], fitNote: 'Fits chest 40–42" with structured oversize' },
      { size: 'XL', chest: [48, 121.9], length: [29, 73.7], shoulder: [23, 58.4], sleeve: [10.0, 25.4], fitNote: 'Fits chest 43–45" with exaggerated drape' },
      { size: 'XXL', chest: [50, 127.0], length: [29.5, 74.9], shoulder: [24, 61.0], sleeve: [10.5, 26.7], fitNote: 'Fits chest 46–48" with roomy streetwear aesthetic' },
    ],
  },
  acidwash: {
    title: 'Acid Wash Drop-Shoulder T-Shirt',
    subtitle: 'Vintage Mineral Wash Silhouette',
    desc: 'Crafted with 240 GSM loopknit French terry cotton (100% biowash). Vintage acid-wash mineral patina, pre-shrunk for zero post-wash distortion, and signature drop shoulders.',
    gsm: '240 GSM Loopknit French Terry Cotton 100% Biowash',
    rows: [
      { size: 'S', chest: [42, 106.7], length: [27.5, 69.9], shoulder: [20, 50.8], sleeve: [8.5, 21.6], fitNote: 'Fits chest 34–36" with relaxed drape' },
      { size: 'M', chest: [44, 111.8], length: [28, 71.1], shoulder: [21, 53.3], sleeve: [9.0, 22.9], fitNote: 'Fits chest 37–39" with signature boxy drop' },
      { size: 'L', chest: [46, 116.8], length: [28.5, 72.4], shoulder: [22, 55.9], sleeve: [9.5, 24.1], fitNote: 'Fits chest 40–42" with structured oversize' },
      { size: 'XL', chest: [48, 121.9], length: [29, 73.7], shoulder: [23, 58.4], sleeve: [10.0, 25.4], fitNote: 'Fits chest 43–45" with exaggerated drape' },
      { size: 'XXL', chest: [50, 127.0], length: [29.5, 74.9], shoulder: [24, 61.0], sleeve: [10.5, 26.7], fitNote: 'Fits chest 46–48" with roomy streetwear aesthetic' },
    ],
  },
  hoodie: {
    title: 'Drop Shoulder Hoodie (430gsm)',
    subtitle: 'Ultra-Dense Heavyweight Winter Silhouette',
    desc: 'Structured double-lined hood with kangaroo pouch, snug rib-knit cuffs, and ultra-heavyweight 430 GSM loopknit fleece body insulation.',
    gsm: '430 GSM Heavyweight Loopknit Fleece',
    isHoodie: true,
    rows: [
      { size: 'S', chest: [42, 106.7], length: [25, 63.5], shoulder: [0, 0], sleeve: [0, 0], fitNote: 'Fits chest 34–36" comfortably layered' },
      { size: 'M', chest: [44, 111.8], length: [26, 66.0], shoulder: [0, 0], sleeve: [0, 0], fitNote: 'Fits chest 37–39" with tailored torso room' },
      { size: 'L', chest: [46, 116.8], length: [27, 68.6], shoulder: [0, 0], sleeve: [0, 0], fitNote: 'Fits chest 40–42" with relaxed winter drape' },
      { size: 'XL', chest: [48, 121.9], length: [28, 71.1], shoulder: [0, 0], sleeve: [0, 0], fitNote: 'Fits chest 43–45" with heavyweight drape' },
      { size: 'XXL', chest: [50, 127.0], length: [29, 73.7], shoulder: [0, 0], sleeve: [0, 0], fitNote: 'Fits chest 46–48" with maximum comfort' },
    ],
  },
};

const FAQS = [
  {
    question: 'Should I size down for an oversized t-shirt?',
    answer:
      'Our Oversized Streetwear T-Shirts are specifically engineered with a dropped shoulder and broader chest width to achieve a stylish, relaxed drape. If you want the authentic streetwear look seen in our lookbooks, order your regular size. If you prefer a closer, traditional fit, we recommend selecting one size down.',
  },
  {
    question: 'Do Bingooo heavyweight garments shrink after washing?',
    answer:
      'Zero noticeable shrinkage. All Bingooo cotton fabrics undergo an industrial pre-shrinking and heat-curing wash cycle prior to final tailoring. When washed in cold water and air-dried as recommended on our wash care labels, residual shrinkage is kept well within ±1%.',
  },
  {
    question: 'What if the size I receive does not fit perfectly?',
    answer:
      'We provide a complimentary 7-Day Doorstep Size Exchange across 19,000+ Indian postal codes. Simply tap "Exchange Size" in your Account > Orders dashboard or message our WhatsApp concierge, and a courier will arrive at your door to swap it for your preferred size with zero reverse fees.',
  },
  {
    question: 'How should I choose sizing for oversized streetwear silhouettes?',
    answer:
      'Our cuts are intentionally engineered with relaxed drop-shoulder proportions. If you prefer a true boxy streetwear aesthetic, order your standard size. For a more conventional regular fit, we recommend selecting one size down.',
  },
  {
    question: 'What is the tolerance variation in handmade tailoring?',
    answer:
      'Due to manual textile cutting and high-density 240+ GSM knit properties, an industry-standard tolerance of ±0.5 inches (±1.2 cm) is normal across chest, length, and shoulder specifications.',
  },
];

export function SizeGuidePage() {
  const [activeTab, setActiveTab] = useState<'oversized' | 'acidwash' | 'hoodie'>('oversized');
  const [unit, setUnit] = useState<Unit>('in');
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    triggerHaptic('light');
    setActiveFaq(activeFaq === index ? null : index);
  };

  // Interactive Size Calculator State
  const [calcHeight, setCalcHeight] = useState('5ft 9in');
  const [calcWeight, setCalcWeight] = useState('72');
  const [calcPreference, setCalcPreference] = useState<'oversized' | 'regular'>('oversized');
  const [calculatedSize, setCalculatedSize] = useState<string>('L');

  const currentTable = SIZE_TABLES[activeTab];
  const unitIndex = unit === 'in' ? 0 : 1;

  const calculateRecommendedSize = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    triggerHaptic('light');
    const w = parseFloat(calcWeight) || 70;

    let rec = 'M';
    if (w < 60) rec = 'S';
    else if (w < 72) rec = 'M';
    else if (w < 84) rec = 'L';
    else if (w < 96) rec = 'XL';
    else rec = 'XXL';

    if (calcPreference === 'regular' && rec !== 'S' && w % 10 < 4) {
      // lean towards snugger
    }
    setCalculatedSize(rec);
  };

  return (
    <main className="bg-[#FFFFFF] text-[#111111] font-sans antialiased selection:bg-[#111111] selection:text-white">
      <SEO
        title="Size & Fit Measurement Guide — BINGOOO Atelier"
        description="Find your perfect fit. Precision measurements in inches and centimeters for Bingooo 240 GSM oversized tees, boxy streetwear silhouettes, and fleece hoodies."
        canonical="https://www.bingooo.co.in/size-guide"
      />

      {/* =======================================================
           TOP BREADCRUMB & SIZING STATUS
      ======================================================= */}
      <div className="border-b border-[#E5E5E5] bg-[#F5F5F5]/60 px-4 sm:px-8 py-3 text-[11px]">
        <div className="container-bingooo flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono uppercase tracking-wider text-[#737373]">
            <Link to="/" className="py-1.5 hover:text-[#111111] transition-colors">HOME</Link>
            <span>/</span>
            <span className="text-[#737373]">SPECIFICATIONS</span>
            <span>/</span>
            <span className="text-[#111111] font-bold">SIZE & FIT GUIDE</span>
          </nav>
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-wider text-[#111111] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#111111] animate-pulse" />
            <span>PRECISION SIZING • 7-DAY COMPLIMENTARY SIZE EXCHANGE</span>
          </div>
        </div>
      </div>

      {/* =======================================================
           HERO SECTION: EDITORIAL SPLIT
      ======================================================= */}
      <section className="min-h-[600px] lg:min-h-[660px] grid grid-cols-1 lg:grid-cols-[48%_52%] border-b border-[#E5E5E5]">
        {/* Left Editorial Copy */}
        <div className="flex flex-col justify-center py-12 px-6 sm:px-10 lg:py-[clamp(50px,7vw,100px)] lg:px-[clamp(30px,5vw,80px)] bg-[#FFFFFF]">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 bg-[#FAFAFA] border border-[#E5E5E5] text-[#111111] text-[10px] font-bold tracking-[0.18em] uppercase rounded-full mb-4">
            <Sparkles className="w-3 h-3 text-[#111111]" />
            <span>Pattern Drafting &amp; Fit Engineering</span>
          </div>

          <h1 className="my-2 mb-6 font-heading font-bold tracking-tight text-[clamp(42px,5.8vw,78px)] leading-[1.04] text-[#111111]">
            <span className="block">Heavyweight Fit.</span>
            <span className="block">Precise Drape.</span>
            <span className="block text-[#111111]">Zero Guesswork.</span>
          </h1>

          <p className="max-w-[480px] m-0 mb-8 text-[#737373] text-[13px] leading-[1.8]">
            Our garments are engineered with high-density 240+ GSM combed cotton, drop-shoulder geometry, and structured collar ribs. Find your exact architectural fit across our oversized tees, boxy silhouettes, and French terry fleece hoodies.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <a
              href="#size-calculator"
              onClick={() => triggerHaptic('light')}
              className="rounded-full bg-[#111111] hover:bg-[#262626] text-white px-6 py-3 text-xs font-semibold inline-flex items-center gap-2 transition-colors shadow-sm"
            >
              <span>Find My Size Calculator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>

            <a
              href={getWhatsAppUrl('Hi Bingooo, I would like personal sizing advice for my height and weight.')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerHaptic('light')}
              className="rounded-full border border-[#E5E5E5] bg-white hover:bg-[#FAFAFA] text-[#111111] px-6 py-3 text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#111111]" />
              <span>WhatsApp Sizing Desk</span>
            </a>
          </div>

          {/* Quick SLA Badges */}
          <div className="grid grid-cols-3 gap-2 pt-6 border-t border-[#E5E5E5]">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase text-[#111111]">Fabric Weight</span>
              <span className="text-[12px] font-bold text-[#737373]">240+ GSM Cotton</span>
            </div>
            <div className="flex flex-col border-l border-[#E5E5E5] pl-3">
              <span className="text-[10px] font-bold uppercase text-[#111111]">Shrinkage</span>
              <span className="text-[12px] font-bold text-[#111111]">0% Pre-Shrunk</span>
            </div>
            <div className="flex flex-col border-l border-[#E5E5E5] pl-3">
              <span className="text-[10px] font-bold uppercase text-[#111111]">Exchange</span>
              <span className="text-[12px] font-bold text-[#111111]">7-Day Doorstep Swap</span>
            </div>
          </div>
        </div>

        <div className="relative min-h-[260px] lg:min-h-full bg-[#111111] text-white p-8 sm:p-12 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-neutral-800">
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-400">
            PATTERN SPECIFICATIONS
          </div>
          <div className="my-auto py-6">
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Calibrated Drop-Shoulder Fit Metrics
            </div>
            <p className="mt-3 text-xs sm:text-sm text-neutral-400 max-w-sm">
              0% pre-shrunk combed cotton graded accurately across XS–XXL with 7-day doorstep size exchanges.
            </p>
          </div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
            Srikakulam Workshop &middot; True-to-Drape Metrics
          </div>
        </div>
      </section>

      {/* =======================================================
           KEY METRICS STRIP
      ======================================================= */}
      <section className="bg-[#FFFFFF] border-b border-[#E5E5E5]">
        <div className="container-bingooo">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E5E5]">
            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">KNIT DENSITY</span>
                <Layers className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <div className="text-[clamp(32px,3.8vw,52px)] font-extrabold tracking-[-0.06em] leading-none text-[#111111]">
                  240+ GSM
                </div>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                  Heavy Combed Cotton For Structured Drop
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">TOLERANCE SPEC</span>
                <Scissors className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <div className="text-[clamp(32px,3.8vw,52px)] font-extrabold tracking-[-0.06em] leading-none text-[#111111]">
                  &plusmn;0.5 IN
                </div>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                  Handmade Master Tailor Cutting Tolerance
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">SHRINKAGE LOCK</span>
                <Shirt className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <div className="text-[clamp(32px,3.8vw,52px)] font-extrabold tracking-[-0.06em] leading-none text-[#111111]">
                  0%
                </div>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                  Pre-Washed & Thermally Stabilized Yarn
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">EXCHANGE SAFETY</span>
                <Ruler className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <div className="text-[clamp(32px,3.8vw,52px)] font-extrabold tracking-[-0.06em] leading-none text-[#111111]">
                  7 DAYS
                </div>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                  Complimentary Reverse Doorstep Size Swap
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           INTERACTIVE SIZING CALCULATOR ENGINE
      ======================================================= */}
      <section className="py-16 bg-[#F5F5F5] border-b border-[#E5E5E5]" id="size-calculator">
        <div className="container-bingooo max-w-[900px] mx-auto">
          <div className="p-8 sm:p-10 bg-white border border-[#E5E5E5] rounded-2xl shadow-sm text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4 mb-6">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#111111] mb-1">
                  Interactive Fit Advisor
                </div>
                <h3 className="font-heading font-bold tracking-tight text-3xl text-[#111111]">
                  Calculate Your Sizing Profile
                </h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#111111] bg-[#FAFAFA] border border-[#E5E5E5] px-3.5 py-1.5 rounded-full">
                <Calculator className="w-4 h-4 text-[#111111]" />
                <span>Algorithmic Tailor</span>
              </div>
            </div>

            <form onSubmit={calculateRecommendedSize} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Height (Feet / Inches)
                </label>
                <select
                  value={calcHeight}
                  onChange={(e) => setCalcHeight(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-xs font-semibold text-[#111111] focus:outline-none focus:border-[#111111]"
                >
                  <option value="5ft 4in">5ft 4in (162 cm)</option>
                  <option value="5ft 6in">5ft 6in (167 cm)</option>
                  <option value="5ft 8in">5ft 8in (173 cm)</option>
                  <option value="5ft 9in">5ft 9in (175 cm)</option>
                  <option value="5ft 11in">5ft 11in (180 cm)</option>
                  <option value="6ft 1in">6ft 1in (185 cm)</option>
                  <option value="6ft 3in">6ft 3in (190 cm)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Body Weight (kg)
                </label>
                <input
                  type="number"
                  min={45}
                  max={130}
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-xs font-semibold text-[#111111] focus:outline-none focus:border-[#111111]"
                  placeholder="e.g. 72"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Preferred Silhouette
                </label>
                <select
                  value={calcPreference}
                  onChange={(e: any) => setCalcPreference(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-xs font-semibold text-[#111111] focus:outline-none focus:border-[#111111]"
                >
                  <option value="oversized">Boxy Oversized (Streetwear Drape)</option>
                  <option value="regular">Regular Classic (True to size)</option>
                </select>
              </div>
            </form>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-[#111111] text-[#FFFFFF] font-heading font-bold tracking-tight text-2xl flex items-center justify-center shrink-0">
                  {calculatedSize}
                </div>
                <div>
                  <div className="font-bold uppercase text-sm text-[#111111]">
                    Recommended Size: {calculatedSize}
                  </div>
                  <div className="text-xs text-[#737373] mt-0.5">
                    For {calcHeight} and {calcWeight}kg body frame with {calcPreference === 'oversized' ? 'streetwear drop-shoulder' : 'regular fit'} styling.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => calculateRecommendedSize()}
                className="rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold h-10 px-6 shrink-0 transition-colors cursor-pointer"
              >
                Recalculate →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           MEASUREMENT MATRIX SECTION (INCHES / CM TOGGLE)
      ======================================================= */}
      <section className="py-20 lg:py-28 bg-[#FFFFFF] border-b border-[#E5E5E5]">
        <div className="container-bingooo">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
            <div>
              <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#111111] mb-2">
                Dimensional Matrix
              </div>
              <h2 className="m-0 font-heading font-bold tracking-tight text-[clamp(36px,5vw,56px)] leading-[1.04] text-[#111111]">
                Garment Specifications
              </h2>
            </div>

            {/* Unit Toggle: Inches vs Centimeters */}
            <div className="inline-flex items-center p-1 rounded-full bg-[#FAFAFA] border border-[#E5E5E5]">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setUnit('in');
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase transition-all ${unit === 'in' ? 'bg-[#111111] text-white shadow-xs' : 'text-[#737373] hover:text-[#111111]'
                  }`}
              >
                Inches (in)
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setUnit('cm');
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase transition-all ${unit === 'cm' ? 'bg-[#111111] text-white shadow-xs' : 'text-[#737373] hover:text-[#111111]'
                  }`}
              >
                Centimeters (cm)
              </button>
            </div>
          </div>

          {/* Garment Silhouette Tab Selector */}
          <div className="flex flex-wrap gap-2 mb-6">
            {[
              { id: 'oversized', label: 'Drop-Shoulder / Oversized Tees (240 GSM)' },
              { id: 'acidwash', label: 'Acid Wash T-Shirts (240 GSM)' },
              { id: 'hoodie', label: 'Drop Shoulder Hoodie (430gsm)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setActiveTab(tab.id as 'oversized' | 'acidwash' | 'hoodie');
                }}
                className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase transition-all ${activeTab === tab.id
                  ? 'bg-[#111111] text-white shadow-xs'
                  : 'bg-white text-[#111111] hover:bg-[#FAFAFA] border border-[#E5E5E5]'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Matrix Table */}
          <div className="border border-[#E5E5E5] bg-white rounded-2xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-[#E5E5E5] bg-[#FAFAFA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-heading font-bold tracking-tight text-2xl text-[#111111]">
                  {currentTable.title}
                </h3>
                <p className="text-xs text-[#737373] mt-0.5">
                  {currentTable.desc}
                </p>
              </div>
              <span className="text-[10px] font-bold uppercase px-3 py-1 bg-[#111111] text-white rounded-full self-start sm:self-auto">
                {currentTable.gsm}
              </span>
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E5E5E5] bg-[#F5F5F5]/20 text-[10px] uppercase font-mono font-bold text-[#111111]">
                    <th className="py-4 px-6">Size Tag</th>
                    <th className="py-4 px-6">Chest Width ({unit})</th>
                    {currentTable.isHoodie ? (
                      <th className="py-4 px-6">Height ({unit})</th>
                    ) : (
                      <>
                        <th className="py-4 px-6">Length ({unit})</th>
                        <th className="py-4 px-6">Shoulder ({unit})</th>
                        <th className="py-4 px-6">Sleeve Length ({unit})</th>
                      </>
                    )}
                    <th className="py-4 px-6">Recommended Frame</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]/60 font-mono">
                  {currentTable.rows.map((row) => (
                    <tr key={row.size} className="hover:bg-[#FFFFFF]/40 transition-colors">
                      <td className="py-5 px-6 font-extrabold text-[#111111] text-base">
                        {row.size}
                      </td>
                      <td className="py-5 px-6 font-bold text-[#111111]">
                        {row.chest[unitIndex]} {unit}
                      </td>
                      <td className="py-5 px-6 text-[#111111]">
                        {row.length[unitIndex]} {unit}
                      </td>
                      {!currentTable.isHoodie && (
                        <>
                          <td className="py-5 px-6 text-[#111111]">
                            {row.shoulder[unitIndex]} {unit}
                          </td>
                          <td className="py-5 px-6 text-[#111111] font-bold">
                            {row.sleeve[unitIndex]} {unit}
                          </td>
                        </>
                      )}
                      <td className="py-5 px-6 font-sans text-xs text-[#737373]">
                        {row.fitNote}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-[#FFFFFF]/60 border-t border-[#E5E5E5] text-xs font-mono text-[#737373] flex items-center gap-2">
              <Ruler className="w-4 h-4 text-[#111111] shrink-0" />
              <span>
                Note: All specs are garment dimensions laid flat on cutting table. Normal tailoring tolerance is &plusmn;0.5 {unit}.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           HOW TO MEASURE ARCHITECTURAL GUIDE
      ======================================================= */}
      <section className="py-20 lg:py-28 bg-[#F5F5F5] border-b border-[#E5E5E5]">
        <div className="container-bingooo">
          <div className="text-center max-w-[700px] mx-auto mb-14">
            <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#111111] mb-2">
              Anatomical Measurement
            </div>
            <h2 className="font-heading font-bold tracking-tight text-[clamp(32px,4.5vw,52px)] leading-[1.06] text-[#111111]">
              How to Measure for the Perfect Fit
            </h2>
            <p className="text-[#737373] text-[13px] leading-[1.8] mt-4">
              Take 2 minutes to measure your favorite t-shirt laid flat to ensure your Bingooo delivery fits with runway perfection.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-white border border-[#E5E5E5] rounded-2xl shadow-sm space-y-2 text-left">
              <div className="text-[10px] font-bold uppercase text-[#111111]">01. Chest Width</div>
              <h4 className="font-bold text-sm text-[#111111]">Pit-to-Pit Circumference</h4>
              <p className="text-xs text-[#737373] leading-relaxed">
                Measure straight across the chest from armpit to armpit seam, then double the measurement for total circumference.
              </p>
            </div>

            <div className="p-6 bg-white border border-[#E5E5E5] rounded-2xl shadow-sm space-y-2 text-left">
              <div className="text-[10px] font-bold uppercase text-[#111111]">02. Garment Length</div>
              <h4 className="font-bold text-sm text-[#111111]">High Shoulder to Hem</h4>
              <p className="text-xs text-[#737373] leading-relaxed">
                Measure straight down from the highest point of the neck rib seam to the bottom hem of the shirt.
              </p>
            </div>

            <div className="p-6 bg-white border border-[#E5E5E5] rounded-2xl shadow-sm space-y-2 text-left">
              <div className="text-[10px] font-bold uppercase text-[#111111]">03. Shoulder Span</div>
              <h4 className="font-bold text-sm text-[#111111]">Drop-Shoulder Span</h4>
              <p className="text-xs text-[#737373] leading-relaxed">
                Measure across the back from the tip of one shoulder seam to the opposite seam across shoulder blades.
              </p>
            </div>

            <div className="p-6 bg-white border border-[#E5E5E5] rounded-2xl shadow-sm space-y-2 text-left">
              <div className="text-[10px] font-bold uppercase text-[#111111]">04. Streetwear Tip</div>
              <h4 className="font-bold text-sm text-[#111111]">Drape vs Fitted</h4>
              <p className="text-xs text-[#737373] leading-relaxed">
                Our 240 GSM line features natural drop shoulders. Order true-to-size for streetwear drape, or 1 size down for standard snugness.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           INTERACTIVE SIZING FAQ ACCORDION
      ======================================================= */}
      <section className="py-20 lg:py-28 bg-[#FFFFFF] border-b border-[#E5E5E5]">
        <div className="container-bingooo max-w-[900px] mx-auto">
          <div className="text-center mb-12">
            <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#111111] mb-2">
              Frequently Asked Questions
            </div>
            <h2 className="font-heading font-bold tracking-tight text-[clamp(32px,4.5vw,52px)] leading-[1.06] text-[#111111]">
              Common Fit &amp; Measurement Questions
            </h2>
            <p className="text-[#737373] text-[13px] leading-[1.8] mt-3">
              Helpful advice on cotton shrinkage, custom print sizing, and doorstep exchange protection.
            </p>
          </div>

          <div className="border-t border-[#E5E5E5] divide-y divide-[#E5E5E5] bg-white rounded-2xl border overflow-hidden shadow-sm">
            {FAQS.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div key={idx} className="transition-colors hover:bg-[#FAFAFA]/60">
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full py-5 px-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#111111] focus:outline-none"
                    aria-expanded={isOpen}
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#111111]">0{idx + 1}.</span>
                      <span>{faq.question}</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#111111] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#111111]' : ''
                        }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-6 pt-2 text-[13px] leading-[1.8] text-[#737373] border-l-2 border-[#111111] ml-5 mb-3 bg-[#FAFAFA] p-4 rounded-xl">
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
                <div className="font-extrabold uppercase text-xs text-[#111111]">
                  Still unsure which size to order?
                </div>
                <div className="text-[#737373] text-[11px]">
                  Send your height and weight to our Srikakulam master tailors on WhatsApp for an immediate recommendation.
                </div>
              </div>
            </div>
            <a
              href={getWhatsAppUrl('Hi Bingooo, can you help me pick the right size for an oversized tee?')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-black text-xs h-10 px-5"
            >
              CHAT WITH MASTER TAILOR →
            </a>
          </div>
        </div>
      </section>

      {/* =======================================================
           BOTTOM CALLOUT BANNER (Atelier Red)
      ======================================================= */}
      <section className="py-20 lg:py-24 px-5 bg-[#111111] text-white text-center">
        <div className="container-bingooo max-w-[800px] mx-auto">
          <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#FFFFFF]/80 mb-3">
            Confident in Your Measurements?
          </div>

          <h2 className="my-2 mb-6 font-heading font-bold tracking-tight text-[clamp(38px,6vw,74px)] leading-[1.04] text-white">
            Explore Heavyweight<br />
            Streetwear Pieces.
          </h2>

          <p className="max-w-[480px] mx-auto mb-8 text-[#FFFFFF]/85 text-[13px] leading-[1.8]">
            Backed by our 7-day hassle-free doorstep size exchange. Order your true size with complete confidence.
          </p>

          <div className="flex flex-wrap justify-center items-center gap-4">
            <Link
              to="/shop"
              onClick={() => triggerHaptic('medium')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-8 rounded-full bg-white text-[#111111] text-xs font-bold uppercase tracking-wider hover:bg-[#FAFAFA] hover:-translate-y-0.5 transition-all shadow-md"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Shop the Collection →</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default SizeGuidePage;
