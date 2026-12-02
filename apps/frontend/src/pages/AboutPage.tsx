import { Link } from 'react-router-dom';
import { SEO } from '../components/common/SEO';
import { triggerHaptic } from '../lib/native/capacitorBridge';

export function AboutPage() {
  return (
    <main className="bg-[#FFFFFF] text-[#111111] font-sans antialiased">
      <SEO
        title="About Us — Heavyweight Apparel Atelier Srikakulam | Bingooo®"
        description="Discover Bingooo's journey from Srikakulam. Engineering 240–280 GSM heavyweight cotton streetwear that rejects fast fashion."
        canonical="https://www.bingooo.co.in/about"
      />

      {/* =======================================================
           HERO
      ======================================================= */}
      <section className="min-h-[540px] lg:min-h-[600px] grid grid-cols-1 lg:grid-cols-[46%_54%] bg-[#FFFFFF] border-b border-[#E5E5E5]">
        <div className="flex flex-col justify-center py-14 px-6 sm:px-10 lg:py-20 lg:px-[clamp(25px,6vw,90px)]">
          <span className="inline-flex items-center self-start px-3 py-1 rounded-full bg-white border border-[#E5E5E5] text-[11px] font-bold text-[#111111] mb-4">
            Bingooo · Our Story
          </span>

          <h1 className="my-2 mb-5 font-heading font-bold tracking-tight text-[clamp(44px,5.8vw,74px)] leading-[1.06] text-[#111111]">
            Not Just Clothes.
            <span className="block text-[#111111]">A Story You Wear.</span>
          </h1>

          <p className="max-w-[440px] m-0 mb-7 text-[#737373] text-sm leading-relaxed">
            Bingooo exists for people who believe clothing should say something about who they are. Not louder — just more personal, crafted in 240–280 GSM super-combed cotton.
          </p>

          <div>
            <a
              href="#story"
              onClick={() => triggerHaptic('light')}
              className="inline-flex items-center justify-center min-h-[46px] px-7 rounded-full bg-[#111111] text-white text-xs font-bold tracking-wide hover:bg-[#262626] transition-all cursor-pointer shadow-sm"
            >
              Read Our Story ↓
            </a>
          </div>
        </div>

        <div className="min-h-[300px] lg:min-h-auto bg-[#F5F5F5] border-t lg:border-t-0 lg:border-l border-[#E5E5E5] p-8 sm:p-12 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] text-[#737373]">
            <span>BINGOOO ATELIER</span>
            <span>EST. 2026</span>
          </div>
          <div className="my-auto py-8">
            <span className="text-5xl sm:text-7xl font-extrabold tracking-tighter text-[#111111] block">
              240–430 GSM
            </span>
            <p className="mt-3 text-xs sm:text-sm text-[#737373] max-w-sm">
              Dense super-combed cotton &amp; structured drop-shoulder silhouettes designed in Srikakulam, Andhra Pradesh.
            </p>
          </div>
          <div className="text-[11px] font-mono font-semibold text-[#111111] tracking-widest uppercase">
            SRIKAKULAM &middot; INDIA
          </div>
        </div>
      </section>

      {/* =======================================================
           STATEMENT
      ======================================================= */}
      <section className="py-[clamp(65px,9vw,120px)] px-5 bg-[#111111] text-white text-center">
        <div className="text-xs font-semibold tracking-[0.18em] uppercase text-[#FFFFFF]/75 mb-4">
          What We Believe
        </div>

        <h2 className="max-w-[960px] mx-auto m-0 font-heading font-bold tracking-tight text-[clamp(36px,5.6vw,68px)] leading-[1.12] text-white">
          Clothes aren&apos;t just what you <span className="text-[#FFFFFF]">wear.</span>
          <br />
          They&apos;re how you <span className="text-neutral-400">express.</span>
        </h2>
      </section>

      {/* =======================================================
           STORY
      ======================================================= */}
      <section className="py-[clamp(70px,9vw,120px)]" id="story">
        <div className="container-bingooo grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-[clamp(40px,7vw,100px)] items-center">
          <div className="aspect-[4/5] rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] max-w-[520px] mx-auto lg:mx-0 w-full p-8 flex flex-col justify-between">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#737373]">01 / PHILOSOPHY</span>
            <img src="/bingooo-submark.png?v=3" alt="Bingooo" className="w-16 h-16 object-contain select-none" />
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#737373]">BINGOOO ATELIER</span>
          </div>

          <div>
            <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#737373] mb-2.5">
              THE BEGINNING
            </div>

            <h2 className="my-2.5 mb-6 text-[clamp(40px,5vw,70px)] leading-[0.88] font-extrabold tracking-[-0.065em] uppercase">
              BUILT<br />
              FOR<br />
              <span className="text-[#111111]">YOU.</span>
            </h2>

            <p className="max-w-[600px] m-0 mb-[18px] text-[#737373] text-[13px] leading-[1.85]">
              BINGOOO started with a simple idea: clothing shouldn't feel like something everyone else is wearing.
            </p>

            <p className="max-w-[600px] m-0 mb-[18px] text-[#737373] text-[13px] leading-[1.85]">
              We wanted to create a space where everyday clothing meets individuality — where people can discover pieces, create their own designs and wear something that actually feels like them.
            </p>

            <p className="max-w-[600px] m-0 mb-[18px] text-[#737373] text-[13px] leading-[1.85]">
              From everyday essentials to custom creations, everything we make starts with the same question: <strong>"Does this feel like you?"</strong>
            </p>

            <div className="mt-[30px] text-[10px] font-bold tracking-[0.15em] uppercase font-mono text-[#111111]">
              BINGOOO / EST. 2026 / INDIA
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           NUMBERS
      ======================================================= */}
      <section className="pb-[110px]">
        <div className="container-bingooo">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-[#E5E5E5]">
            <div className="p-[35px_25px] border-b sm:border-b-0 sm:border-r border-[#E5E5E5]">
              <div className="text-[clamp(35px,4vw,58px)] font-extrabold tracking-[-0.06em]">
                2026
              </div>
              <div className="mt-[7px] text-[#737373] text-[9px] font-semibold uppercase tracking-[0.12em]">
                Founded
              </div>
            </div>

            <div className="p-[35px_25px] border-b sm:border-b-0 lg:border-r border-[#E5E5E5]">
              <div className="text-[clamp(35px,4vw,58px)] font-extrabold tracking-[-0.06em]">
                001
              </div>
              <div className="mt-[7px] text-[#737373] text-[9px] font-semibold uppercase tracking-[0.12em]">
                First Collection
              </div>
            </div>

            <div className="p-[35px_25px] border-b sm:border-b-0 sm:border-r border-[#E5E5E5]">
              <div className="text-[clamp(35px,4vw,58px)] font-extrabold tracking-[-0.06em]">
                ∞
              </div>
              <div className="mt-[7px] text-[#737373] text-[9px] font-semibold uppercase tracking-[0.12em]">
                Ways To Express
              </div>
            </div>

            <div className="p-[35px_25px]">
              <div className="text-[clamp(35px,4vw,58px)] font-extrabold tracking-[-0.06em] text-[#111111]">
                YOU
              </div>
              <div className="mt-[7px] text-[#737373] text-[9px] font-semibold uppercase tracking-[0.12em]">
                The Reason
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           BELIEFS (VALUES)
      ======================================================= */}
      <section className="py-[100px] bg-[#F5F5F5]">
        <div className="container-bingooo">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-[45px] gap-4">
            <div>
              <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#737373] mb-2">
                OUR VALUES
              </div>

              <h2 className="m-0 text-[clamp(40px,5vw,68px)] leading-[0.88] font-extrabold tracking-[-0.065em] uppercase">
                WHAT WE<br />
                STAND FOR.
              </h2>
            </div>

            <p className="max-w-[330px] m-0 text-[#737373] text-[11px] leading-[1.7]">
              Three simple ideas guide every piece, product and experience we create.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="min-h-[300px] p-[35px] bg-[#FAFAFA] border border-[#E5E5E5] rounded-2xl flex flex-col justify-between shadow-sm">
              <div>
                <div className="text-[#111111] font-mono text-[11px] font-bold">
                  01
                </div>
                <h3 className="mt-[40px] mb-3 font-heading font-bold tracking-tight text-[28px] text-[#111111] leading-tight">
                  Individuality
                </h3>
              </div>
              <p className="max-w-[300px] m-0 text-[#525252] text-[13px] leading-[1.7]">
                There is no single way to dress. Your style belongs to you. We create pieces that give you room to make them your own.
              </p>
            </article>

            <article className="min-h-[300px] p-[35px] bg-[#FAFAFA] border border-[#E5E5E5] rounded-2xl flex flex-col justify-between shadow-sm">
              <div>
                <div className="text-[#111111] font-mono text-[11px] font-bold">
                  02
                </div>
                <h3 className="mt-[40px] mb-3 font-heading font-bold tracking-tight text-[28px] text-[#111111] leading-tight">
                  Quality
                </h3>
              </div>
              <p className="max-w-[300px] m-0 text-[#525252] text-[13px] leading-[1.7]">
                Good design means nothing without good construction. We focus on materials, fit, comfort and details that last.
              </p>
            </article>

            <article className="min-h-[300px] p-[35px] bg-[#FAFAFA] border border-[#E5E5E5] rounded-2xl flex flex-col justify-between shadow-sm">
              <div>
                <div className="text-[#111111] font-mono text-[11px] font-bold">
                  03
                </div>
                <h3 className="mt-[40px] mb-3 font-heading font-bold tracking-tight text-[28px] text-[#111111] leading-tight">
                  Community
                </h3>
              </div>
              <p className="max-w-[300px] m-0 text-[#525252] text-[13px] leading-[1.7]">
                BINGOOO isn't just a clothing brand. It's a collection of people, ideas, stories and personalities.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* =======================================================
           CUSTOM ATELIER SPLIT
      ======================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-2 border-y border-[#E5E5E5] bg-[#111111] text-white">
        <div className="flex flex-col justify-center p-10 sm:p-16 border-b lg:border-b-0 lg:border-r border-neutral-800">
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-neutral-400 mb-3">
            CUSTOM ATELIER STUDIO
          </div>
          <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Create. Customize. Wear.
          </div>
          <p className="mt-4 text-xs sm:text-sm text-neutral-400 max-w-md leading-relaxed">
            On-demand front, left chest, and back printing engineered on crisp 240+ GSM heavyweight blanks.
          </p>
        </div>

        <div className="flex flex-col justify-center p-[45px_24px] sm:p-[clamp(45px,7vw,90px)] bg-[#111111] text-white">
          <div className="text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-neutral-400 mb-3">
            BINGOOO ATELIER
          </div>

          <h2 className="my-3 mb-5 font-heading font-bold tracking-tight text-[clamp(34px,4.5vw,52px)] leading-[1.08] text-white">
            Minimal Essentials.
          </h2>

          <p className="max-w-[410px] m-0 mb-[30px] text-[#D4D4D4] text-[14px] leading-[1.8]">
            We build essentials that stand apart. From 240 GSM single jersey cotton to structured drop shoulders, every garment is engineered for durability and clean silhouette.
          </p>

          <div>
            <Link
              to="/shop"
              onClick={() => triggerHaptic('medium')}
              className="inline-flex items-center justify-center min-h-[46px] px-7 rounded-full bg-white text-[#111111] text-xs font-semibold tracking-wide hover:bg-neutral-200 transition-colors"
            >
              Explore the Collection →
            </Link>
          </div>
        </div>
      </section>

      {/* =======================================================
           COMMUNITY GRID
      ======================================================= */}
      <section className="py-[110px]">
        <div className="container-bingooo">
          <div className="text-center mb-[45px]">
            <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#737373] mb-2.5">
              THE BINGOOO COMMUNITY
            </div>

            <h2 className="my-2.5 mb-[15px] text-[clamp(40px,6vw,75px)] font-extrabold leading-[0.88] tracking-[-0.07em] uppercase">
              PEOPLE.<br />
              THREADS.<br />
              STORIES.
            </h2>

            <p className="max-w-[470px] mx-auto text-[#737373] text-[12px] leading-[1.7]">
              The best part of BINGOOO isn't what we make. It's the people who make it theirs.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { code: '01', title: 'Heavyweight', sub: '240–280 GSM Tees' },
              { code: '02', title: 'Fleece', sub: '430 GSM Hoodies' },
              { code: '03', title: 'Custom Studio', sub: 'DTF Precision' },
              { code: '04', title: 'Pan-India', sub: 'Prepaid Dispatch' },
            ].map((card) => (
              <div key={card.code} className="p-6 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] flex flex-col justify-between min-h-[160px]">
                <span className="font-mono text-[10px] font-bold text-[#737373]">{card.code}</span>
                <div>
                  <div className="text-base font-bold text-[#111111]">{card.title}</div>
                  <div className="text-xs text-[#737373] mt-0.5">{card.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =======================================================
           MANIFESTO
      ======================================================= */}
      <section className="py-[110px] px-5 bg-[#FFFFFF] border-t border-[#E5E5E5]">
        <div className="max-w-[1100px] mx-auto text-center">
          <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#737373] mb-2.5">
            THE BINGOOO MANIFESTO
          </div>

          <h2 className="my-2.5 mb-[35px] text-[clamp(42px,6vw,80px)] leading-[0.9] font-extrabold tracking-[-0.07em] uppercase">
            WEAR WHAT<br />
            <span className="text-[#111111]">DEFINES</span><br />
            YOU.
          </h2>

          <p className="max-w-[650px] mx-auto text-[#737373] text-[13px] leading-[1.8]">
            Don't dress for everyone else. Find your fit. Make your statement. Change your mind. Try something different. Be comfortable. Be weird. Be simple. Be loud. Be you.
          </p>
        </div>
      </section>

      {/* =======================================================
           FINAL CTA
      ======================================================= */}
      <section className="py-[96px] px-5 bg-[#111111] text-white text-center relative overflow-hidden">
        <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#FFFFFF]/75 mb-2">
          Ready?
        </div>

        <h2 className="my-2 mb-[22px] font-heading font-bold tracking-tight text-[clamp(44px,6vw,78px)] leading-[1.0] text-white">
          Find Your Bingooo.
        </h2>

        <p className="max-w-[450px] mx-auto mb-[30px] text-[#D4D4D4] text-[14px] leading-[1.7]">
          Explore the collection or create something that is completely yours.
        </p>

        <Link
          to="/shop"
          onClick={() => triggerHaptic('medium')}
          className="inline-flex items-center justify-center min-h-[48px] px-8 rounded-full bg-white text-[#111111] text-xs font-bold tracking-wider hover:bg-[#FFFFFF] hover:-translate-y-0.5 transition-all shadow-md"
        >
          Shop the Collection →
        </Link>
      </section>
    </main>
  );
}

export default AboutPage;
