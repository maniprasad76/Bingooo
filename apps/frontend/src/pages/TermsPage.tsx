import { Link } from 'react-router-dom';
import { Picture } from '../components/ui/Picture';
import { IMAGES } from '../lib/images';
import { SEO } from '../components/common/SEO';
import { triggerHaptic } from '../lib/native/capacitorBridge';

export function TermsPage() {
  return (
    <main className="bg-[#F7EEDB] text-[#171717] font-sans antialiased">
      <SEO
        title="Terms of Service — BINGOOO"
        description="Review the terms and conditions governing apparel purchases, custom printing atelier guidelines, and website usage at Bingooo."
        canonical="https://www.bingooo.co.in/terms"
        ogImage="/terms-hero.jpg"
      />

      {/* =======================================================
           HERO SECTION (Matching AboutPage & HomePage Layout)
      ======================================================= */}
      <section className="min-h-[600px] lg:min-h-[650px] grid grid-cols-1 lg:grid-cols-[45%_55%] bg-[#F7EEDB]">
        <div className="flex flex-col justify-center py-[65px] px-6 sm:px-10 lg:py-[clamp(50px,8vw,110px)] lg:px-[clamp(25px,6vw,90px)]">
          <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#171717] mb-3">
            BINGOOO / TERMS OF SERVICE
          </div>

          <h1 className="my-3 mb-6 font-script text-[clamp(48px,6.5vw,92px)] leading-[1.04] text-[#0F3540]">
            <span className="block">Honest Terms.</span>
            <span className="block">Mutual Respect.</span>
            <span className="block text-[#E6321C]">Atelier Code.</span>
          </h1>

          <p className="max-w-[440px] m-0 mb-[30px] text-[#6F6A63] text-[13px] leading-[1.8]">
            Clear, transparent standards governing your custom garments, doorstep deliveries, intellectual property, and your relationship with Bingooo.
          </p>

          <div>
            <a
              href="#terms-clauses"
              onClick={() => triggerHaptic('light')}
              className="inline-flex items-center justify-center min-h-[48px] px-7 rounded-full bg-[#0F3540] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#0B2831] hover:-translate-y-0.5 transition-all cursor-pointer shadow-sm"
            >
              Read Terms ↓
            </a>
          </div>
        </div>

        <div className="h-[400px] sm:h-[500px] lg:h-auto overflow-hidden bg-[#EDE0CC]">
          <Picture
            image={IMAGES.termsHero}
            sizes="(min-width: 1024px) 55vw, 100vw"
            loading="eager"
            alt="Bingooo Terms & Conditions"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </section>

      {/* =======================================================
           STATEMENT BANNER
      ======================================================= */}
      <section className="py-[clamp(65px,8vw,120px)] px-5 bg-[#0F3540] text-white text-center">
        <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#F7EEDB]/75 mb-4">
          Our Code of Conduct
        </div>

        <h2 className="max-w-[1000px] mx-auto m-0 font-script text-[clamp(38px,6.2vw,76px)] leading-[1.06] text-white">
          Crafted with <span className="text-[#F7EEDB]">Integrity.</span><br />
          Tailored with <span className="text-[#F7EEDB]">Passion.</span><br />
          Governed by Trust.
        </h2>
      </section>

      {/* =======================================================
           CORE PILLARS (Three Highlights on Warm Canvas)
      ======================================================= */}
      <section className="py-[90px] bg-[#FAF6EE]">
        <div className="container-bingooo">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-[45px] gap-4">
            <div>
              <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#E6321C] mb-2">
                Core Principles
              </div>

              <h2 className="m-0 font-script text-[clamp(36px,5vw,60px)] leading-[1.04] text-[#0F3540]">
                The Three Standards.
              </h2>
            </div>

            <p className="max-w-[330px] m-0 text-[#6F6A63] text-[11px] leading-[1.7]">
              Three foundational rules protecting your purchases, your custom creations, and our textile atelier.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-[#DDD3C5]">
            <article className="min-h-[300px] p-[35px] bg-[#F7EEDB] flex flex-col justify-between">
              <div>
                <div className="text-[#e6321c] font-mono text-[11px] font-bold">
                  01
                </div>
                <h3 className="mt-[50px] mb-3 text-[20px] font-extrabold tracking-[-0.03em] uppercase">
                  Authentic 240+ GSM
                </h3>
              </div>
              <p className="max-w-[300px] m-0 text-[#6F6A63] text-[11px] leading-[1.7]">
                Every item is manufactured with certified 240+ GSM heavyweight combed cotton, custom double-stitched collars, and archival DTF print finishes.
              </p>
            </article>

            <article className="min-h-[300px] p-[35px] bg-[#F7EEDB] flex flex-col justify-between">
              <div>
                <div className="text-[#e6321c] font-mono text-[11px] font-bold">
                  02
                </div>
                <h3 className="mt-[50px] mb-3 text-[20px] font-extrabold tracking-[-0.03em] uppercase">
                  Artwork Ownership
                </h3>
              </div>
              <p className="max-w-[300px] m-0 text-[#6F6A63] text-[11px] leading-[1.7]">
                You retain 100% intellectual property rights to all custom graphics uploaded in our studio. We print on-demand solely for your private order.
              </p>
            </article>

            <article className="min-h-[300px] p-[35px] bg-[#F7EEDB] flex flex-col justify-between">
              <div>
                <div className="text-[#e6321c] font-mono text-[11px] font-bold">
                  03
                </div>
                <h3 className="mt-[50px] mb-3 text-[20px] font-extrabold tracking-[-0.03em] uppercase">
                  Indian Jurisdiction
                </h3>
              </div>
              <p className="max-w-[300px] m-0 text-[#6F6A63] text-[11px] leading-[1.7]">
                All transactions, order invoicing, doorstep return pickups, and payment settlements are governed under the laws of the Republic of India and Srikakulam.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* =======================================================
           CUSTOM STUDIO CLAUSE SPLIT BANNER
      ======================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-[55%_45%] min-h-[550px] lg:min-h-[600px]">
        <div className="min-h-[380px] lg:min-h-full overflow-hidden">
          <Picture
            image={IMAGES.customStudio}
            sizes="(min-width: 1024px) 55vw, 100vw"
            alt="Bingooo Custom Studio workshop"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="flex flex-col justify-center p-[45px_24px] sm:p-[clamp(45px,7vw,100px)] bg-[#0F3540] text-white">
          <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#F7EEDB]/80 mb-3">
            On-Demand Custom Printing
          </div>

          <h2 className="my-3 mb-5 font-script text-[clamp(38px,5vw,64px)] leading-[1.04] text-white">
            Your Designs.<br />
            Our Canvas.
          </h2>

          <p className="max-w-[410px] m-0 mb-[30px] text-[#F7EEDB]/85 text-[13px] leading-[1.8]">
            When you create custom garments in our atelier studio, you represent that you hold the legal copyright or license to the design. We strictly prohibit hateful, infringing, or defamatory imagery.
          </p>

          <div>
            <Link
              to="/artwork-guidelines"
              onClick={() => triggerHaptic('medium')}
              className="inline-flex items-center justify-center min-h-[48px] px-7 rounded-full bg-white text-[#0F3540] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF6EE] hover:-translate-y-0.5 transition-all shadow-sm"
            >
              Artwork Guidelines →
            </Link>
          </div>
        </div>
      </section>

      {/* =======================================================
           DETAILED TERMS CLAUSES (Editorial Typography)
      ======================================================= */}
      <section className="py-[100px] sm:py-[120px]" id="terms-clauses">
        <div className="container-bingooo max-w-[1000px] mx-auto">
          <div className="text-center mb-[60px]">
            <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#E6321C] mb-2.5">
              Legal Specifications
            </div>
            <h2 className="my-2.5 font-script text-[clamp(35px,5vw,58px)] leading-[1.06] text-[#0F3540]">
              Terms of Service
            </h2>
            <p className="text-[11px] font-mono text-[#6F6A63] mt-3">
              Effective Date: September 2026 • Governing Law: Andhra Pradesh, India
            </p>
          </div>

          <div className="divide-y divide-[#DDD3C5] border-t border-b border-[#DDD3C5]">
            {/* Clause 1 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#171717] tracking-wider">
                01. ACCEPTANCE & SCOPE
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#6F6A63]">
                <p>
                  By accessing, browsing, registering on, or purchasing from <strong className="text-[#171717]">Bingooo Men&apos;s Wear</strong> (bingooo.co.in), you agree to be bound by these Terms of Service, along with our Privacy Policy, Shipping Policy, and Cancellation Guidelines.
                </p>
                <p>
                  If you do not agree with any provision stated herein, please refrain from transacting on this platform. We reserve the right to revise terms periodically in alignment with statutory updates.
                </p>
              </div>
            </article>

            {/* Clause 2 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#171717] tracking-wider">
                02. ACCOUNT INTEGRITY
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#6F6A63]">
                <p>
                  You are solely responsible for maintaining the confidentiality of your account credentials, password, and session access on your devices.
                </p>
                <p>
                  Bingooo cannot be held liable for unauthorized orders or actions occurring through accounts where user-side credentials were compromised or shared.
                </p>
              </div>
            </article>

            {/* Clause 3 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#171717] tracking-wider">
                03. PRICING & INVOICING
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#6F6A63]">
                <p>
                  All prices displayed on the storefront are quoted in Indian Rupees (INR) and are all-inclusive. What you see is what you pay, with no surprise tax surcharges at checkout.
                </p>
                <p>
                  All orders are secured through encrypted online prepaid payments (UPI, Cards, Net Banking) via Razorpay, ensuring priority dispatch, buyer protection, and eligibility for instant prepaid discounts.
                </p>
              </div>
            </article>

            {/* Clause 4 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#171717] tracking-wider">
                04. CUSTOM ATELIER PRINTING
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#6F6A63]">
                <p>
                  Our Custom Studio produces bespoke garments tailored to your specifications. Due to the permanent nature of textile printing, custom pieces cannot be cancelled once heat-press curing begins.
                </p>
                <p>
                  Customers must ensure artwork resolution is high (minimum 300 DPI recommended). Slight visual color variations between digital monitor displays and physical fabric ink absorption fall within acceptable craft tolerances.
                </p>
              </div>
            </article>

            {/* Clause 5 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#171717] tracking-wider">
                05. SHIPPING & FULFILLMENT
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#6F6A63]">
                <p>
                  Standard catalog garments are dispatched within 24 to 48 hours from our Srikakulam atelier. Custom pieces require an additional 1 to 2 business days for curation and curing.
                </p>
                <p>
                  Deliveries are managed through licensed express courier partners (Blue Dart, Delhivery, DTDC). Estimated transit times range from 3 to 6 business days depending on delivery pincodes across India.
                </p>
              </div>
            </article>

            {/* Clause 6 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#171717] tracking-wider">
                06. 7-DAY DOORSTEP EXCHANGES
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#6F6A63]">
                <p>
                  We offer hassle-free 7-day doorstep size exchanges for all standard catalog garments. Returned apparel must be unworn, unwashed, and retained with original tags and protective packaging.
                </p>
                <p>
                  Defective or damaged items reported within 48 hours of delivery receive an immediate complimentary replacement without charge.
                </p>
              </div>
            </article>

            {/* Clause 7 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#171717] tracking-wider">
                07. JURISDICTION & GOVERNING LAW
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#6F6A63]">
                <p>
                  These Terms are interpreted under the laws of the Republic of India. Any legal dispute, arbitration, or statutory claim shall fall under the exclusive jurisdiction of the competent courts in Srikakulam, Andhra Pradesh.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* =======================================================
           FINAL CTA (Red Full-Width Banner Matching AboutPage)
      ======================================================= */}
      <section className="py-[100px] px-5 bg-[#0F3540] text-white text-center">
        <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#F7EEDB]/80 mb-2">
          Need Legal or Atelier Clarification?
        </div>

        <h2 className="my-2 mb-[25px] font-script text-[clamp(42px,6.5vw,76px)] leading-[1.04] text-white">
          Have a Question<br />
          About Our Terms?
        </h2>

        <p className="max-w-[480px] mx-auto mb-[30px] text-[#F7EEDB]/85 text-[13px] leading-[1.7]">
          Our customer care and grievance officers in Srikakulam are here to address your order inquiries, custom artwork representations, and store guidelines.
        </p>

        <Link
          to="/contact"
          onClick={() => triggerHaptic('medium')}
          className="inline-flex items-center justify-center min-h-[48px] px-8 rounded-full bg-white text-[#0F3540] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF6EE] hover:-translate-y-0.5 transition-all shadow-sm"
        >
          Contact Store Concierge →
        </Link>
      </section>
    </main>
  );
}

export default TermsPage;
