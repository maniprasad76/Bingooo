import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { api } from '../../lib/api/client';
import { triggerHaptic } from '../../lib/native/capacitorBridge';
import {
  WhatsAppIcon,
  InstagramIcon,
  YouTubeIcon,
  XTwitterIcon,
} from '../ui/SocialIcons';
import {
  getWhatsAppUrl,
  BINGOOO_INSTAGRAM_URL,
  BINGOOO_INSTAGRAM_HANDLE,
  BINGOOO_PHONE_DISPLAY,
  BINGOOO_PHONE_TEL,
  BINGOOO_EMAIL_SUPPORT,
  BINGOOO_YOUTUBE_URL,
  BINGOOO_YOUTUBE_HANDLE,
  BINGOOO_TWITTER_URL,
  BINGOOO_TWITTER_HANDLE,
} from '../../lib/social';

const PRIMARY_FOOTER_LINKS = [
  { label: 'Our Story', href: '/about' },
  { label: 'Shop Men', href: '/shop?category=men' },
  { label: 'Shop Women', href: '/shop?category=women' },
  { label: 'Custom Studio', href: '/customize' },
  { label: 'Track Order', href: '/track-order' },
];

const SUPPORT_LINKS = [
  { label: 'Shipping', href: '/shipping-policy' },
  { label: 'Returns', href: '/returns-refunds' },
  { label: 'Size Guide', href: '/size-guide' },
  { label: 'FAQs', href: '/faq' },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@') || isSubscribing) return;
    triggerHaptic('medium');
    setIsSubscribing(true);
    try {
      await api
        .post('/users/newsletter', {
          email: email.trim(),
          firstName: firstName.trim() || undefined,
        })
        .catch(() => {
          // Graceful fallback when newsletter service is offline
        });
      setSubscribed(true);
      setEmail('');
      setFirstName('');
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <footer role="contentinfo" aria-label="Bingooo Footer" className="relative font-sans bg-[#0F3540] text-white overflow-hidden">
      {/* ── Main 3-Column Editorial Band with Meadow Artwork Along Lower Horizon ── */}
      <div className="relative overflow-hidden">
        <img
          src="/art/footer-meadow.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none select-none"
        />
        {/* Side & upper ocean-teal scrim keeps text crisp over painted flowers while keeping meadow vibrant below */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0F3540]/95 via-[#0F3540]/72 to-[#0F3540]/20 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B2831]/80 via-transparent to-[#0B2831]/80 pointer-events-none"
        />

        <div className="relative z-10 container-bingooo pt-12 sm:pt-14 pb-24 sm:pb-28">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_1.45fr_1fr] gap-10 md:gap-0 items-start">
            {/* LEFT: Navigation Links & Original Social Icons */}
            <div className="md:pr-10 flex flex-col items-start">
              <nav aria-label="Footer navigation" className="space-y-3">
                {PRIMARY_FOOTER_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={scrollToTop}
                    className="block text-sm font-semibold tracking-wide text-[#FAF6EE] hover:text-white drop-shadow-[0_1px_4px_rgba(8,31,38,0.85)] transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="flex items-center gap-2.5 flex-wrap mt-7">
                <a
                  href={BINGOOO_INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow Bingooo on Instagram (${BINGOOO_INSTAGRAM_HANDLE})`}
                  onClick={() => triggerHaptic('light')}
                  className="w-9 h-9 rounded-full border border-white/80 bg-[#FAF6EE]/95 hover:bg-white hover:scale-105 flex items-center justify-center shadow-sm transition-all"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <a
                  href={BINGOOO_YOUTUBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Subscribe on YouTube (${BINGOOO_YOUTUBE_HANDLE})`}
                  onClick={() => triggerHaptic('light')}
                  className="w-9 h-9 rounded-full border border-white/80 bg-[#FAF6EE]/95 hover:bg-white hover:scale-105 flex items-center justify-center shadow-sm transition-all"
                >
                  <YouTubeIcon className="w-4 h-4" />
                </a>
                <a
                  href={getWhatsAppUrl('Hi Bingooo!')}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Chat on WhatsApp (${BINGOOO_PHONE_DISPLAY})`}
                  onClick={() => triggerHaptic('light')}
                  className="w-9 h-9 rounded-full border border-white/80 bg-[#FAF6EE]/95 hover:bg-white hover:scale-105 flex items-center justify-center shadow-sm transition-all"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                </a>
                <a
                  href={BINGOOO_TWITTER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow Bingooo on X/Twitter (${BINGOOO_TWITTER_HANDLE})`}
                  onClick={() => triggerHaptic('light')}
                  className="w-9 h-9 rounded-full border border-white/80 bg-[#FAF6EE]/95 hover:bg-white hover:scale-105 flex items-center justify-center shadow-sm transition-all"
                >
                  <XTwitterIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* CENTER: Get Updates Editorial Newsletter */}
            <div className="md:px-10 md:border-x md:border-white/25 text-center">
              <h2 className="font-script font-normal text-3xl sm:text-4xl text-[#FAF6EE] tracking-wide leading-tight drop-shadow-[0_1px_6px_rgba(8,31,38,0.6)]">
                Get Updates
              </h2>
              <p className="mt-2 mb-6 text-xs sm:text-[13px] italic text-[#F7EEDB]/90 max-w-[310px] mx-auto leading-relaxed">
                Subscribe to our newsletter to receive new drops, Custom Studio launches, and exclusive updates.
              </p>

              {subscribed ? (
                <div className="max-w-md mx-auto px-4 py-3.5 rounded-md bg-[#092129]/75 border border-white/40 text-xs sm:text-sm font-medium text-[#FAF6EE] flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>You&apos;re in the loop! Watch your inbox for our next drop.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="max-w-md mx-auto space-y-2.5 text-left">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="*Email"
                    aria-label="Email address"
                    className="w-full h-10 px-3.5 rounded-md bg-[#092129]/55 border border-white/50 focus:border-[#F7EEDB] text-xs sm:text-sm text-white placeholder:text-white/70 outline-none transition-colors"
                  />
                  <div className="flex items-stretch gap-2.5">
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="*First Name"
                      aria-label="First name"
                      className="flex-1 min-w-0 h-10 px-3.5 rounded-md bg-[#092129]/55 border border-white/50 focus:border-[#F7EEDB] text-xs sm:text-sm text-white placeholder:text-white/70 outline-none transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={isSubscribing}
                      onClick={() => triggerHaptic('light')}
                      className="h-10 px-5 rounded-md bg-[#F7EEDB] hover:bg-white text-[#0F3540] text-[11px] sm:text-xs font-extrabold uppercase tracking-widest shrink-0 transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap shadow-xs"
                    >
                      {isSubscribing ? 'SENDING...' : 'SIGN UP'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* RIGHT: Direct Message CTA, Contact Details & Quick Help */}
            <div className="md:pl-10 flex flex-col md:items-end md:text-right drop-shadow-[0_1px_4px_rgba(8,31,38,0.85)]">
              <Link
                to="/contact"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FAF6EE] hover:text-white group transition-colors"
              >
                <span>Send Us A Message</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <div className="mt-5 space-y-1 text-xs sm:text-[13px] text-[#F7EEDB]/90 leading-relaxed">
                <p className="m-0">
                  <a href={BINGOOO_PHONE_TEL} className="text-[#FAF6EE] hover:text-white transition-colors font-medium">
                    {BINGOOO_PHONE_DISPLAY}
                  </a>
                </p>
                <p className="m-0">
                  <a href={`mailto:${BINGOOO_EMAIL_SUPPORT}`} className="text-[#FAF6EE] hover:text-white transition-colors">
                    {BINGOOO_EMAIL_SUPPORT}
                  </a>
                </p>
                <p className="m-0 pt-1 text-white/85">
                  Bypass Junction, Simhadwaram
                  <br />
                  Srikakulam, Andhra Pradesh 532410
                </p>
              </div>

              <div className="mt-6 flex flex-wrap md:justify-end gap-x-4 gap-y-1.5">
                {SUPPORT_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={scrollToTop}
                    className="text-xs font-medium text-[#F7EEDB]/85 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <Link
                to="/"
                onClick={scrollToTop}
                aria-label="Bingooo Home"
                className="mt-6 inline-block text-xl font-extrabold tracking-[-0.04em] leading-none text-white"
              >
                Bingooo<span className="text-[#E6321C]">.</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── Solid Darker Bottom Legal Strip (clears floating MobileNav cleanly) ── */}
      <div className="relative z-10 bg-[#081F26] border-t border-white/15">
        <div className="container-bingooo pt-4 pb-[120px] md:py-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-[11px] text-white/75">
          <span>© 2026 Bingooo. All rights reserved.</span>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            <Link to="/privacy-policy" onClick={scrollToTop} className="text-[#FAF6EE]/80 hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" onClick={scrollToTop} className="text-[#FAF6EE]/80 hover:text-white transition-colors">
              Terms of Service
            </Link>
            <span className="inline-flex items-center gap-1.5">
              <span>Website by</span>
              <a
                href="https://www.instagram.com/oreyprasaduuuu/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Website by oreyprasaduuuu on Instagram"
                onClick={() => triggerHaptic('light')}
                className="text-[#F7EEDB] hover:text-[#E6321C] transition-colors inline-flex items-center gap-1 group font-semibold"
              >
                <span className="group-hover:underline underline-offset-2">oreyprasaduuuu</span>
                <InstagramIcon className="w-3 h-3" />
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
