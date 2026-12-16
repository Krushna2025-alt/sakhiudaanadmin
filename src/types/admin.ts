export type AdPlacement =
  | 'Hero Banner'
  | 'Home Mid-Banner'
  | 'Business Ideas Sidebar'
  | 'Community Top Strip'
  | 'Profit Calculator Sponsor';

export type AdStatus = 'Active' | 'Scheduled' | 'Paused' | 'Expired';
export type PaymentStatus = 'Paid' | 'Pending' | 'Invoice Sent';

export interface AdCampaign {
  id: string;
  brandName: string;
  companyEmail: string;
  productTitle: string;
  tagline: string;
  placement: AdPlacement;
  bannerImage: string;
  targetUrl: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  priceInr: number;
  paymentStatus: PaymentStatus;
  status: AdStatus;
  impressions: number;
  clicks: number;
  notes?: string;
  createdAt: string;
}

export type InquiryStatus = 'Unread' | 'Replied' | 'Converted' | 'Archived';

export interface InquiryReply {
  id: string;
  sentAt: string;
  message: string;
}

export interface BrandInquiryMail {
  id: string;
  companyName: string;
  contactPerson: string;
  senderEmail: string;
  phone: string;
  subject: string;
  message: string;
  requestedPlacement: AdPlacement;
  requestedDurationDays: number;
  proposedBudgetInr: number;
  receivedAt: string;
  status: InquiryStatus;
  replies: InquiryReply[];
  source?: 'gmail' | 'manual';
  gmailThreadId?: string;
}

export interface AdPackagePlan {
  id: string;
  name: string;
  placement: AdPlacement;
  durationDays: number;
  priceInr: number;
  features: string[];
  popular?: boolean;
}

export interface SiteControlConfig {
  maintenanceMode: boolean;
  showAdsOnMainSite: boolean;
  smartMatchEnabled: boolean;
  communityChatEnabled: boolean;
  sakhiAiEnabled: boolean;
  profitCalculatorEnabled: boolean;
  announcementEnabled: boolean;
  announcementText: string;
  supportEmail: string;
  adSalesEmail: string;
}

export interface AdminUser {
  email: string;
  name: string;
  role: 'Super Admin';
  loggedInAt: string;
}

export type AdminTab =
  | 'dashboard'
  | 'ads'
  | 'mailbox'
  | 'pricing'
  | 'site-control'
  | 'integration';
