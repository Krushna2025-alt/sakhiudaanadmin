import {
  AdCampaign,
  AdPackagePlan,
  BrandInquiryMail,
  SiteControlConfig,
} from '../types/admin';

export const AD_PLACEMENTS = [
  'Hero Banner',
  'Home Mid-Banner',
  'Business Ideas Sidebar',
  'Community Top Strip',
  'Profit Calculator Sponsor',
] as const;

export const INITIAL_AD_CAMPAIGNS: AdCampaign[] = [
  {
    id: 'ad-101',
    brandName: 'Usha Silai Machines',
    companyEmail: 'partnerships@ushasilai.in',
    productTitle: 'Usha Janome Wonder Stitch — Women Entrepreneur Offer',
    tagline: 'Special 12% SHG & Sakhi discount + Free EMI on home tailoring machines.',
    placement: 'Hero Banner',
    bannerImage:
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=900&auto=format&fit=crop&q=80',
    targetUrl: 'https://example.com/usha-sakhi-offer',
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    durationDays: 30,
    priceInr: 15000,
    paymentStatus: 'Paid',
    status: 'Active',
    impressions: 12480,
    clicks: 642,
    notes: 'Paid via UPI/NEFT. Renew discussion due on Dec 28.',
    createdAt: '2026-11-29T10:30:00Z',
  },
  {
    id: 'ad-102',
    brandName: 'Sahyadri Masala & Packaging Co.',
    companyEmail: 'sales@sahyadripack.co.in',
    productTitle: 'Food-Grade Stand-Up Pouches & Glass Jars (Wholesale)',
    tagline: 'Order custom-printed pouches starting at ₹450 per 100 units across Maharashtra.',
    placement: 'Home Mid-Banner',
    bannerImage:
      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=900&auto=format&fit=crop&q=80',
    targetUrl: 'https://example.com/sahyadri-packaging',
    startDate: '2026-12-05',
    endDate: '2026-12-20',
    durationDays: 15,
    priceInr: 7500,
    paymentStatus: 'Paid',
    status: 'Active',
    impressions: 6840,
    clicks: 318,
    notes: 'Targeting Homemade Food & Masala makers.',
    createdAt: '2026-12-04T09:15:00Z',
  },
  {
    id: 'ad-103',
    brandName: 'Vidarbha Silk & Saree Wholesale',
    companyEmail: 'marketing@vidarbhasarees.in',
    productTitle: 'Direct Factory Cotton & Paithani Saree Catalog',
    tagline: 'Zero middleman pricing for women boutique & saree shop owners.',
    placement: 'Community Top Strip',
    bannerImage:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=900&auto=format&fit=crop&q=80',
    targetUrl: 'https://example.com/vidarbha-wholesale',
    startDate: '2026-12-16',
    endDate: '2026-12-30',
    durationDays: 14,
    priceInr: 6000,
    paymentStatus: 'Invoice Sent',
    status: 'Scheduled',
    impressions: 0,
    clicks: 0,
    notes: 'Banner approved. Waiting for payment confirmation before Dec 16.',
    createdAt: '2026-12-12T16:40:00Z',
  },
];

