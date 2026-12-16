import { useState, useEffect, useCallback } from 'react';
import { Menu } from 'lucide-react';
import {
  AdCampaign,
  AdPackagePlan,
  AdStatus,
  AdminTab,
  AdminUser,
  BrandInquiryMail,
  SiteControlConfig,
} from './types/admin';
import {
  INITIAL_AD_CAMPAIGNS,
  INITIAL_AD_PACKAGES,
  INITIAL_BRAND_INQUIRIES,
  INITIAL_SITE_CONTROL,
} from './data/initialAdminData';
import { AdminLogin } from './components/AdminLogin';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { AdCampaignManager, AdDraftPrefill } from './components/AdCampaignManager';
import { BrandMailbox } from './components/BrandMailbox';
import { PricingManager } from './components/PricingManager';
import { SiteControlView } from './components/SiteControlView';
import { IntegrationHub } from './components/IntegrationHub';

const STORAGE_KEYS = {
  auth: 'sakhi_admin_session_v1',
  campaigns: 'sakhi_admin_campaigns_v1',
  inquiries: 'sakhi_admin_inquiries_v1',
  packages: 'sakhi_admin_packages_v1',
  siteConfig: 'sakhi_admin_site_config_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() =>
    loadJson<AdminUser | null>(STORAGE_KEYS.auth, null)
  );
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [campaigns, setCampaigns] = useState<AdCampaign[]>(() =>
    loadJson(STORAGE_KEYS.campaigns, INITIAL_AD_CAMPAIGNS)
  );
  const [inquiries, setInquiries] = useState<BrandInquiryMail[]>(() =>
    loadJson(STORAGE_KEYS.inquiries, INITIAL_BRAND_INQUIRIES)
  );
  const [packages, setPackages] = useState<AdPackagePlan[]>(() =>
    loadJson(STORAGE_KEYS.packages, INITIAL_AD_PACKAGES)
  );
  const [siteConfig, setSiteConfig] = useState<SiteControlConfig>(() =>
    loadJson(STORAGE_KEYS.siteConfig, INITIAL_SITE_CONTROL)
  );

  const [selectedMailId, setSelectedMailId] = useState<string | null>(null);
  const [adPrefillDraft, setAdPrefillDraft] = useState<AdDraftPrefill | null>(null);
  const [openCreateAdSignal, setOpenCreateAdSignal] = useState(0);

  // Persist workspace state to localStorage automatically
  useEffect(() => {
    if (adminUser) {
      localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(adminUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.auth);
    }
  }, [adminUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.campaigns, JSON.stringify(campaigns));
  }, [campaigns]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(inquiries));
  }, [inquiries]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.packages, JSON.stringify(packages));
  }, [packages]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.siteConfig, JSON.stringify(siteConfig));
  }, [siteConfig]);

  const handleClearPrefill = useCallback(() => setAdPrefillDraft(null), []);
  const handleConsumeCreateSignal = useCallback(() => setOpenCreateAdSignal(0), []);

  if (!adminUser) {
    return <AdminLogin onLoginSuccess={(u) => setAdminUser(u)} />;
  }

  const unreadMailCount = inquiries.filter((m) => m.status === 'Unread').length;
  const activeAdsCount = campaigns.filter((c) => c.status === 'Active').length;

  // Handlers
  const handleSaveCampaign = (campaign: AdCampaign, fromInquiryId?: string) => {
    setCampaigns((prev) => {
      const exists = prev.some((c) => c.id === campaign.id);
      return exists
        ? prev.map((c) => (c.id === campaign.id ? campaign : c))
        : [campaign, ...prev];
    });

    if (fromInquiryId) {
      setInquiries((prev) =>
        prev.map((m) => (m.id === fromInquiryId ? { ...m, status: 'Converted' } : m))
      );
    }
  };

  const handleUpdateAdStatus = (id: string, status: AdStatus) => {
    setCampaigns((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
  };

  const handleMarkAdPaid = (id: string) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, paymentStatus: 'Paid' } : c))
    );
  };

  const handleDeleteCampaign = (id: string) => {
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
  };

  const handleReplyMail = (mailId: string, replyText: string) => {
    setInquiries((prev) =>
      prev.map((m) =>
        m.id === mailId
          ? {
              ...m,
              status: m.status === 'Converted' ? 'Converted' : 'Replied',
              replies: [
                ...m.replies,
                {
                  id: `rep-${Date.now()}`,
                  sentAt: new Date().toISOString(),
                  message: replyText,
                },
              ],
            }
          : m
      )
    );
  };

  const handleConvertMailToAd = (mail: BrandInquiryMail) => {
    setAdPrefillDraft({
      brandName: mail.companyName,
      companyEmail: mail.senderEmail,
      productTitle: mail.subject.replace(/^Advertisement Inquiry:\s*/i, ''),
      tagline: `Sponsored partnership by ${mail.companyName} for Sakhi Udaan entrepreneurs.`,
      placement: mail.requestedPlacement,
      durationDays: mail.requestedDurationDays,
      priceInr: mail.proposedBudgetInr,
      notes: `Converted from mail by ${mail.contactPerson} (${mail.phone}).`,
      fromInquiryId: mail.id,
    });
    setActiveTab('ads');
  };

  const handleArchiveMail = (mailId: string) => {
    setInquiries((prev) =>
      prev.map((m) => (m.id === mailId ? { ...m, status: 'Archived' } : m))
    );
  };

  const handleRestoreMail = (mailId: string) => {
    setInquiries((prev) =>
      prev.map((m) =>
        m.id === mailId
          ? { ...m, status: m.replies.length > 0 ? 'Replied' : 'Unread' }
          : m
      )
    );
  };

  const handleDeleteMail = (mailId: string) => {
    setInquiries((prev) => prev.filter((m) => m.id !== mailId));
    if (selectedMailId === mailId) setSelectedMailId(null);
  };

  const handleAddNewMail = (
    mailData: Omit<BrandInquiryMail, 'id' | 'receivedAt' | 'status' | 'replies'>
  ) => {
    const created: BrandInquiryMail = {
      ...mailData,
      id: `mail-${Date.now()}`,
      receivedAt: new Date().toISOString(),
      status: 'Unread',
      replies: [],
    };
    setInquiries((prev) => [created, ...prev]);
    setSelectedMailId(created.id);
  };

  const handleResetSampleData = () => {
    setCampaigns(INITIAL_AD_CAMPAIGNS);
    setInquiries(INITIAL_BRAND_INQUIRIES);
    setPackages(INITIAL_AD_PACKAGES);
    setSiteConfig(INITIAL_SITE_CONTROL);
    setSelectedMailId(null);
    setAdPrefillDraft(null);
    setOpenCreateAdSignal(0);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        adminUser={adminUser}
        onLogout={() => setAdminUser(null)}
        unreadMailCount={unreadMailCount}
        activeAdsCount={activeAdsCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col bg-white">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white border border-rose-100 p-0.5 flex items-center justify-center shrink-0">
              <img
                src="/sakhi-udaan-logo.png"
                alt="Sakhi Udaan logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-sm font-extrabold text-slate-900">Sakhi Udaan Admin</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        {/* Main Workspace */}
        <main id="main-content" className="flex-1 w-full max-w-[1440px] mx-auto p-4 sm:p-6 lg:p-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              campaigns={campaigns}
              inquiries={inquiries}
              siteConfig={siteConfig}
              onNavigate={setActiveTab}
              onQuickCreateAd={() => {
                setActiveTab('ads');
                setOpenCreateAdSignal((n) => n + 1);
              }}
              onOpenInquiry={(mailId) => {
                setSelectedMailId(mailId);
                setActiveTab('mailbox');
              }}
            />
          )}

          {activeTab === 'ads' && (
            <AdCampaignManager
              campaigns={campaigns}
              onSaveCampaign={handleSaveCampaign}
              onUpdateStatus={handleUpdateAdStatus}
              onMarkPaid={handleMarkAdPaid}
              onDeleteCampaign={handleDeleteCampaign}
              prefillDraft={adPrefillDraft}
              onClearPrefill={handleClearPrefill}
              openCreateSignal={openCreateAdSignal}
              onConsumeCreateSignal={handleConsumeCreateSignal}
            />
          )}

          {activeTab === 'mailbox' && (
            <BrandMailbox
              inquiries={inquiries}
              selectedMailId={selectedMailId}
              onSelectMail={setSelectedMailId}
              onReplyMail={handleReplyMail}
              onConvertToAd={handleConvertMailToAd}
              onArchiveMail={handleArchiveMail}
              onRestoreMail={handleRestoreMail}
              onDeleteMail={handleDeleteMail}
              onAddNewMail={handleAddNewMail}
            />
          )}

          {activeTab === 'pricing' && (
            <PricingManager
              packages={packages}
              campaigns={campaigns}
              onUpdatePackage={(updated) =>
                setPackages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
              }
            />
          )}

          {activeTab === 'site-control' && (
            <SiteControlView config={siteConfig} onSaveConfig={setSiteConfig} />
          )}

          {activeTab === 'integration' && (
            <IntegrationHub onResetSampleData={handleResetSampleData} />
          )}
        </main>
      </div>
    </div>
  );
}
