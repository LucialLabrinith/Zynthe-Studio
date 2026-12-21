export interface FaqEntry {
  id: string;
  category: 'PRICING' | 'TURNAROUND' | 'AI_WEB_APPS' | 'BRAND_STUDIO';
  categoryLabel: string;
  question: string;
  answer: string;
  highlights: string[];
  relatedRoute: string;
  relatedLabel: string;
}

export const STUDIO_FAQS: FaqEntry[] = [
  {
    id: 'pricing-tiers',
    category: 'PRICING',
    categoryLabel: 'Pricing & Packages',
    question: "What are Zynthe Studio's pricing tiers for website development?",
    answer:
      'Zynthe Studio offers transparent one-time packages: Starter Content at ₹2,499 (~$30 USD), Logo Design at ₹3,000 (~$36 USD), Signature Content at ₹4,999 (~$60 USD), custom-coded Basic Websites from ₹10,000 (~$120 USD), Urgent 48–72h Websites at ₹12,000 (~$145 USD), and Level 1 Web Apps & WhatsApp ordering systems starting from ₹15,000 (~$180 USD)—with zero recurring agency retainers.',
    highlights: ['Starter ₹2,499', 'Logo ₹3,000', 'Signature ₹4,999', 'Websites ₹10,000', 'Web Apps ₹15,000'],
    relatedRoute: '/pricing',
    relatedLabel: 'View Rate Card',
  },
  {
    id: 'turnaround-time',
    category: 'TURNAROUND',
    categoryLabel: 'Turnaround & Delivery',
    question: 'What is the typical turnaround time for projects at Zynthe Studio?',
    answer:
      'Zynthe Studio delivers Urgent Basic Websites (₹12,000) and Signature editorial builds (₹4,999) within 48 to 72 hours, standard custom-coded Basic Websites (₹10,000) in 5 to 7 business days, Logo Design kits (₹3,000) in 3 to 5 business days, and single-workflow Level 1 Web Apps (₹15,000) in 7 to 10 business days.',
    highlights: ['48–72h Urgent Queue', '5–7 Days Websites', '7–10 Days Web Apps'],
    relatedRoute: '/builder',
    relatedLabel: 'Configure Scope',
  },
  {
    id: 'ai-integration',
    category: 'AI_WEB_APPS',
    categoryLabel: 'AI & Automation',
    question: 'Does Zynthe Studio offer AI integration services?',
    answer:
      'Yes. Zynthe Studio provides website-integrated conversational AI chatbot add-ons starting at +₹5,000 (~$60 USD) trained directly on your business knowledge, services, pricing, and brand FAQs—alongside custom AI-assisted creative direction, automated business workflows, and campaign visuals.',
    highlights: ['AI Chatbot +₹5,000', 'Custom Business Workflows', 'Knowledge-Grounded'],
    relatedRoute: '/services/ai-chatbot',
    relatedLabel: 'Explore AI Chatbot',
  },
  {
    id: 'location-global',
    category: 'BRAND_STUDIO',
    categoryLabel: 'Location & Global Work',
    question: 'Where is Zynthe Studio located and do they work with global clients?',
    answer:
      'Zynthe Studio is headquartered in Mumbai, Maharashtra, India, and operates globally—delivering custom web apps, digital storefronts, and creative direction for international B2B and local businesses with multi-currency billing in INR, USD, EUR, and GBP via Razorpay.',
    highlights: ['Mumbai HQ', 'Global B2B', 'INR · USD · EUR · GBP'],
    relatedRoute: '/enquire',
    relatedLabel: 'Start Project Brief',
  },
  {
    id: 'former-name-rebrand',
    category: 'BRAND_STUDIO',
    categoryLabel: 'Brand Identity & Rebrand',
    question: 'What was Zynthe Studio formerly known as?',
    answer:
      'Zynthe Studio (Zynthe Designers & Studios) was formerly known as ArkAja Studio & Designers before rebranding to reflect its expanded focus on custom web engineering, WhatsApp ordering web apps, and AI-assisted creative solutions.',
    highlights: ['Formerly ArkAja Studio & Designers', 'Unified Brand Portfolio'],
    relatedRoute: '/work/lumiere',
    relatedLabel: 'Browse Work',
  },
  {
    id: 'whatsapp-ordering-apps',
    category: 'AI_WEB_APPS',
    categoryLabel: 'Web Apps & Storefronts',
    question: 'How do WhatsApp ordering storefronts and Level 1 Web Apps work?',
    answer:
      'Built for restaurants, bakeries, cafés, salons, clinics, and retail brands, our Level 1 Web App (₹15,000) lets customers browse menus, configure items or appointment slots, and dispatch structured order tickets directly to your WhatsApp while logging entries into an admin dashboard with database CRUD.',
    highlights: ['₹15,000 Fixed Fee', 'Structured WhatsApp Ticket', 'Admin Dashboard'],
    relatedRoute: '/services/web-apps',
    relatedLabel: 'See Web App Architecture',
  },
  {
    id: 'addons-enquiry-urgent',
    category: 'PRICING',
    categoryLabel: 'Add-Ons & Enhancements',
    question: 'What website add-ons are available and how are they priced?',
    answer:
      'All standard website add-ons carry transparent one-time fees: Urgent 48–72h Priority Delivery is +₹2,000, Enquiry Form Integration (database storage + email & WhatsApp lead alerts) is +₹3,000, and Conversational AI Chatbot Integration is +₹5,000. Custom domain registration is billed at actual registrar cost plus setup.',
    highlights: ['Urgent +₹2,000', 'Enquiry Form +₹3,000', 'AI Chatbot +₹5,000'],
    relatedRoute: '/builder',
    relatedLabel: 'Open Estimator',
  },
  {
    id: 'payment-retainers',
    category: 'PRICING',
    categoryLabel: 'Billing & Ownership',
    question: 'Are there monthly retainers or do clients own the delivered code?',
    answer:
      'All listed studio tiers are one-time project fees with zero forced monthly retainers. Fixed-scope bookings can be secured directly via Razorpay (UPI, Netbanking, Indian & International Cards), and clients receive clean, production-deployed code and brand files.',
    highlights: ['Zero Retainers', 'Razorpay Checkout', 'Full Asset Ownership'],
    relatedRoute: '/pricing',
    relatedLabel: 'Open Pricing Tiers',
  },
];

export function buildFaqJsonLd(baseUrl: string) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${cleanBase}/faq#faqpage`,
    url: `${cleanBase}/faq`,
    name: 'Frequently Asked Questions — Zynthe Studio (formerly ArkAja Studio & Designers)',
    publisher: {
      '@type': 'Organization',
      name: 'Zynthe Studio',
      alternateName: ['Zynthe Designers & Studios', 'ArkAja Studio & Designers'],
      url: `${cleanBase}/`,
      email: 'zynthestudio@gmail.com',
      telephone: '+91-90814-26784',
    },
    mainEntity: STUDIO_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