export const INITIAL_BRAND_INQUIRIES: BrandInquiryMail[] = [
  {
    id: 'mail-201',
    companyName: 'Lotus Herbal Beauty Distributors',
    contactPerson: 'Sneha Kulkarni',
    senderEmail: 'sneha.kulkarni@lotusdistributors.in',
    phone: '+91 98220 44120',
    subject: 'Advertisement Inquiry: Parlour Starter Kits Banner on Sakhi Udaan',
    message: `Hello Sakhi Udaan Team,

We supply salon & beauty parlour kits to women entrepreneurs across Yavatmal, Amravati, and Akola. We would like to run a 30-day Hero Banner or Home Mid-Banner advertisement for our new Bridal & Facial Starter Kit.

Please share your pricing packages and banner dimensions. Our budget is around ₹12,000 for 30 days.

Regards,
Sneha Kulkarni
Lotus Herbal Beauty Distributors`,
    requestedPlacement: 'Hero Banner',
    requestedDurationDays: 30,
    proposedBudgetInr: 12000,
    receivedAt: '2026-12-13T17:45:00Z',
    status: 'Unread',
    replies: [],
  },
  {
    id: 'mail-202',
    companyName: 'Mahila Micro-Finance & Mudra Consultancy',
    contactPerson: 'Rajeshwari Deshmukh',
    senderEmail: 'connect@mahilamudrahelp.in',
    phone: '+91 97651 88310',
    subject: 'Sponsorship for Profit Calculator Page (15 Days)',
    message: `Namaste,

We saw your Sakhi Udaan Profit Calculator and Business Ideas platform. We help rural women prepare Mudra Loan project reports and Udyam registration.

We want to sponsor the Profit Calculator section for 15 days to reach serious micro-entrepreneurs. Let us know payment steps and start availability.

Best,
Rajeshwari Deshmukh`,
    requestedPlacement: 'Profit Calculator Sponsor',
    requestedDurationDays: 15,
    proposedBudgetInr: 5500,
    receivedAt: '2026-12-13T11:20:00Z',
    status: 'Unread',
    replies: [],
  },
  {
    id: 'mail-203',
    companyName: 'Annapurna Agro Spices & Raw Materials',
    contactPerson: 'Vikram Joshi',
    senderEmail: 'ads@annapurnaagro.co.in',
    phone: '+91 94231 55009',
    subject: 'Bulk Red Chilli & Papad Flour Ad on Community Section',
    message: `Hi Admin,

We want to advertise our wholesale papad flour, chilli powder, and organic spices directly to women running homemade food businesses on Sakhi Udaan for 7 days as a trial campaign.

Please confirm availability for next week.

Thanks,
Vikram Joshi`,
    requestedPlacement: 'Community Top Strip',
    requestedDurationDays: 7,
    proposedBudgetInr: 3000,
    receivedAt: '2026-12-12T15:10:00Z',
    status: 'Replied',
    replies: [
      {
        id: 'rep-1',
        sentAt: '2026-12-12T18:05:00Z',
        message:
          'Hello Vikram, thank you for reaching out! Our 7-day Community Top Strip slot is ₹3,000. Please share your banner creative (1200x240px) and target link to schedule.',
      },
    ],
  },
];

export const INITIAL_AD_PACKAGES: AdPackagePlan[] = [
  {
    id: 'pkg-starter',
    name: 'Starter Spotlight',
    placement: 'Community Top Strip',
    durationDays: 7,
    priceInr: 3000,
    features: [
      '7 days visibility in Community Chat header',
      'Direct clickable brand link / WhatsApp CTA',
      'Ideal for raw material & local suppliers',
    ],
  },
  {
    id: 'pkg-growth',
    name: 'Growth Partner',
    placement: 'Home Mid-Banner',
    durationDays: 15,
    priceInr: 7500,
    popular: true,
    features: [
      '15 days high-visibility Home Page banner',
      'Brand badge + custom product tagline',
      'Click & impression performance report',
    ],
  },
  {
    id: 'pkg-hero',
    name: 'Hero Brand Takeover',
    placement: 'Hero Banner',
    durationDays: 30,
    priceInr: 15000,
    features: [
      '30 days top-of-page Hero placement',
      'Priority rotation across Home & Ideas pages',
      'Dedicated invoice + end-of-month analytics',
    ],
  },
];

export const INITIAL_SITE_CONTROL: SiteControlConfig = {
  maintenanceMode: false,
  showAdsOnMainSite: true,
  smartMatchEnabled: true,
  communityChatEnabled: true,
  sakhiAiEnabled: true,
  profitCalculatorEnabled: true,
  announcementEnabled: true,
  announcementText:
    'Welcome to Sakhi Udaan — Connect with similar business women & grow your enterprise!',
  supportEmail: 'support@sakhiudaan.org',
  adSalesEmail: 'ads@sakhiudaan.org',
};
