export const BINGOOO_PHONE_DISPLAY = '+91 79817 87317';
export const BINGOOO_PHONE_RAW = '917981787317';
export const BINGOOO_PHONE_TEL = 'tel:+917981787317';
export const BINGOOO_EMAIL_SUPPORT = 'bingooo.sklm@gmail.com';
export const BINGOOO_EMAIL_HELLO = 'bingooo.sklm@gmail.com';
export const BINGOOO_INSTAGRAM_URL = 'https://www.instagram.com/bingooo.co.in';
export const BINGOOO_INSTAGRAM_HANDLE = '@bingooo.co.in';
export const BINGOOO_YOUTUBE_URL = 'https://www.youtube.com/@bingooo_co_in';
export const BINGOOO_YOUTUBE_HANDLE = '@bingooo_co_in';
export const BINGOOO_YOUTUBE_CHANNEL_ID = 'UCCaP5Fc1F8F6N2EfWNMS_JA';
export const BINGOOO_YOUTUBE_SUBSCRIBE_URL = 'https://www.youtube.com/@bingooo_co_in?sub_confirmation=1';
export const BINGOOO_TWITTER_URL = 'https://twitter.com/bingooo_co';
export const BINGOOO_TWITTER_HANDLE = '@bingooo_co';
export const BINGOOO_COMMUNITY_URL = 'https://chat.whatsapp.com/HRFrD7YPl8f1xdLvPXvDiQ';
export const BINGOOO_MAPS_URL = 'https://maps.app.goo.gl/8YoG4Y6FKkXBRnsLA';
export const BINGOOO_GEO = { latitude: 18.2961104, longitude: 83.8690273 } as const;
export const BINGOOO_ADDRESS = 'Bypass Junction, near Jalsa Restaurant, Simhadwaram, Gujarathipeta, Srikakulam, Andhra Pradesh 532410';

export function getWhatsAppUrl(message?: string): string {
  const defaultMsg = 'Hi Bingooo, I would like to inquire about your apparel collection and custom designs.';
  const text = encodeURIComponent(message || defaultMsg);
  return `https://wa.me/${BINGOOO_PHONE_RAW}?text=${text}`;
}

export function getEmailUrl(subject?: string, body?: string): string {
  const s = subject ? encodeURIComponent(subject) : encodeURIComponent('Inquiry from Bingooo Store');
  const b = body ? `&body=${encodeURIComponent(body)}` : '';
  return `mailto:${BINGOOO_EMAIL_SUPPORT}?subject=${s}${b}`;
}
