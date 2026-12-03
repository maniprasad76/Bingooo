// ─────────────────────────────────────────────────────────
// Schema.org Structured Data Generators for Bingooo
// ─────────────────────────────────────────────────────────

import {
  SITE_URL,
  BRAND_NAME,
  productSchema,
  GOOGLE_MAPS_STORE_URL,
  GOOGLE_MAPS_DIRECTIONS_URL,
  GOOGLE_MAPS_EMBED_URL,
  GOOGLE_REVIEW_URL,
  localBusinessSchema,
} from './catalog-seo.mjs';

export {
  SITE_URL,
  BRAND_NAME,
  GOOGLE_MAPS_STORE_URL,
  GOOGLE_MAPS_DIRECTIONS_URL,
  GOOGLE_MAPS_EMBED_URL,
  GOOGLE_REVIEW_URL,
};

/**
 * Serialize structured data for an inline <script type="application/ld+json">.
 * JSON.stringify leaves `<` intact, so a value containing `</script>` would
 * close the tag and let the rest run as HTML; `<` is the same character
 * to a JSON parser but inert to the HTML parser.
 */
export function toJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface FaqItemSchema {
  question: string;
  answer: string;
}

/**
 * Organization Schema
 */
export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    '@id': `${SITE_URL}/#organization`,
    name: BRAND_NAME,
    alternateName: ['Bingooo Apparel', 'Bingooo Streetwear', 'Bingooo Clothing India'],
    url: SITE_URL,
    logo: `${SITE_URL}/brand-logo.png`,
    image: `${SITE_URL}/brand-logo.png`,
    description:
      'Contemporary Indian luxury streetwear crafted with 240 to 280 GSM heavyweight cotton and bespoke custom apparel.',
    keywords:
      'oversized t-shirts for men, 240 gsm oversized t shirt, heavyweight streetwear india, custom oversized t shirt printing india, drop shoulder t-shirt, 380 gsm fleece hoodie',
    knowsAbout: [
      '240 GSM Cotton Fabric',
      'Oversized Streetwear',
      'DTF Custom Printing',
      'Heavyweight Hoodies',
      'Custom Apparel Design',
    ],
    telephone: '+91-7981787317',
    email: 'bingooo.sklm@gmail.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Bypass Junction, near Jalsa Restaurant, Simhadwaram, Gujarathipeta',
      addressLocality: 'Srikakulam',
      addressRegion: 'Andhra Pradesh',
      postalCode: '532410',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: '18.2961104',
      longitude: '83.8690273',
    },
    hasMap: GOOGLE_MAPS_STORE_URL,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '09:00',
        closes: '21:00',
      },
    ],
    sameAs: [
      'https://www.instagram.com/bingooo.co.in',
      'https://www.youtube.com/@bingooo_co_in',
      'https://twitter.com/bingooo_co',
      'https://wa.me/917981787317',
      GOOGLE_MAPS_STORE_URL,
    ],
    priceRange: '₹₹',
  };
}

/**
 * WebSite Schema with SearchAction
 */
export function generateWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: BRAND_NAME,
    alternateName: ['Bingooo Apparel', 'Bingooo Streetwear', 'Bingooo Clothing India'],
    keywords:
      'oversized t-shirts for men, 240 gsm oversized t shirt, heavyweight streetwear india, custom t-shirt printing india, drop shoulder t-shirt',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/shop?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * Product schema — see catalog-seo.mjs (shared with the build-time prerender).
 */
export function generateProductSchema(product: Record<string, any>) {
  return productSchema(product);
}

/**
 * BreadcrumbList Schema
 */
export function generateBreadcrumbsSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

/**
 * FAQPage Schema
 */
export function generateFaqSchema(faqs: FaqItemSchema[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * ItemList Schema — for Shop / Category listing pages (enables Google rich sitelinks)
 */
export function generateItemListSchema(
  items: Array<{ name: string; slug: string; price: number; image?: string }>,
  listName = 'Bingooo Products',
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    numberOfItems: items.length,
    itemListElement: items.slice(0, 10).map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: `${SITE_URL}/product/${item.slug}`,
      image: item.image
        ? item.image.startsWith('http')
          ? item.image
          : `${SITE_URL}${item.image}`
        : `${SITE_URL}/brand-logo.png`,
    })),
  };
}

/**
 * CollectionPage Schema — for category pages
 */
export function generateCollectionPageSchema(
  name: string,
  description: string,
  slug: string,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE_URL}/category/${slug}/#collection`,
    name,
    description,
    url: `${SITE_URL}/category/${slug}`,
    isPartOf: { '@id': `${SITE_URL}/#website` },
  };
}

/**
 * LocalBusiness Schema — richer than ClothingStore alone, boosts Google Maps pack
 */
export function generateLocalBusinessSchema() {
  return localBusinessSchema();
}


