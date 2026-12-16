import React from 'react';
import {
  IndianRupee,
  Megaphone,
  Mail,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  MousePointerClick,
  Plus,
} from 'lucide-react';
import {
  AdCampaign,
  AdminTab,
  BrandInquiryMail,
  SiteControlConfig,
} from '../types/admin';
import {
  FALLBACK_BANNER_DATA_URI,
  getPaymentBadgeClasses,
  handleBannerImageError,
} from '../utils/adHelpers';

interface DashboardViewProps {
  campaigns: AdCampaign[];
  inquiries: BrandInquiryMail[];
  siteConfig: SiteControlConfig;
  onNavigate: (tab: AdminTab) => void;
  onQuickCreateAd: () => void;
  onOpenInquiry: (mailId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  campaigns,
  inquiries,
  siteConfig,
  onNavigate,
  onQuickCreateAd,
  onOpenInquiry,
}) => {
  const paidRevenue = campaigns
    .filter((c) => c.paymentStatus === 'Paid')
    .reduce((sum, c) => sum + c.priceInr, 0);

  const pendingRevenue = campaigns
    .filter((c) => c.paymentStatus !== 'Paid')
    .reduce((sum, c) => sum + c.priceInr, 0);

  const activeCampaigns = campaigns.filter((c) => c.status === 'Active');
  const unreadMails = inquiries.filter((m) => m.status === 'Unread');
  const totalClicks = campaigns.reduce((sum, c) => sum + c.clicks, 0);
  const totalImpressions = campaigns.reduce((sum, c) => sum + c.impressions, 0);

  // Revenue by placement breakdown
  const placementTotals = campaigns.reduce<Record<string, number>>((acc, c) => {
    acc[c.placement] = (acc[c.placement] || 0) + c.priceInr;
    return acc;
  }, {});
  const maxPlacementVal = Math.max(1, ...Object.values(placementTotals));

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Sakhi Udaan Control Overview
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Monitor brand sponsorships, ad revenue, company inquiry emails, and main site modules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('mailbox')}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-bold flex items-center gap-2 cursor-pointer shadow-2xs"
          >
            <Mail className="w-4 h-4 text-rose-600" aria-hidden="true" />
            <span>Open Mailbox ({unreadMails.length})</span>
          </button>
          <button
            type="button"
            onClick={onQuickCreateAd}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-rose-200 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Publish New Ad</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Collected Ad Revenue</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            ₹{paidRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-amber-700 font-medium">
            + ₹{pendingRevenue.toLocaleString('en-IN')} pending / invoiced
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Live Brand Campaigns</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center">
              <Megaphone className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{activeCampaigns.length}</p>
          <p className="text-[11px] text-slate-600">
            Out of {campaigns.length} total campaigns • Ads{' '}
            <span
              className={
                siteConfig.showAdsOnMainSite
                  ? 'text-emerald-700 font-bold'
                  : 'text-rose-700 font-bold'
              }
            >
              {siteConfig.showAdsOnMainSite ? 'ON' : 'OFF'}
            </span>
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Brand Inquiry Mails</span>
            <div className="w-8 h-8 rounded-lg bg-pink-50 text-pink-600 border border-pink-200 flex items-center justify-center">
              <Mail className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{inquiries.length}</p>
          <p className="text-[11px] text-rose-700 font-semibold">
            {unreadMails.length} unread company requests
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Ad Reach &amp; Clicks</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 flex items-center justify-center">
              <MousePointerClick className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            {totalClicks.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-600">
            {totalImpressions.toLocaleString('en-IN')} impressions (
            {totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : '0.0'}%
            CTR)
          </p>
        </div>
      </div>

      {/* Main Grid: Revenue by Placement + Latest Company Emails */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Placement Revenue Breakdown & Active Ads */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Ad Revenue by Website Slot</h2>
              <button
                type="button"
                onClick={() => onNavigate('ads')}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
              >
                <span>Manage All Ads</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {Object.keys(placementTotals).length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No campaigns created yet. Publish an ad to see slot revenue.
              </p>
            ) : (
              <div className="space-y-3.5">
                {Object.entries(placementTotals)
                  .sort((a, b) => b[1] - a[1])
                  .map(([slot, amount]) => {
                    const widthPct = Math.max(8, Math.round((amount / maxPlacementVal) * 100));
                    return (
                      <div key={slot} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{slot}</span>
                          <span className="font-bold text-emerald-700">
                            ₹{amount.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            style={{ width: `${widthPct}%` }}
                            className="h-full rounded-full bg-gradient-to-r from-rose-600 to-pink-500"
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Active Running Campaigns */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <span>Currently Running on Sakhi Udaan</span>
              </h2>
              <span className="text-[11px] font-medium text-slate-500">
                {activeCampaigns.length} active
              </span>
            </div>

            {activeCampaigns.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No active campaigns right now.</p>
            ) : (
              <div className="space-y-3">
                {activeCampaigns.map((ad) => (
                  <div
                    key={ad.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={ad.bannerImage || FALLBACK_BANNER_DATA_URI}
                        alt={ad.brandName}
                        onError={handleBannerImageError}
                        className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{ad.brandName}</p>
                        <p className="text-[11px] text-slate-600 truncate">{ad.productTitle}</p>
                        <p className="text-[10px] text-rose-700 font-medium mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            {ad.placement} • {ad.startDate} to {ad.endDate} ({ad.durationDays}d)
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs font-extrabold text-emerald-700">
                        ₹{ad.priceInr.toLocaleString('en-IN')}
                      </p>
                      <span
                        className={`inline-block mt-0.5 text-[10px] px-2 py-0.5 rounded-full font-semibold ${getPaymentBadgeClasses(
                          ad.paymentStatus
                        )}`}
                      >
                        {ad.paymentStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Incoming Brand Advertisement Mails */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Mail className="w-4 h-4 text-rose-600" aria-hidden="true" />
                <span>Latest Company Ad Mails</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('mailbox')}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                View Inbox →
              </button>
            </div>

            {inquiries.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No brand inquiry emails yet. Open the mailbox to log a new inquiry.
              </p>
            ) : (
              <div className="space-y-2.5">
                {inquiries.slice(0, 4).map((mail) => (
                  <button
                    key={mail.id}
                    type="button"
                    onClick={() => onOpenInquiry(mail.id)}
                    className="w-full text-left p-3.5 rounded-xl bg-slate-50 hover:bg-rose-50/40 border border-slate-200 hover:border-rose-300 transition-all space-y-1.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 truncate">
                        {mail.status === 'Unread' && (
                          <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0" />
                        )}
                        <span className="truncate">{mail.companyName}</span>
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                        ₹{mail.proposedBudgetInr.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700 truncate">{mail.subject}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span>
                        {mail.requestedPlacement} • {mail.requestedDurationDays} days
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          mail.status === 'Unread'
                            ? 'bg-rose-100 text-rose-700'
                            : mail.status === 'Converted'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {mail.status}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-900 leading-relaxed">
            <strong>Tip:</strong> Click any company inquiry email to reply directly or convert it
            into a scheduled advertisement on Sakhi Udaan in one click.
          </div>
        </div>
      </div>
    </div>
  );
};
