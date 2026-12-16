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

export const INITIAL_AD_CAMPAIGNS: AdCampaign[] = [];

export const INITIAL_BRAND_INQUIRIES: BrandInquiryMail[] = [];

export const INITIAL_AD_PACKAGES: AdPackagePlan[] = [];

export const INITIAL_SITE_CONTROL: SiteControlConfig = {
  maintenanceMode: false,
  showAdsOnMainSite: true,
  smartMatchEnabled: true,
  communityChatEnabled: true,
  sakhiAiEnabled: true,
  profitCalculatorEnabled: true,
  announcementEnabled: false,
  announcementText: '',
  supportEmail: '',
  adSalesEmail: '',
};
