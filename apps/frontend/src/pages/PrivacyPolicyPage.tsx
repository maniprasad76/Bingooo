import { Link } from 'react-router-dom';
import { SEO } from '../components/common/SEO';
import { triggerHaptic } from '../lib/native/capacitorBridge';

export function PrivacyPolicyPage() {
  return (
    <main className="bg-[#FFFFFF] text-[#111111] font-sans antialiased">
      <SEO
        title="Privacy Policy — BINGOOO"
        description="Learn how Bingooo protects your personal information, secures payment transactions, and safeguards custom design studio uploads."
        canonical="https://www.bingooo.co.in/privacy-policy"
      />

      {/* =======================================================
           HERO SECTION (Matching AboutPage Spacing & Layout)
      ======================================================= */}
      <section className="min-h-[600px] lg:min-h-[650px] grid grid-cols-1 lg:grid-cols-[45%_55%] bg-[#FFFFFF]">
        <div className="flex flex-col justify-center py-[65px] px-6 sm:px-10 lg:py-[clamp(50px,8vw,110px)] lg:px-[clamp(25px,6vw,90px)]">
          <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#111111] mb-3">
            BINGOOO / PRIVACY & DATA ETHICS
          </div>

          <h1 className="my-3 mb-6 font-heading font-bold tracking-tight text-[clamp(48px,6.5vw,92px)] leading-[1.04] text-[#111111]">
            <span className="block">Your Data.</span>
            <span className="block">Your Trust.</span>
            <span className="block text-[#111111]">Our Promise.</span>
          </h1>

          <p className="max-w-[440px] m-0 mb-[30px] text-[#737373] text-[13px] leading-[1.8]">
            At BINGOOO, we treat your personal data with the exact same craftsmanship, integrity, and respect that goes into our heavyweight 240 GSM garments.
          </p>

          <div>
            <a
              href="#policy-details"
              onClick={() => triggerHaptic('light')}
              className="inline-flex items-center justify-center min-h-[48px] px-7 rounded-full bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#262626] hover:-translate-y-0.5 transition-all cursor-pointer shadow-sm"
            >
              Read Policy ↓
            </a>
          </div>
        </div>

        <div className="min-h-[260px] lg:min-h-auto bg-[#FAFAFA] border-t lg:border-t-0 lg:border-l border-[#E5E5E5] p-8 sm:p-12 flex flex-col justify-between">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">
            DATA PROTECTION
          </div>
          <div className="my-auto py-6">
            <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111111]">
              Zero Ads. Zero Sale.
            </div>
            <p className="mt-3 text-xs sm:text-sm text-[#737373] max-w-sm">
              Your personal records and custom artwork files are used strictly for order fulfillment and customer support.
            </p>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#111111]">
            256-BIT ENCRYPTED CHECKOUT
          </div>
        </div>
      </section>

      {/* =======================================================
           STATEMENT (Teal Full-Width Punchline Banner)
      ======================================================= */}
      <section className="py-[clamp(65px,8vw,120px)] px-5 bg-[#111111] text-white text-center">
        <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#FFFFFF]/75 mb-4">
          Our Privacy Standard
        </div>

        <h2 className="max-w-[1000px] mx-auto m-0 font-heading font-bold tracking-tight text-[clamp(38px,6.2vw,76px)] leading-[1.06] text-white">
          We don't sell your <span className="text-[#FFFFFF]">data.</span><br />
          We don't compromise your <span className="text-[#FFFFFF]">trust.</span><br />
          Zero ads. Zero spam.
        </h2>
      </section>

      {/* =======================================================
           STORY / PHILOSOPHY BLOCK
      ======================================================= */}
      <section className="py-[clamp(70px,9vw,120px)]" id="policy-details">
        <div className="container-bingooo grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-[clamp(40px,7vw,100px)] items-center">
          <div className="aspect-[4/5] rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] max-w-[520px] mx-auto lg:mx-0 w-full p-8 flex flex-col justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">PRIVACY ETHICS</span>
            <div className="text-5xl sm:text-6xl font-extrabold tracking-tight text-[#111111]">
              100%
              <span className="block text-sm font-mono font-semibold text-[#737373] mt-2 tracking-widest uppercase">
                Customer Data Ownership
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#737373]">BINGOOO CHARTER</span>
          </div>

          <div>
            <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#111111] mb-2.5">
              The Philosophy
            </div>

            <h2 className="my-2.5 mb-6 font-heading font-bold tracking-tight text-[clamp(38px,5vw,64px)] leading-[1.04] text-[#111111]">
              Honest.<br />
              Simple.<br />
              <span className="text-[#111111]">Protected.</span>
            </h2>

            <p className="max-w-[600px] m-0 mb-[18px] text-[#737373] text-[13px] leading-[1.85]">
              Modern commerce has made customer data complicated. At BINGOOO, we believe the best privacy policy is simple: we only ask for the information required to build, tailor, and deliver your clothing.
            </p>

            <p className="max-w-[600px] m-0 mb-[18px] text-[#737373] text-[13px] leading-[1.85]">
              Your phone number is used for real-time dispatch alerts, not marketing cold calls. Your address is used solely by our logistics partners to deliver your package directly to your doorstep.
            </p>

            <p className="max-w-[600px] m-0 mb-[18px] text-[#737373] text-[13px] leading-[1.85]">
              You have full ownership of your data at all times. You can inspect, update, or permanently delete your account records with a single request.
            </p>

            <div className="mt-[30px] text-[10px] font-bold tracking-[0.15em] uppercase font-mono text-[#111111]">
              BINGOOO / PRIVACY CHARTER / EST. 2026 / INDIA
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           NUMBERS / METRICS STRIP
      ======================================================= */}
      <section className="pb-[110px]">
        <div className="container-bingooo">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-[#E5E5E5]">
            <div className="p-[35px_25px] border-b sm:border-b-0 sm:border-r border-[#E5E5E5]">
              <div className="text-[clamp(35px,4vw,58px)] font-extrabold tracking-[-0.06em]">
                256-BIT
              </div>
              <div className="mt-[7px] text-[#737373] text-[9px] font-semibold uppercase tracking-[0.12em]">
                SSL Bank-Grade Encryption
              </div>
            </div>

            <div className="p-[35px_25px] border-b sm:border-b-0 lg:border-r border-[#E5E5E5]">
              <div className="text-[clamp(35px,4vw,58px)] font-extrabold tracking-[-0.06em]">
                0%
              </div>
              <div className="mt-[7px] text-[#737373] text-[9px] font-semibold uppercase tracking-[0.12em]">
                Raw Card Details Stored
              </div>
            </div>

            <div className="p-[35px_25px] border-b sm:border-b-0 sm:border-r border-[#E5E5E5]">
              <div className="text-[clamp(35px,4vw,58px)] font-extrabold tracking-[-0.06em]">
                100%
              </div>
              <div className="mt-[7px] text-[#737373] text-[9px] font-semibold uppercase tracking-[0.12em]">
                Artwork IP Belongs To You
              </div>
            </div>

            <div className="p-[35px_25px]">
              <div className="text-[clamp(35px,4vw,58px)] font-extrabold tracking-[-0.06em] text-[#111111]">
                YOU
              </div>
              <div className="mt-[7px] text-[#737373] text-[9px] font-semibold uppercase tracking-[0.12em]">
                Full Right To Erasure
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           OUR VALUES / CORE PRINCIPLES
      ======================================================= */}
      <section className="py-[100px] bg-[#F5F5F5]">
        <div className="container-bingooo">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-[45px] gap-4">
            <div>
              <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#737373] mb-2">
                OUR THREE PILLARS
              </div>

              <h2 className="m-0 font-heading font-bold tracking-tight text-[clamp(36px,5vw,60px)] leading-[1.04] text-[#111111]">
                How We Guard You.
              </h2>
            </div>

            <p className="max-w-[330px] m-0 text-[#737373] text-[11px] leading-[1.7]">
              Three clear commitments govern how we collect, store, and secure your personal data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-[#E5E5E5]">
            <article className="min-h-[300px] p-[35px] bg-[#FFFFFF] flex flex-col justify-between">
              <div>
                <div className="text-[#111111] font-mono text-[11px] font-bold">
                  01
                </div>
                <h3 className="mt-[50px] mb-3 text-[20px] font-extrabold tracking-[-0.03em] uppercase">
                  Encrypted Payments
                </h3>
              </div>
              <p className="max-w-[300px] m-0 text-[#737373] text-[11px] leading-[1.7]">
                We use Razorpay PCI-DSS Level 1 certified gateways. BINGOOO never handles, logs, or stores your credit/debit card numbers or netbanking passwords.
              </p>
            </article>

            <article className="min-h-[300px] p-[35px] bg-[#FFFFFF] flex flex-col justify-between">
              <div>
                <div className="text-[#111111] font-mono text-[11px] font-bold">
                  02
                </div>
                <h3 className="mt-[50px] mb-3 text-[20px] font-extrabold tracking-[-0.03em] uppercase">
                  Custom Studio Vault
                </h3>
              </div>
              <p className="max-w-[300px] m-0 text-[#737373] text-[11px] leading-[1.7]">
                Artwork and typography uploaded to our Custom Studio remain strictly confidential. Your designs are used solely to produce your custom piece.
              </p>
            </article>

            <article className="min-h-[300px] p-[35px] bg-[#FFFFFF] flex flex-col justify-between">
              <div>
                <div className="text-[#111111] font-mono text-[11px] font-bold">
                  03
                </div>
                <h3 className="mt-[50px] mb-3 text-[20px] font-extrabold tracking-[-0.03em] uppercase">
                  Zero Data Brokering
                </h3>
              </div>
              <p className="max-w-[300px] m-0 text-[#737373] text-[11px] leading-[1.7]">
                We never monetize your identity. We do not sell, license, or rent your email or phone number to data aggregators or third-party marketing networks.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E5E5E5] bg-[#111111] text-white py-14 sm:py-16">
        <div className="container-bingooo flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="text-[10px] font-mono font-bold tracking-[0.2em] uppercase text-neutral-400 mb-2">
              Intellectual Property &amp; Uploads
            </div>
            <h2 className="m-0 font-heading font-bold text-3xl sm:text-4xl leading-tight text-white">
              Your Artwork. Your Rights.
            </h2>
            <p className="mt-3 mb-0 text-neutral-400 text-xs sm:text-sm leading-relaxed">
              When you upload illustrations, logos, or custom graphics to Custom Studio, you retain 100% of your copyright. We print exclusively for your order.
            </p>
          </div>

          <div>
            <Link
              to="/shop"
              onClick={() => triggerHaptic('medium')}
              className="inline-flex items-center justify-center min-h-[46px] px-7 rounded-full bg-white text-[#111111] text-xs font-semibold uppercase tracking-wider hover:bg-neutral-200 transition-colors"
            >
              Explore the Atelier →
            </Link>
          </div>
        </div>
      </section>

      {/* =======================================================
           DETAILED LEGAL CLAUSES (Editorial Typography)
      ======================================================= */}
      <section className="py-[100px] sm:py-[120px]">
        <div className="container-bingooo max-w-[1000px] mx-auto">
          <div className="text-center mb-[60px]">
            <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#737373] mb-2.5">
              LEGAL CLAUSES
            </div>
            <h2 className="my-2.5 text-[clamp(35px,5vw,65px)] font-extrabold leading-[0.9] tracking-[-0.06em] uppercase">
              POLICY SPECIFICATIONS
            </h2>
            <p className="text-[11px] font-mono text-[#737373] mt-3">
              Last Updated: September 2026 • Compliant with DPDPA 2023 & IT Act India
            </p>
          </div>

          <div className="divide-y divide-[#E5E5E5] border-t border-b border-[#E5E5E5]">
            {/* Clause 1 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#111111] tracking-wider">
                01. DATA WE COLLECT
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#737373]">
                <p>
                  <strong className="text-[#111111]">Identity & Contact:</strong> Full name, verified mobile number, email address, and doorstep shipping location for courier transit across India.
                </p>
                <p>
                  <strong className="text-[#111111]">Order Records:</strong> Items purchased, size selections, billing amounts, order timestamps, and invoice records for warranty and accounting.
                </p>
                <p>
                  <strong className="text-[#111111]">Studio Uploads:</strong> High-resolution artwork files, image dimensions, and text customization coordinates configured in our custom studio.
                </p>
              </div>
            </article>

            {/* Clause 2 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#111111] tracking-wider">
                02. PURPOSE & USE
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#737373]">
                <p>
                  We utilize your collected records strictly for:
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>Processing, tailoring, packaging, and dispatching your garments from our Srikakulam atelier.</li>
                  <li>Transmitting automated shipment tracking updates via SMS and WhatsApp.</li>
                  <li>Facilitating doorstep size exchanges, reverse pickups, and refund processing.</li>
                  <li>Complying with commercial invoicing, consumer protection, and statutory accounting regulations under Indian law.</li>
                </ul>
              </div>
            </article>

            {/* Clause 3 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#111111] tracking-wider">
                03. PAYMENT INTEGRITY
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#737373]">
                <p>
                  All digital payments (UPI, Credit Cards, Debit Cards, Net Banking) are conducted through certified PCI-DSS Level 1 compliant gateway partners (Razorpay).
                </p>
                <p>
                  Your banking passwords, UPI PINs, CVV codes, and credit card numbers are processed directly within encrypted provider tokens. BINGOOO servers never touch or record your payment credentials.
                </p>
              </div>
            </article>

            {/* Clause 4 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#111111] tracking-wider">
                04. COOKIES & SESSIONS
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#737373]">
                <p>
                  We use strictly essential cookies and local storage tokens to retain your active shopping bag, preserve wishlist selections, and keep you securely signed in to your account.
                </p>
                <p>
                  We do not deploy intrusive cross-site ad tracking pixels that follow you across the internet.
                </p>
              </div>
            </article>

            {/* Clause 5 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#111111] tracking-wider">
                05. RETENTION & IN-APP ACCOUNT DELETION
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#737373]">
                <p>
                  Your profile and custom design studio configurations remain preserved in your account for easy reorders. You have the absolute right to request complete data erasure at any time.
                </p>
                <p>
                  <strong className="text-[#111111]">In-App Account Deletion (Apple Guideline 5.1.1(v) & Google Play Compliant):</strong> You can permanently delete your account and personal data directly from within the app at any moment. Simply go to <strong className="text-[#111111]">My Account → Security & Password → Danger Zone → Delete My Account</strong>. Upon confirmation, your profile, authentication credentials, saved shipping destinations, shopping bag, and wishlist are immediately and permanently erased. Transactional order figures are anonymized for statutory tax and accounting regulations under Indian law.
                </p>
              </div>
            </article>

            {/* Clause 6 */}
            <article className="py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
              <div className="font-mono text-[11px] font-bold uppercase text-[#111111] tracking-wider">
                06. YOUR RIGHTS (DPDPA 2023)
              </div>
              <div className="space-y-3 text-[13px] leading-[1.8] text-[#737373]">
                <p>
                  Under the Digital Personal Data Protection Act (DPDPA 2023) and global store standards, you hold the right to:
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>Initiate immediate in-app account and data erasure via account settings.</li>
                  <li>Request a portable summary of all personal data held by BINGOOO.</li>
                  <li>Correct any inaccurate contact numbers or shipping addresses.</li>
                  <li>Withdraw consent for marketing newsletters at any time via a single click.</li>
                  <li>File an inquiry with our designated Grievance Officer in Andhra Pradesh.</li>
                </ul>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* =======================================================
           MANIFESTO BANNER (Matching AboutPage Style)
      ======================================================= */}
      <section className="py-[110px] px-5 bg-[#FFFFFF] border-t border-[#E5E5E5]">
        <div className="max-w-[1100px] mx-auto text-center">
          <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#737373] mb-2.5">
            THE BINGOOO PRIVACY CHARTER
          </div>

          <h2 className="my-2.5 mb-[35px] font-heading font-bold tracking-tight text-[clamp(40px,6vw,72px)] leading-[1.04] text-[#111111]">
            Integrity in <span className="text-[#111111]">Every</span> Thread.
          </h2>

          <p className="max-w-[650px] mx-auto text-[#737373] text-[13px] leading-[1.8]">
            Trust isn't an afterthought or fine print. It is the bedrock of our relationship with you. We protect your privacy with the same uncompromising standard we hold for every single stitch.
          </p>
        </div>
      </section>

      {/* =======================================================
           FINAL CTA (Teal Full-Width Banner)
      ======================================================= */}
      <section className="py-[100px] px-5 bg-[#111111] text-white text-center">
        <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#FFFFFF]/80 mb-2">
          Need Assistance?
        </div>

        <h2 className="my-2 mb-[25px] font-heading font-bold tracking-tight text-[clamp(42px,6.5vw,76px)] leading-[1.04] text-white">
          Have a Question<br />
          About Your Privacy?
        </h2>

        <p className="max-w-[480px] mx-auto mb-[30px] text-[#FFFFFF]/85 text-[13px] leading-[1.7]">
          Our dedicated data concierge and grievance desk in Srikakulam are here to assist with any access, update or erasure requests.
        </p>

        <Link
          to="/contact"
          onClick={() => triggerHaptic('medium')}
          className="inline-flex items-center justify-center min-h-[48px] px-8 rounded-full bg-white text-[#111111] text-xs font-bold uppercase tracking-wider hover:bg-[#FAFAFA] hover:-translate-y-0.5 transition-all shadow-sm"
        >
          Talk to Our Privacy Concierge →
        </Link>
      </section>
    </main>
  );
}

export default PrivacyPolicyPage;
