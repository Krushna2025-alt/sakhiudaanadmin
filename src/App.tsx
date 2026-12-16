import { useState, useEffect, useCallback, useRef } from 'react';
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
import {
  fetchGmailInbox,
  isValidAppsScriptUrl,
  loadSavedAppsScriptConfig,
  saveAppsScriptConfig,
  sendGmailReply,
} from './utils/gmailSync';

const STORAGE_KEYS = {
  auth: 'sakhi_admin_session_v1',
  campaigns: 'sakhi_admin_campaigns_v2',
  inquiries: 'sakhi_admin_inquiries_v2',
  packages: 'sakhi_admin_packages_v2',
  siteConfig: 'sakhi_admin_site_config_v2',
  dismissedGmailIds: 'sakhi_mailbox_dismissed_ids_v1',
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
  const [dismissedGmailIds, setDismissedGmailIds] = useState<string[]>(() =>
    loadJson(STORAGE_KEYS.dismissedGmailIds, [])
  );

  // Mailbox-only Gmail Apps Script sync state (sakhiudaanadmin@gmail.com)
  const [gmailConfig, setGmailConfig] = useState<{ url: string; secret: string }>(() =>
    loadSavedAppsScriptConfig()
  );
  const [isSyncingGmail, setIsSyncingGmail] = useState(false);
  const [gmailSyncError, setGmailSyncError] = useState('');
  const [lastGmailSyncAt, setLastGmailSyncAt] = useState<string | null>(null);
  const dismissedRef = useRef<string[]>(dismissedGmailIds);
  dismissedRef.current = dismissedGmailIds;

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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.dismissedGmailIds, JSON.stringify(dismissedGmailIds));
  }, [dismissedGmailIds]);

  const syncGmailInbox = useCallback(
    async (overrideConfig?: { url: string; secret: string }): Promise<boolean> => {
      const cfg = overrideConfig ?? gmailConfig;
      if (!isValidAppsScriptUrl(cfg.url)) {
        return false;
      }

      setIsSyncingGmail(true);
      try {
        const { mails, syncedAt } = await fetchGmailInbox(cfg.url, cfg.secret);
        const dismissedSet = new Set(dismissedRef.current);

        setInquiries((prev) => {
          const existingById = new Map(prev.map((item) => [item.id, item]));
          const manualOnly = prev.filter((item) => !item.id.startsWith('gmail-'));

          const mergedGmail = mails
            .filter((item) => !dismissedSet.has(item.id))
            .map((incoming) => {
              const existing = existingById.get(incoming.id);
              if (!existing) return incoming;

              const preservedStatus =
                existing.status === 'Converted' || existing.status === 'Archived'
                  ? existing.status
                  : incoming.replies.length > 0 || existing.replies.length > 0
                  ? 'Replied'
                  : incoming.status;

              const mergedReplies =
                incoming.replies.length >= existing.replies.length
                  ? incoming.replies
                  : existing.replies;

              return {
                ...incoming,
                status: preservedStatus,
                replies: mergedReplies,
              };
            });

          return [...mergedGmail, ...manualOnly].sort(
            (a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime()
          );
        });

        setLastGmailSyncAt(syncedAt);
        setGmailSyncError('');
        return true;
      } catch (err) {
        setGmailSyncError(err instanceof Error ? err.message : 'Unable to sync Gmail inbox.');
        return false;
      } finally {
        setIsSyncingGmail(false);
      }
    },
    [gmailConfig]
  );

  // Automatically sync incoming emails to sakhiudaanadmin@gmail.com when configured
  useEffect(() => {
    if (!adminUser || !isValidAppsScriptUrl(gmailConfig.url)) return;
    void syncGmailInbox();
    const timer = window.setInterval(() => {
      void syncGmailInbox();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [adminUser, gmailConfig.url, gmailConfig.secret, syncGmailInbox]);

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

  const handleReplyMail = async (
    mailId: string,
    replyText: string
  ): Promise<{ sentViaGmail: boolean }> => {
    const targetMail = inquiries.find((m) => m.id === mailId);
    let sentAt = new Date().toISOString();
    let sentViaGmail = false;

    if (
      targetMail?.source === 'gmail' &&
      targetMail.gmailThreadId &&
      isValidAppsScriptUrl(gmailConfig.url)
    ) {
      const res = await sendGmailReply(
        gmailConfig.url,
        targetMail.gmailThreadId,
        replyText,
        gmailConfig.secret
      );
      sentAt = res.sentAt;
      sentViaGmail = true;
    }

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
                  sentAt,
                  message: replyText,
                },
              ],
            }
          : m
      )
    );

    return { sentViaGmail };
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
    if (mailId.startsWith('gmail-')) {
      setDismissedGmailIds((prev) => (prev.includes(mailId) ? prev : [...prev, mailId]));
    }
    setInquiries((prev) => prev.filter((m) => m.id !== mailId));
    if (selectedMailId === mailId) setSelectedMailId(null);
  };

  const handleAddNewMail = (
    mailData: Omit<BrandInquiryMail, 'id' | 'receivedAt' | 'status' | 'replies'>
  ) => {
    const created: BrandInquiryMail = {
      ...mailData,
      source: 'manual',
      id: `mail-${Date.now()}`,
      receivedAt: new Date().toISOString(),
      status: 'Unread',
      replies: [],
    };
    setInquiries((prev) => [created, ...prev]);
    setSelectedMailId(created.id);
  };

  const handleSaveGmailConfig = async (
    url: string,
    secret: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanUrl = url.trim();
    const cleanSecret = secret.trim();

    if (!cleanUrl) {
      saveAppsScriptConfig('', '');
      setGmailConfig({ url: '', secret: '' });
      setGmailSyncError('');
      setLastGmailSyncAt(null);
      return { ok: true };
    }

    if (!isValidAppsScriptUrl(cleanUrl)) {
      return {
        ok: false,
        error:
          'Enter a valid Google Apps Script URL starting with https://script.google.com/macros/s/...',
      };
    }

    saveAppsScriptConfig(cleanUrl, cleanSecret);
    const nextConfig = { url: cleanUrl, secret: cleanSecret };
    setGmailConfig(nextConfig);
    const synced = await syncGmailInbox(nextConfig);
    if (!synced) {
      return {
        ok: false,
        error: 'Saved URL, but syncing failed. Check that the Web App is deployed as "Anyone".',
      };
    }
    return { ok: true };
  };

  const handleResetSampleData = () => {
    setCampaigns(INITIAL_AD_CAMPAIGNS);
    setInquiries(INITIAL_BRAND_INQUIRIES);
    setPackages(INITIAL_AD_PACKAGES);
    setSiteConfig(INITIAL_SITE_CONTROL);
    setDismissedGmailIds([]);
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
              gmailUrl={gmailConfig.url}
              gmailSecret={gmailConfig.secret}
              isSyncingGmail={isSyncingGmail}
              gmailSyncError={gmailSyncError}
              lastGmailSyncAt={lastGmailSyncAt}
              onSyncGmail={() => syncGmailInbox()}
              onSaveGmailConfig={handleSaveGmailConfig}
            />
          )}

          {activeTab === 'pricing' && (
            <PricingManager
              packages={packages}
              campaigns={campaigns}
              onSavePackage={(saved) =>
                setPackages((prev) => {
                  const exists = prev.some((p) => p.id === saved.id);
                  return exists
                    ? prev.map((p) => (p.id === saved.id ? saved : p))
                    : [...prev, saved];
                })
              }
              onDeletePackage={(id) =>
                setPackages((prev) => prev.filter((p) => p.id !== id))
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
