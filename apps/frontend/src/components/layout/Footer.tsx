import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail } from 'lucide-react';
import { api } from '../../lib/api/client';
import { triggerHaptic } from '../../lib/native/capacitorBridge';
import {
  WhatsAppIcon,
  InstagramIcon,
} from '../ui/SocialIcons';
import {
  getWhatsAppUrl,
  BINGOOO_INSTAGRAM_URL,
  BINGOOO_EMAIL_SUPPORT,
  BINGOOO_PHONE_DISPLAY,
  BINGOOO_PHONE_TEL,
} from '../../lib/social';

export function Footer() {
  const [email, setEmail] = useState('');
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
        .post('/users/newsletter', { email: email.trim() })
        .catch(() => {
          // Graceful fallback when newsletter service is offline
        });
      setSubscribed(true);
      setEmail('');
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <footer role="contentinfo" aria-label="Bingooo Footer" className="bg-[#F3F3F3] font-sans text-[#171717]">
      <div className="bg-white rounded-t-[40px] sm:rounded-t-[64px] border-t border-[#EAEAEA] pt-14 sm:pt-20">
        {/* ── Centered Minimal CTA Block (Inspired by Reference Bottom Band) ── */}
        <div className="container-bingooo flex flex-col items-center text-center pb-12 sm:pb-16">
          <div className="w-16 h-16 rounded-full bg-white border border-[#EAEAEA] shadow-[0_2px_10px_rgba(0,0,0,0.04)] flex items-center justify-center mb-5 p-3">
            <img
              src="/bingooo-submark.png?v=3"
              alt="Bingooo"
              className="w-full h-full object-contain select-none"
            />
          </div>

          <h2 className="m-0 max-w-md font-heading font-semibold text-2xl sm:text-4xl leading-[1.16] tracking-[-0.03em] text-[#171717]">
            Start your next{' '}
            <span className="text-[#737373]">custom drop or order</span>
          </h2>

          {/* Two Clean Action Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={`mailto:${BINGOOO_EMAIL_SUPPORT}`}
              onClick={() => triggerHaptic('light')}
              className="h-10 px-5 rounded-full bg-[#191919] hover:bg-[#333333] text-white text-xs font-medium inline-flex items-center gap-2 transition-colors"
            >
              <Mail size={13} />
              <span>Email Us</span>
            </a>

            <a
              href={getWhatsAppUrl('Hi Bingooo!')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerHaptic('light')}
              className="h-10 px-5 rounded-full bg-white border border-[#E5E5E5] hover:border-[#171717] text-[#171717] text-xs font-medium inline-flex items-center gap-2 transition-colors"
            >
              <WhatsAppIcon className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* Subtle Compact Inline Updates Form */}
          <div className="mt-7 w-full max-w-sm">
            {subscribed ? (
              <div className="px-4 py-2.5 rounded-full bg-[#F3F3F3] border border-[#E5E5E5] text-xs font-medium text-[#171717] inline-flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#171717] shrink-0" />
                <span>Subscribed for upcoming drops.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex items-center gap-2 bg-[#F7F7F7] border border-[#E5E5E5] rounded-full p-1 pl-4">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email for drop updates"
                  aria-label="Email address"
                  className="flex-1 min-w-0 bg-transparent text-xs text-[#171717] placeholder:text-[#8A8A8A] outline-none"
                />
                <button
                  type="submit"
                  disabled={isSubscribing}
                  className="h-8 px-4 rounded-full bg-[#191919] hover:bg-[#333333] text-white text-[11px] font-medium shrink-0 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isSubscribing ? '...' : 'Join'}
                </button>
              </form>
            )}
          </div>

          {/* Whisper-Clean Address + Contact Meta */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-[#737373]">
            <a href={BINGOOO_PHONE_TEL} className="hover:text-[#171717] transition-colors">
              {BINGOOO_PHONE_DISPLAY}
            </a>
            <span className="text-[#D4D4D4]">&middot;</span>
            <a href={`mailto:${BINGOOO_EMAIL_SUPPORT}`} className="hover:text-[#171717] transition-colors">
              {BINGOOO_EMAIL_SUPPORT}
            </a>
            <span className="text-[#D4D4D4]">&middot;</span>
            <span>Srikakulam, AP 532410</span>
          </div>
        </div>

        {/* ── Whisper-Clean Bottom Legal Row ── */}
        <div className="border-t border-[#EFEFEF]">
          <div className="container-bingooo pt-5 pb-[112px] md:py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] text-[#737373]">
            <span>© 2026 Bingooo. All rights reserved.</span>

            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
              <Link to="/shop" onClick={scrollToTop} className="hover:text-[#171717] transition-colors">
                Shop
              </Link>
              <span className="text-[#D4D4D4]">/</span>
              <Link to="/customize" onClick={scrollToTop} className="hover:text-[#171717] transition-colors">
                Studio
              </Link>
              <span className="text-[#D4D4D4]">/</span>
              <Link to="/track-order" onClick={scrollToTop} className="hover:text-[#171717] transition-colors">
                Track Order
              </Link>
              <span className="text-[#D4D4D4]">/</span>
              <Link to="/shipping-policy" onClick={scrollToTop} className="hover:text-[#171717] transition-colors">
                Shipping
              </Link>
              <span className="text-[#D4D4D4]">/</span>
              <Link to="/returns-refunds" onClick={scrollToTop} className="hover:text-[#171717] transition-colors">
                Returns
              </Link>
              <span className="text-[#D4D4D4]">/</span>
              <Link to="/privacy-policy" onClick={scrollToTop} className="hover:text-[#171717] transition-colors">
                Privacy Policy
              </Link>
              <span className="text-[#D4D4D4]">/</span>
              <Link to="/terms" onClick={scrollToTop} className="hover:text-[#171717] transition-colors">
                Terms
              </Link>
              <span className="text-[#D4D4D4]">/</span>
              <a
                href={BINGOOO_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic('light')}
                className="hover:text-[#171717] transition-colors"
              >
                Instagram
              </a>
              <span className="text-[#D4D4D4]">/</span>
              <a
                href="https://www.instagram.com/oreyprasaduuuu/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Website by oreyprasaduuuu on Instagram"
                onClick={() => triggerHaptic('light')}
                className="inline-flex items-center gap-1 hover:text-[#171717] transition-colors"
              >
                <span>by oreyprasaduuuu</span>
                <InstagramIcon className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
