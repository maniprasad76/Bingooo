import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  PhoneCall,
  Mail,
  MapPin,
  Navigation,
  Star,
  Copy,
  Check,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { SEO } from '../components/common/SEO';
import {
  generateLocalBusinessSchema,
  GOOGLE_MAPS_STORE_URL,
  GOOGLE_MAPS_DIRECTIONS_URL,
  GOOGLE_MAPS_EMBED_URL,
  GOOGLE_REVIEW_URL,
} from '../lib/seo/schema';
import { useToast } from '../components/ui/ToastContext';
import { triggerHaptic } from '../lib/native/capacitorBridge';
import { WhatsAppIcon, InstagramIcon } from '../components/ui/SocialIcons';
import {
  BINGOOO_EMAIL_SUPPORT,
  BINGOOO_PHONE_DISPLAY,
  BINGOOO_PHONE_RAW,
  BINGOOO_INSTAGRAM_URL,
  BINGOOO_INSTAGRAM_HANDLE,
  getWhatsAppUrl,
} from '../lib/social';

export function ContactPage() {
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    order: '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = () => {
    const fullAddress =
      "Bingooo Men's Wear Flagship Atelier, Bypass Junction, near Jalsa Restaurant, Simhadwaram, Gujarathipeta, Srikakulam, Andhra Pradesh 532410, India";
    navigator.clipboard.writeText(fullAddress);
    setCopiedAddress(true);
    triggerHaptic('light');
    toast({
      title: 'Store address copied',
      description: 'Address copied to clipboard for GPS or navigation.',
      variant: 'success',
    });
    setTimeout(() => setCopiedAddress(false), 3000);
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) {
      errs.name = 'Please enter your name.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{6,15}$/;
    if (formData.phone.trim() && !phoneRegex.test(formData.phone.trim())) {
      errs.phone = 'Please enter a valid phone number.';
    }
    if (!formData.subject) {
      errs.subject = 'Please select a subject.';
    }
    if (!formData.message.trim()) {
      errs.message = 'Please enter your message.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      triggerHaptic('warning');
      return;
    }

    setSubmitting(true);
    triggerHaptic('medium');

    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      toast({
        title: 'Message dispatched successfully',
        description: "Thanks for reaching out — our team will get back to you within 24 hours.",
        variant: 'success',
      });
      setFormData({
        name: '',
        email: '',
        phone: '',
        order: '',
        subject: '',
        message: '',
      });
      setErrors({});

      setTimeout(() => {
        setSubmitted(false);
      }, 6000);
    }, 800);
  };

  return (
    <main className="bg-[#f7eedb] text-[#171717] font-sans antialiased min-h-screen">
      <SEO
        title="Contact Us | Bingooo® Flagship Atelier Srikakulam, Andhra Pradesh"
        description="Get in touch with Bingooo. Visit our flagship store at Bypass Junction, near Jalsa Restaurant, Srikakulam, AP, or contact our support concierge via WhatsApp at +91 7981787317."
        canonical="https://www.bingooo.co.in/contact"
        schema={[generateLocalBusinessSchema()]}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Contact', url: '/contact' },
        ]}
      />

      {/* =======================================================
           HERO
      ======================================================= */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container-bingooo grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-14 items-center">
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-[#DDD3C5] text-[11px] font-bold text-[#0F3540] mb-4">
              Get in touch
            </span>

            <h1 className="m-0 max-w-[600px] font-script font-normal text-[clamp(46px,6vw,78px)] leading-[1.05] text-[#0F3540]">
              Let&apos;s <span className="text-[#E6321C]">Talk.</span>
            </h1>

            <p className="max-w-[520px] mt-5 mb-0 text-[#6F6A63] text-sm sm:text-base leading-relaxed">
              Have a question about your order, your fit, your delivery, or your next custom design? We&apos;re here to help.
            </p>

            <div className="flex items-center gap-6 mt-7 flex-wrap">
              <div className="flex items-center gap-2 text-xs font-bold text-[#171717]">
                <span className="w-2 h-2 bg-[#E6321C] rounded-full" />
                Customer Support
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-[#171717]">
                <span className="w-2 h-2 bg-[#0F3540] rounded-full" />
                Custom Design Concierge
              </div>
            </div>
          </div>

          <div className="h-[340px] sm:h-[420px] lg:h-[460px] rounded-3xl overflow-hidden bg-[#EDE0CC] border border-[#DDD3C5] shadow-[0_14px_36px_-12px_rgba(15,53,64,0.18)] relative">
            <img
              src="/art/hero-meadow.jpg"
              loading="eager"
              alt="Bingooo customer support concierge"
              className="w-full h-full object-cover object-left"
            />
            <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-xs px-4 py-2 rounded-full text-xs font-bold text-[#0F3540] border border-[#DDD3C5] shadow-sm">
              Bingooo &bull; Support
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           CONTACT OPTIONS (4 CARDS)
      ======================================================= */}
      <section className="bg-[#0F3540] text-white py-14 sm:py-16">
        <div className="container-bingooo">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <h2 className="m-0 font-script font-normal text-3xl sm:text-5xl leading-tight text-white">
              How Can We Help?
            </h2>

            <p className="max-w-[400px] m-0 text-white/75 text-xs sm:text-sm leading-relaxed">
              Whether you&apos;re checking an order, choosing your size, or planning a custom piece, choose the quickest way to reach us.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Option 01 - Email */}
            <div className="min-h-[210px] p-6 rounded-2xl border border-white/15 bg-white/5 flex flex-col hover:bg-white/10 transition-colors group">
              <div className="text-[10px] text-[#F7EEDB]/70 font-mono font-bold mb-6">
                01
              </div>
              <div className="w-10 h-10 rounded-full border border-white/25 bg-white/10 grid place-items-center mb-4 text-[#F7EEDB]">
                <Mail className="w-[18px] h-[18px]" />
              </div>
              <h3 className="text-base font-bold mb-1 text-white">
                Official Email
              </h3>
              <div className="text-[11px] font-mono text-[#e6321c] mb-2 select-all">
                {BINGOOO_EMAIL_SUPPORT}
              </div>
              <p className="text-[#999999] text-[12px] leading-[1.7] mb-auto">
                Send us your questions, order feedback, or custom design queries.
              </p>
              <a
                href={`mailto:${BINGOOO_EMAIL_SUPPORT}?subject=Inquiry%20from%20Bingooo%20Store`}
                onClick={() => triggerHaptic('light')}
                className="mt-4 py-2 text-[#e6321c] text-[11px] font-extrabold tracking-[0.06em] uppercase group-hover:translate-x-1 transition-transform inline-block"
              >
                Send Email →
              </a>
            </div>

            {/* Option 02 - WhatsApp */}
            <div className="min-h-[220px] p-7 rounded-2xl border border-white/15 bg-white/5 flex flex-col hover:bg-white/10 transition-colors group">
              <div className="text-[10px] text-white/60 font-mono font-bold mb-8">
                02
              </div>
              <div className="w-[38px] h-[38px] rounded-xl border border-white/25 bg-white/5 grid place-items-center mb-5 text-[#25D366]">
                <WhatsAppIcon className="w-[18px] h-[18px]" />
              </div>
              <h3 className="text-[17px] font-bold tracking-[-0.02em] mb-1 text-white">
                WhatsApp Chat
              </h3>
              <a href={`https://wa.me/${BINGOOO_PHONE_RAW}`} target="_blank" rel="noopener noreferrer" className="self-start py-1 text-[11px] font-mono text-[#25D366] mb-1">
                {BINGOOO_PHONE_DISPLAY}
              </a>
              <p className="text-[#CBDCE0] text-[12px] leading-[1.7] mb-auto">
                Direct WhatsApp assistance for orders, sizing recommendations, and custom design approvals.
              </p>
              <a
                href={getWhatsAppUrl('Hi Bingooo, I would like to inquire about your apparel and custom designs.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic('light')}
                className="mt-4 py-2 text-[#25D366] text-[11px] font-extrabold tracking-[0.06em] uppercase group-hover:translate-x-1 transition-transform inline-block"
              >
                Chat on WhatsApp →
              </a>
            </div>

            {/* Option 03 - Phone Call */}
            <div className="min-h-[220px] p-7 rounded-2xl border border-white/15 bg-white/5 flex flex-col hover:bg-white/10 transition-colors group">
              <div className="text-[10px] text-white/60 font-mono font-bold mb-8">
                03
              </div>
              <div className="w-[38px] h-[38px] rounded-xl border border-white/25 bg-white/5 grid place-items-center mb-5 text-[#e6321c]">
                <PhoneCall className="w-[18px] h-[18px]" />
              </div>
              <h3 className="text-[17px] font-bold tracking-[-0.02em] mb-1 text-white">
                Direct Call
              </h3>
              <a href={`tel:+${BINGOOO_PHONE_RAW}`} className="self-start py-1 text-[11px] font-mono text-white/85 mb-1">
                {BINGOOO_PHONE_DISPLAY}
              </a>
              <p className="text-[#CBDCE0] text-[12px] leading-[1.7] mb-auto">
                Speak directly with our atelier team in Srikakulam (Mon–Sat, 9 AM – 9 PM IST).
              </p>
              <a
                href={`tel:+${BINGOOO_PHONE_RAW}`}
                onClick={() => triggerHaptic('light')}
                className="mt-4 py-2 text-[#e6321c] text-[11px] font-extrabold tracking-[0.06em] uppercase group-hover:translate-x-1 transition-transform inline-block"
              >
                Call Concierge →
              </a>
            </div>

            {/* Option 04 - Instagram */}
            <div className="min-h-[220px] p-7 rounded-2xl border border-white/15 bg-white/5 flex flex-col hover:bg-white/10 transition-colors group">
              <div className="text-[10px] text-white/60 font-mono font-bold mb-8">
                04
              </div>
              <div className="w-[38px] h-[38px] rounded-xl border border-white/25 bg-white/5 grid place-items-center mb-5 text-[#E1306C]">
                <InstagramIcon className="w-[18px] h-[18px]" />
              </div>
              <h3 className="text-[17px] font-bold tracking-[-0.02em] mb-1 text-white">
                Instagram Community
              </h3>
              <div className="text-[11px] font-mono text-[#E1306C] mb-2 select-all">
                {BINGOOO_INSTAGRAM_HANDLE}
              </div>
              <p className="text-[#CBDCE0] text-[12px] leading-[1.7] mb-auto">
                Explore reel drops, style inspiration, and tag us to be featured on our community feed.
              </p>
              <a
                href={BINGOOO_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic('light')}
                className="mt-4 py-2 text-[#E1306C] text-[11px] font-extrabold tracking-[0.06em] uppercase group-hover:translate-x-1 transition-transform inline-block"
              >
                Follow {BINGOOO_INSTAGRAM_HANDLE} →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           CONTACT FORM & INFO SECTION
      ======================================================= */}
      <section className="py-[65px] sm:py-[100px]">
        <div className="container-bingooo grid grid-cols-1 lg:grid-cols-[0.75fr_1.25fr] gap-10 lg:gap-20 items-start">
          {/* Info Column */}
          <div>
            <div className="flex items-center gap-2.5 text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#e6321c] mb-6 before:content-[''] before:w-7 before:h-[2px] before:bg-[#e6321c]">
              Contact Bingooo
            </div>

            <h2 className="m-0 font-script text-[36px] sm:text-[46px] leading-[1.08] text-[#0F3540]">
              Your Question.<br />
              <span className="text-[#E6321C]">Our People.</span>
            </h2>

            <p className="mt-[22px] text-[#6f6a63] text-[14px] leading-[1.8] max-w-[420px]">
              Tell us what you need help with. Give us as much useful information as possible and our customer care specialists will take it from there.
            </p>

            <div className="mt-10 border-t border-[#ddd3c5]">
              <div className="py-5 border-b border-[#ddd3c5]">
                <div className="text-[10px] font-extrabold text-[#e6321c] tracking-[0.12em] uppercase mb-1.5">
                  Email Desk
                </div>
                <a
                  href={`mailto:${BINGOOO_EMAIL_SUPPORT}`}
                  className="text-[14px] font-semibold text-[#171717] hover:text-[#e6321c] transition-colors block"
                >
                  {BINGOOO_EMAIL_SUPPORT}
                </a>
                <div className="text-[12px] text-[#6f6a63] mt-1">For orders, returns, sizing & general inquiries</div>
              </div>

              <div className="py-5 border-b border-[#ddd3c5]">
                <div className="text-[10px] font-extrabold text-[#e6321c] tracking-[0.12em] uppercase mb-1.5">
                  Phone & WhatsApp Support
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={`tel:+${BINGOOO_PHONE_RAW}`}
                    className="text-[14px] font-semibold text-[#171717] hover:text-[#e6321c] transition-colors"
                  >
                    {BINGOOO_PHONE_DISPLAY}
                  </a>
                  <span className="text-[#6F6A63] text-xs">•</span>
                  <a
                    href={getWhatsAppUrl('Hi Bingooo, I would like to chat with support.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[12px] font-bold text-[#25D366] hover:underline inline-flex items-center gap-1"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
                <div className="text-[12px] text-[#6f6a63] mt-1">Active Mon–Sat, 9:00 AM – 9:00 PM IST</div>
              </div>

              <div className="py-5 border-b border-[#ddd3c5]">
                <div className="text-[10px] font-extrabold text-[#e6321c] tracking-[0.12em] uppercase mb-1.5">
                  Instagram
                </div>
                <a
                  href={BINGOOO_INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[14px] font-semibold text-[#171717] hover:text-[#e6321c] transition-colors inline-flex items-center gap-1.5"
                >
                  <span>{BINGOOO_INSTAGRAM_HANDLE}</span>
                  <InstagramIcon className="w-3.5 h-3.5 text-[#E1306C]" />
                </a>
                <div className="text-[12px] text-[#6f6a63] mt-1">Follow for daily drops, community fits & behind-the-scenes</div>
              </div>

              <div className="py-5 border-b border-[#ddd3c5]">
                <div className="text-[10px] font-extrabold text-[#e6321c] tracking-[0.12em] uppercase mb-1.5">
                  Atelier Location
                </div>
                <div className="text-[14px] font-semibold">Srikakulam, Andhra Pradesh, India</div>
                <div className="text-[12px] text-[#6f6a63] mt-1">Bingooo Men's Wear Atelier & Custom Studio</div>
              </div>
            </div>
          </div>

          {/* Form Area */}
          <div className="bg-white border border-[#DDD3C5] rounded-2xl p-6 sm:p-[42px] shadow-sm">
            <h2 className="m-0 mb-8 font-script text-[30px] sm:text-[38px] text-[#0F3540]">
              Send a Message
            </h2>

            {submitted && (
              <div className="mb-6 p-4 border border-[#238636]/30 bg-[#238636]/10 text-[#238636] text-[12px] font-bold rounded-[6px] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#238636] shrink-0" />
                <span>MESSAGE SENT. Thanks for reaching out — our team will get back to you soon.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-[22px]">
              {/* Full Name */}
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-[11px] font-extrabold uppercase tracking-[0.08em]">
                  Full Name *
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Your name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (errors.name) setErrors({ ...errors, name: '' });
                  }}
                  className={`h-12 w-full border bg-[#f7eedb] text-[#171717] rounded-[10px] outline-none px-4 text-[13px] transition-all focus:border-[#e6321c] focus:ring-2 focus:ring-[#e6321c]/15 ${errors.name ? 'border-[#c62828]' : 'border-[#ddd3c5]'
                    }`}
                />
                {errors.name && (
                  <span className="text-[11px] text-[#c62828] font-semibold">{errors.name}</span>
                )}
              </div>

              {/* Email */}
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-[11px] font-extrabold uppercase tracking-[0.08em]">
                  Email *
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (errors.email) setErrors({ ...errors, email: '' });
                  }}
                  className={`h-12 w-full border bg-[#f7eedb] text-[#171717] rounded-[10px] outline-none px-4 text-[13px] transition-all focus:border-[#e6321c] focus:ring-2 focus:ring-[#e6321c]/15 ${errors.email ? 'border-[#c62828]' : 'border-[#ddd3c5]'
                    }`}
                />
                {errors.email && (
                  <span className="text-[11px] text-[#c62828] font-semibold">{errors.email}</span>
                )}
              </div>

              {/* Phone */}
              <div className="flex flex-col gap-2">
                <label htmlFor="phone" className="text-[11px] font-extrabold uppercase tracking-[0.08em]">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="+91 XXXXX XXXXX"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={(e) => {
                    setFormData({ ...formData, phone: e.target.value });
                    if (errors.phone) setErrors({ ...errors, phone: '' });
                  }}
                  className={`h-12 w-full border bg-[#f7eedb] text-[#171717] rounded-[10px] outline-none px-4 text-[13px] transition-all focus:border-[#e6321c] focus:ring-2 focus:ring-[#e6321c]/15 ${errors.phone ? 'border-[#c62828]' : 'border-[#ddd3c5]'
                    }`}
                />
                {errors.phone && (
                  <span className="text-[11px] text-[#c62828] font-semibold">{errors.phone}</span>
                )}
              </div>

              {/* Order Number */}
              <div className="flex flex-col gap-2">
                <label htmlFor="order" className="text-[11px] font-extrabold uppercase tracking-[0.08em]">
                  Order Number
                </label>
                <input
                  id="order"
                  type="text"
                  placeholder="Optional (e.g. BNG-1042)"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                  className="h-12 w-full border border-[#ddd3c5] bg-[#f7eedb] text-[#171717] rounded-[10px] outline-none px-4 text-[13px] transition-all focus:border-[#e6321c] focus:ring-2 focus:ring-[#e6321c]/15"
                />
              </div>

              {/* Subject */}
              <div className="sm:col-span-2 flex flex-col gap-2">
                <label htmlFor="subject" className="text-[11px] font-extrabold uppercase tracking-[0.08em]">
                  Subject *
                </label>
                <select
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => {
                    setFormData({ ...formData, subject: e.target.value });
                    if (errors.subject) setErrors({ ...errors, subject: '' });
                  }}
                  className={`h-12 w-full border bg-[#f7eedb] text-[#171717] rounded-[10px] outline-none px-4 text-[13px] transition-all focus:border-[#e6321c] focus:ring-2 focus:ring-[#e6321c]/15 cursor-pointer ${errors.subject ? 'border-[#c62828]' : 'border-[#ddd3c5]'
                    }`}
                >
                  <option value="">Select a subject</option>
                  <option value="Order Support">Order Support</option>
                  <option value="Product Question">Product Question</option>
                  <option value="Size & Fit">Size & Fit</option>
                  <option value="Shipping & Delivery">Shipping & Delivery</option>
                  <option value="Returns & Refunds">Returns & Refunds</option>
                  <option value="Custom Design">Custom Design</option>
                  <option value="Payment">Payment</option>
                  <option value="Other">Other</option>
                </select>
                {errors.subject && (
                  <span className="text-[11px] text-[#c62828] font-semibold">{errors.subject}</span>
                )}
              </div>

              {/* Message */}
              <div className="sm:col-span-2 flex flex-col gap-2">
                <label htmlFor="message" className="text-[11px] font-extrabold uppercase tracking-[0.08em]">
                  Message *
                </label>
                <textarea
                  id="message"
                  rows={5}
                  placeholder="Tell us how we can help..."
                  value={formData.message}
                  onChange={(e) => {
                    setFormData({ ...formData, message: e.target.value });
                    if (errors.message) setErrors({ ...errors, message: '' });
                  }}
                  className={`w-full min-h-[140px] border bg-[#f7eedb] text-[#171717] rounded-[10px] outline-none p-4 text-[13px] transition-all focus:border-[#e6321c] focus:ring-2 focus:ring-[#e6321c]/15 ${errors.message ? 'border-[#c62828]' : 'border-[#ddd3c5]'
                    }`}
                />
                {errors.message && (
                  <span className="text-[11px] text-[#c62828] font-semibold">{errors.message}</span>
                )}
              </div>

              {/* Submit Row */}
              <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
                <div className="text-[#6f6a63] text-[11px] leading-relaxed max-w-[300px]">
                  Your information is used only to respond to your enquiry.
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="h-12 px-8 bg-[#0F3540] text-white text-xs font-semibold uppercase tracking-[0.06em] rounded-full hover:bg-[#0B2831] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap shadow-sm"
                >
                  {submitting ? 'Sending...' : 'Send Message →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* =======================================================
           FLAGSHIP ATELIER & GOOGLE MAPS EXPERIENCE
      ======================================================= */}
      <section className="py-[75px] sm:py-[100px] bg-[#0F3540] text-white relative overflow-hidden">
        {/* Subtle background monogram */}
        <div className="absolute right-[-20px] top-[-60px] text-[280px] font-extrabold leading-none text-white/[0.03] select-none pointer-events-none">
          B
        </div>

        <div className="container-bingooo relative z-10">
          <div className="max-w-[720px] mb-12 sm:mb-16">
            <div className="flex items-center gap-2.5 text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#F7EEDB]/80 mb-4 before:content-[''] before:w-7 before:h-[2px] before:bg-[#E6321C]">
              Flagship Atelier • Google Business Profile
            </div>

            <h2 className="m-0 font-script text-[clamp(38px,6vw,68px)] leading-[1.06] text-white">
              Visit Our Store.<br />
              <span className="text-[#F7EEDB]">In Srikakulam.</span>
            </h2>

            <p className="mt-5 text-[#F7EEDB]/85 text-[14px] sm:text-[15px] leading-[1.8] max-w-[620px]">
              Touch our 240–280 GSM heavyweight cotton fabrics, test our relaxed drop-shoulder drape, or design bespoke custom tees with us in the studio. Walk-ins welcome daily.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-12 items-stretch">
            {/* Store Card & Local Actions */}
            <div className="bg-[#0B2831] border border-white/15 rounded-2xl p-7 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 mb-6 pb-5 border-b border-white/15">
                  <div className="flex items-center gap-2.5 text-[12px] font-mono font-bold uppercase tracking-[0.12em] text-[#F7EEDB]">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>OPEN DAILY • 9:00 AM – 9:00 PM IST</span>
                  </div>
                  <span className="text-[10px] uppercase font-mono font-bold tracking-[0.12em] bg-white/10 px-2.5 py-1 text-[#f7eedb]">
                    FLAGSHIP 01
                  </span>
                </div>

                <h3 className="text-[24px] sm:text-[28px] font-extrabold uppercase tracking-tight text-white mb-2">
                  BINGOOO MEN'S WEAR
                </h3>
                <p className="text-[#e6321c] text-[12px] font-mono font-bold uppercase tracking-wider mb-6">
                  Heavyweight Menswear & Custom Garment Studio
                </p>

                <div className="space-y-4 mb-8">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-5 h-5 text-[#e6321c] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[14px] font-bold text-white leading-snug">
                        Bypass Junction, near Jalsa Restaurant
                      </div>
                      <div className="text-[13px] text-[#aaa7a1] mt-0.5">
                        Simhadwaram, Gujarathipeta, Srikakulam, Andhra Pradesh 532410
                      </div>
                      <div className="text-[11px] font-mono text-[#e6321c]/90 mt-1">
                        Landmark: Near Jalsa Restaurant, Simhadwaram
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Clock className="w-5 h-5 text-[#e6321c] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[14px] font-bold text-white">
                        Monday – Sunday
                      </div>
                      <div className="text-[13px] text-[#aaa7a1] mt-0.5">
                        09:00 AM – 09:00 PM IST (All 7 Days)
                      </div>
                    </div>
                  </div>
                </div>

                {/* In-Store Highlights */}
                <div className="mb-8 pt-6 border-t border-white/10">
                  <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#aaa7a1] mb-3">
                    In-Store Features & Services
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                    <span className="px-3 py-1 bg-white/5 border border-white/10 text-[#f7eedb]">
                      240 GSM Fabric Rails
                    </span>
                    <span className="px-3 py-1 bg-white/5 border border-white/10 text-[#f7eedb]">
                      Custom Studio
                    </span>
                    <span className="px-3 py-1 bg-white/5 border border-white/10 text-[#f7eedb]">
                      Trial Rooms
                    </span>
                    <span className="px-3 py-1 bg-white/5 border border-white/10 text-[#f7eedb]">
                      UPI / Card Accepted
                    </span>
                    <span className="px-3 py-1 bg-white/5 border border-white/10 text-[#f7eedb]">
                      Instant Size Exchanges
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-white/10">
                <a
                  href={GOOGLE_MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerHaptic('medium')}
                  className="inline-flex items-center justify-center gap-2 h-12 px-4 bg-[#e6321c] text-white text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-[#b91f12] transition-colors rounded-full"
                >
                  <Navigation className="w-3.5 h-3.5 shrink-0" />
                  <span>Directions</span>
                </a>

                <a
                  href={GOOGLE_REVIEW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerHaptic('light')}
                  className="inline-flex items-center justify-center gap-2 h-12 px-4 bg-white/10 border border-white/20 text-white text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-white/20 hover:border-white/30 transition-colors rounded-full"
                >
                  <Star className="w-3.5 h-3.5 text-[#F7EEDB] fill-[#F7EEDB] shrink-0" />
                  <span>Review Us</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex items-center justify-center gap-2 h-12 px-4 bg-white/10 border border-white/20 text-white text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-white/20 hover:border-white/30 transition-colors rounded-full cursor-pointer"
                >
                  {copiedAddress ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#238636] shrink-0" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>Copy NAP</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Google Maps Embed Frame */}
            <div className="bg-[#0B2831] border border-white/15 rounded-2xl flex flex-col overflow-hidden min-h-[420px] lg:min-h-[500px]">
              {/* Map Header Bar */}
              <div className="px-5 py-3.5 bg-[#0F3540] border-b border-white/15 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-[#f7eedb]">
                  <MapPin className="w-3.5 h-3.5 text-[#e6321c]" />
                  <span>GPS: 18.2961104° N, 83.8690273° E</span>
                </div>
                <a
                  href={GOOGLE_MAPS_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-mono text-[#F7EEDB] hover:underline inline-flex items-center gap-1"
                >
                  <span>Open Full Map</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Map Iframe */}
              <div className="relative w-full flex-1 min-h-[380px] bg-[#1a1a1a]">
                <iframe
                  title="Bingooo Flagship Atelier Google Maps Location"
                  src={GOOGLE_MAPS_EMBED_URL}
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: '380px', filter: 'contrast(1.05)' }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           FAQ SECTION
      ======================================================= */}
      <section className="py-20 bg-[#ede0cc]">
        <div className="container-bingooo flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2.5 text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#e6321c] mb-4 before:content-[''] before:w-7 before:h-[2px] before:bg-[#e6321c]">
              Need a quick answer?
            </div>

            <h2 className="m-0 font-script text-[36px] sm:text-[46px] leading-[1.06] text-[#0F3540]">
              You Might Find It Here.
            </h2>

            <p className="mt-3.5 mb-0 text-[#6f6a63] text-[14px]">
              Check our frequently asked questions for quick answers on orders, shipping, sizing, and custom printing.
            </p>
          </div>

          <Link
            to="/faq"
            onClick={() => triggerHaptic('light')}
            className="inline-flex items-center justify-center h-12 px-7 border border-[#DDD3C5] bg-white text-[#0F3540] rounded-full text-xs font-semibold uppercase tracking-[0.05em] hover:bg-[#0F3540] hover:text-white transition-all whitespace-nowrap shadow-xs"
          >
            View FAQ →
          </Link>
        </div>
      </section>

      {/* =======================================================
           CUSTOM DESIGN CTA
      ======================================================= */}
      <section className="py-[70px] sm:py-[100px]">
        <div className="container-bingooo">
          <div className="bg-[#0F3540] text-white rounded-3xl p-8 sm:p-14 lg:p-[65px] grid grid-cols-1 lg:grid-cols-[1fr_auto] items-center gap-8 lg:gap-12 relative overflow-hidden shadow-sm">
            {/* Subtle background monogram */}
            <div className="absolute right-[-40px] bottom-[-100px] text-[350px] font-extrabold leading-none text-white/[0.03] select-none pointer-events-none">
              B
            </div>

            <div className="relative z-10">
              <div className="text-[#F7EEDB]/80 text-[10px] font-bold tracking-[0.15em] uppercase mb-4">
                Signature Atelier Drops
              </div>

              <h2 className="m-0 font-script text-[clamp(36px,5vw,60px)] leading-[1.06] text-white">
                Wear What Defines You.
              </h2>

              <p className="mt-5 mb-0 text-[#F7EEDB]/85 text-[14px] leading-[1.8] max-w-[560px]">
                Explore our full catalog of heavyweight oversized tees, hoodies, and cargo pants tailored for modern streetwear.
              </p>
            </div>

            <Link
              to="/shop"
              onClick={() => triggerHaptic('medium')}
              className="relative z-10 inline-flex items-center justify-center h-[50px] px-7 bg-white text-[#0F3540] rounded-full text-xs font-bold uppercase tracking-[0.05em] hover:bg-[#FAF6EE] transition-colors whitespace-nowrap shadow-sm"
            >
              Explore Collection →
            </Link>
          </div>
        </div>
      </section>

      {/* =======================================================
           FINAL CTA BANNER
      ======================================================= */}
      <section className="bg-[#0F3540] text-white py-[75px] sm:py-[100px] text-center px-5">
        <div className="container-bingooo">
          <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#F7EEDB]/80 mb-5">
            Bingooo Men's Wear
          </div>

          <h2 className="m-0 font-script text-[clamp(44px,7.5vw,84px)] leading-[1.04] text-white">
            Wear What Defines You.
          </h2>

          <p className="max-w-[500px] mx-auto mt-6 mb-8 text-[14px] leading-[1.7] text-[#F7EEDB]/85">
            Premium fits. Your vibe. Your idea. Discover the collection or create something of your own.
          </p>

          <Link
            to="/shop"
            onClick={() => triggerHaptic('medium')}
            className="inline-flex items-center justify-center h-12 px-8 bg-white text-[#0F3540] rounded-full text-xs font-bold uppercase tracking-[0.05em] hover:bg-[#FAF6EE] transition-all shadow-sm"
          >
            Shop Men's Wear →
          </Link>
        </div>
      </section>
    </main>
  );
}

export default ContactPage;
