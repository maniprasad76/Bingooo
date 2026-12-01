import { Link } from 'react-router-dom';
import { Picture } from '../components/ui/Picture';
import { IMAGES } from '../lib/images';
import { SEO } from '../components/common/SEO';
import { triggerHaptic } from '../lib/native/capacitorBridge';

export function AboutPage() {
  return (
    <main className="bg-[#F7EEDB] text-[#171717] font-sans antialiased">
      <SEO
        title="About Us — Heavyweight Menswear Atelier Srikakulam | Bingooo®"
        description="Discover Bingooo's journey from Srikakulam. Engineering 240–280 GSM heavyweight cotton streetwear that rejects fast fashion."
        canonical="https://www.bingooo.co.in/about"
      />

      {/* =======================================================
           HERO
      ======================================================= */}
      <section className="min-h-[540px] lg:min-h-[600px] grid grid-cols-1 lg:grid-cols-[46%_54%] bg-[#F7EEDB] border-b border-[#DDD3C5]">
        <div className="flex flex-col justify-center py-14 px-6 sm:px-10 lg:py-20 lg:px-[clamp(25px,6vw,90px)]">
          <span className="inline-flex items-center self-start px-3 py-1 rounded-full bg-white border border-[#DDD3C5] text-[11px] font-bold text-[#0F3540] mb-4">
            Bingooo · Our Story
          </span>

          <h1 className="my-2 mb-5 font-script font-normal text-[clamp(44px,5.8vw,74px)] leading-[1.06] text-[#0F3540]">
            Not Just Clothes.
            <span className="block text-[#E6321C]">A Story You Wear.</span>
          </h1>

          <p className="max-w-[440px] m-0 mb-7 text-[#6F6A63] text-sm leading-relaxed">
            Bingooo exists for people who believe clothing should say something about who they are. Not louder — just more personal, crafted in 240–280 GSM super-combed cotton.
          </p>

          <div>
            <a
              href="#story"
              onClick={() => triggerHaptic('light')}
              className="inline-flex items-center justify-center min-h-[46px] px-7 rounded-full bg-[#0F3540] text-white text-xs font-bold tracking-wide hover:bg-[#0B2831] transition-all cursor-pointer shadow-sm"
            >
              Read Our Story ↓
            </a>
          </div>
        </div>

        <div className="h-[360px] sm:h-[460px] lg:h-auto overflow-hidden relative lg:rounded-bl-3xl">
          <img
            src="/art/story-ridge.jpg"
            loading="eager"
            alt="Bingooo Atelier — Wear What Defines You"
            className="w-full h-full object-cover object-right"
          />
          <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm text-[#0F3540] text-[11px] font-bold px-3.5 py-1.5 rounded-full border border-[#DDD3C5] shadow-sm">
            Atelier 01 &bull; Est. 2026
          </div>
        </div>
      </section>

      {/* =======================================================
           STATEMENT
      ======================================================= */}
      <section className="py-[clamp(65px,9vw,120px)] px-5 bg-[#0F3540] text-white text-center">
        <div className="text-xs font-semibold tracking-[0.18em] uppercase text-[#F7EEDB]/75 mb-4">
          What We Believe
        </div>

        <h2 className="max-w-[960px] mx-auto m-0 font-script font-normal text-[clamp(36px,5.6vw,68px)] leading-[1.12] text-white">
          Clothes aren&apos;t just what you <span className="text-[#F7EEDB]">wear.</span>
          <br />
          They&apos;re how you <span className="text-[#E6321C]">express.</span>
        </h2>
      </section>

      {/* =======================================================
           STORY
      ======================================================= */}
      <section className="py-[clamp(70px,9vw,120px)]" id="story">
        <div className="container-bingooo grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-[clamp(50px,9vw,140px)] items-center">
          <div className="aspect-[4/5] overflow-hidden bg-[#EDE0CC] max-w-[600px] mx-auto lg:mx-0 w-full">
            <Picture
              image={IMAGES.aboutAtelier}
              sizes="(min-width: 1024px) 45vw, 100vw"
              alt="Bingooo clothing story"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6F6A63] mb-2.5">
              THE BEGINNING
            </div>

            <h2 className="my-2.5 mb-6 text-[clamp(40px,5vw,70px)] leading-[0.88] font-extrabold tracking-[-0.065em] uppercase">
              BUILT<br />
              FOR<br />
              <span className="text-[#e6321c]">YOU.</span>
            </h2>

            <p className="max-w-[600px] m-0 mb-[18px] text-[#6F6A63] text-[13px] leading-[1.85]">
              BINGOOO started with a simple idea: clothing shouldn't feel like something everyone else is wearing.
            </p>

            <p className="max-w-[600px] m-0 mb-[18px] text-[#6F6A63] text-[13px] leading-[1.85]">
              We wanted to create a space where everyday clothing meets individuality — where people can discover pieces, create their own designs and wear something that actually feels like them.
            </p>

            <p className="max-w-[600px] m-0 mb-[18px] text-[#6F6A63] text-[13px] leading-[1.85]">
              From everyday essentials to custom creations, everything we make starts with the same question: <strong>"Does this feel like you?"</strong>
            </p>

            <div className="mt-[30px] text-[10px] font-bold tracking-[0.15em] uppercase font-mono text-[#171717]">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-[#DDD3C5]">
            <div className="p-[35px_25px] border-b sm:border-b-0 sm:border-r border-[#DDD3C5]">
              <div className="text-[clamp(35px,4vw,58px)] font-extrabold tracking-[-0.06em]">
                2026
              </div>
              <div className="mt-[7px] text-[#6F6A63] text-[9px] font-semibold uppercase tracking-[0.12em]">
                Founded
              </div>
            </div>

            <div className="p-[35px_25px] border-b sm:border-b-0 lg:border-r border-[#DDD3C5]">
              <div className="text-[clamp(35px,4vw,58px)] font-extrabold tracking-[-0.06em]">
                001
              </div>
              <div className="mt-[7px] text-[#6F6A63] text-[9px] font-semibold uppercase tracking-[0.12em]">
                First Collection
              </div>
            </div>

            <div className="p-[35px_25px] border-b sm:border-b-0 sm:border-r border-[#DDD3C5]">
              <div className="text-[clamp(35px,4vw,58px)] font-extrabold tracking-[-0.06em]">
                ∞
              </div>
              <div className="mt-[7px] text-[#6F6A63] text-[9px] font-semibold uppercase tracking-[0.12em]">
                Ways To Express
              </div>
            </div>

            <div className="p-[35px_25px]">
              <div className="text-[clamp(35px,4vw,58px)] font-extrabold tracking-[-0.06em] text-[#e6321c]">
                YOU
              </div>
              <div className="mt-[7px] text-[#6F6A63] text-[9px] font-semibold uppercase tracking-[0.12em]">
                The Reason
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           BELIEFS (VALUES)
      ======================================================= */}
      <section className="py-[100px] bg-[#EDE0CC]">
        <div className="container-bingooo">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-[45px] gap-4">
            <div>
              <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6F6A63] mb-2">
                OUR VALUES
              </div>

              <h2 className="m-0 text-[clamp(40px,5vw,68px)] leading-[0.88] font-extrabold tracking-[-0.065em] uppercase">
                WHAT WE<br />
                STAND FOR.
              </h2>
            </div>

            <p className="max-w-[330px] m-0 text-[#6F6A63] text-[11px] leading-[1.7]">
              Three simple ideas guide every piece, product and experience we create.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="min-h-[300px] p-[35px] bg-[#FAF6EE] border border-[#DDD3C5] rounded-2xl flex flex-col justify-between shadow-sm">
              <div>
                <div className="text-[#e6321c] font-mono text-[11px] font-bold">
                  01
                </div>
                <h3 className="mt-[40px] mb-3 font-script text-[28px] text-[#0F3540] leading-tight">
                  Individuality
                </h3>
              </div>
              <p className="max-w-[300px] m-0 text-[#5C574F] text-[13px] leading-[1.7]">
                There is no single way to dress. Your style belongs to you. We create pieces that give you room to make them your own.
              </p>
            </article>

            <article className="min-h-[300px] p-[35px] bg-[#FAF6EE] border border-[#DDD3C5] rounded-2xl flex flex-col justify-between shadow-sm">
              <div>
                <div className="text-[#e6321c] font-mono text-[11px] font-bold">
                  02
                </div>
                <h3 className="mt-[40px] mb-3 font-script text-[28px] text-[#0F3540] leading-tight">
                  Quality
                </h3>
              </div>
              <p className="max-w-[300px] m-0 text-[#5C574F] text-[13px] leading-[1.7]">
                Good design means nothing without good construction. We focus on materials, fit, comfort and details that last.
              </p>
            </article>

            <article className="min-h-[300px] p-[35px] bg-[#FAF6EE] border border-[#DDD3C5] rounded-2xl flex flex-col justify-between shadow-sm">
              <div>
                <div className="text-[#e6321c] font-mono text-[11px] font-bold">
                  03
                </div>
                <h3 className="mt-[40px] mb-3 font-script text-[28px] text-[#0F3540] leading-tight">
                  Community
                </h3>
              </div>
              <p className="max-w-[300px] m-0 text-[#5C574F] text-[13px] leading-[1.7]">
                BINGOOO isn't just a clothing brand. It's a collection of people, ideas, stories and personalities.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* =======================================================
           CUSTOM ATELIER SPLIT
      ======================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-[55%_45%] min-h-[550px] lg:min-h-[600px]">
        <div className="min-h-[380px] lg:min-h-full overflow-hidden">
          <Picture
            image={IMAGES.customStudio}
            sizes="(min-width: 1024px) 55vw, 100vw"
            alt="Bingooo Custom Studio atelier workshop"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="flex flex-col justify-center p-[45px_24px] sm:p-[clamp(45px,7vw,100px)] bg-[#0F3540] text-white">
          <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#E6321C] mb-3">
            BINGOOO ATELIER
          </div>

          <h2 className="my-3 mb-5 font-script text-[clamp(38px,5vw,60px)] leading-[1.05] text-white">
            Wear What Defines You.
          </h2>

          <p className="max-w-[410px] m-0 mb-[30px] text-[#CBDCE0] text-[14px] leading-[1.8]">
            We build streetwear that stands apart. From 240 GSM single jersey cotton to precision-tailored drop shoulders, every garment is engineered for durability, structure, and distinctive style.
          </p>

          <div>
            <Link
              to="/shop"
              onClick={() => triggerHaptic('medium')}
              className="inline-flex items-center justify-center min-h-[48px] px-7 rounded-full bg-[#e6321c] text-white text-xs font-bold tracking-wider hover:bg-[#c52613] hover:-translate-y-0.5 transition-all shadow-sm"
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
            <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6F6A63] mb-2.5">
              THE BINGOOO COMMUNITY
            </div>

            <h2 className="my-2.5 mb-[15px] text-[clamp(40px,6vw,75px)] font-extrabold leading-[0.88] tracking-[-0.07em] uppercase">
              PEOPLE.<br />
              THREADS.<br />
              STORIES.
            </h2>

            <p className="max-w-[470px] mx-auto text-[#6F6A63] text-[12px] leading-[1.7]">
              The best part of BINGOOO isn't what we make. It's the people who make it theirs.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[IMAGES.realFit1, IMAGES.realFit2, IMAGES.realFit3, IMAGES.realFit4].map((image, i) => (
              <div key={i} className="aspect-square overflow-hidden bg-[#EDE0CC]">
                <Picture
                  image={image}
                  sizes="(min-width: 768px) 25vw, 50vw"
                  alt={`Bingooo Community ${i + 1}`}
                  className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-500 ease-out"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =======================================================
           MANIFESTO
      ======================================================= */}
      <section className="py-[110px] px-5 bg-[#F7EEDB] border-t border-[#DDD3C5]">
        <div className="max-w-[1100px] mx-auto text-center">
          <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6F6A63] mb-2.5">
            THE BINGOOO MANIFESTO
          </div>

          <h2 className="my-2.5 mb-[35px] text-[clamp(42px,6vw,80px)] leading-[0.9] font-extrabold tracking-[-0.07em] uppercase">
            WEAR WHAT<br />
            <span className="text-[#e6321c]">DEFINES</span><br />
            YOU.
          </h2>

          <p className="max-w-[650px] mx-auto text-[#6F6A63] text-[13px] leading-[1.8]">
            Don't dress for everyone else. Find your fit. Make your statement. Change your mind. Try something different. Be comfortable. Be weird. Be simple. Be loud. Be you.
          </p>
        </div>
      </section>

      {/* =======================================================
           FINAL CTA
      ======================================================= */}
      <section className="py-[96px] px-5 bg-[#0F3540] text-white text-center relative overflow-hidden">
        <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#F7EEDB]/75 mb-2">
          Ready?
        </div>

        <h2 className="my-2 mb-[22px] font-script text-[clamp(44px,6vw,78px)] leading-[1.0] text-white">
          Find Your Bingooo.
        </h2>

        <p className="max-w-[450px] mx-auto mb-[30px] text-[#CBDCE0] text-[14px] leading-[1.7]">
          Explore the collection or create something that is completely yours.
        </p>

        <Link
          to="/shop"
          onClick={() => triggerHaptic('medium')}
          className="inline-flex items-center justify-center min-h-[48px] px-8 rounded-full bg-white text-[#0F3540] text-xs font-bold tracking-wider hover:bg-[#F7EEDB] hover:-translate-y-0.5 transition-all shadow-md"
        >
          Shop the Collection →
        </Link>
      </section>
    </main>
  );
}

export default AboutPage;
