import React, { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, Save, CheckCircle2, AlertTriangle } from 'lucide-react';
import { SiteControlConfig } from '../types/admin';

interface SiteControlViewProps {
  config: SiteControlConfig;
  onSaveConfig: (next: SiteControlConfig) => void;
}

export const SiteControlView: React.FC<SiteControlViewProps> = ({
  config,
  onSaveConfig,
}) => {
  const [draft, setDraft] = useState<SiteControlConfig>(config);
  const [savedToast, setSavedToast] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const toggleField = (key: keyof SiteControlConfig) => {
    setDraft((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(draft);
    setSavedToast(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setSavedToast(false), 2500);
  };

  const toggleItems: Array<{
    key: keyof SiteControlConfig;
    title: string;
    desc: string;
    danger?: boolean;
  }> = [
    {
      key: 'showAdsOnMainSite',
      title: 'Display Brand Advertisements on Sakhi Udaan',
      desc: 'Master switch to show or hide all sponsored brand banners on the main website.',
    },
    {
      key: 'smartMatchEnabled',
      title: 'Sakhi Smart Match & WebRTC Calling',
      desc: 'Enable women entrepreneur matching, My Connections, and direct voice calls.',
    },
    {
      key: 'communityChatEnabled',
      title: 'Community 24-Hour Live Chat',
      desc: 'Enable group chat rooms with Marathi/Hindi voice typing and photo sharing.',
    },
    {
      key: 'sakhiAiEnabled',
      title: 'Sakhi AI Business Advisor',
      desc: 'Keep AI business recommendations and voice assistant active.',
    },
    {
      key: 'profitCalculatorEnabled',
      title: 'Business Profit Calculator & Action Plan',
      desc: 'Allow users to calculate costs, break-even units, and profit margins.',
    },
    {
      key: 'maintenanceMode',
      title: 'Maintenance Mode (Main Site Offline)',
      desc: 'Temporarily lock the main Sakhi Udaan website while performing updates.',
      danger: true,
    },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <SlidersHorizontal className="w-6 h-6 text-rose-600" aria-hidden="true" />
            <span>Main Sakhi Udaan Site Controls</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Control which modules, banners, and announcements are live on the main website.
          </p>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-2 shadow-sm shadow-rose-200 cursor-pointer self-start sm:self-auto"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>Save Controls</span>
        </button>
      </div>

      {savedToast && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>Site control settings saved successfully.</span>
        </div>
      )}

      {/* Feature Toggles */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs divide-y divide-slate-200">
        {toggleItems.map((item) => {
          const checked = Boolean(draft[item.key]);
          return (
            <div
              key={item.key}
              className="p-4 sm:p-5 flex items-center justify-between gap-4"
            >
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  {item.danger && (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                  )}
                  <span>{item.title}</span>
                </p>
                <p className="text-xs text-slate-600">{item.desc}</p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={item.title}
                onClick={() => toggleField(item.key)}
                className={`w-12 h-6 rounded-full transition-all p-1 cursor-pointer shrink-0 ${
                  checked
                    ? item.danger
                      ? 'bg-amber-500'
                      : 'bg-rose-600'
                    : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white shadow-2xs transition-transform ${
                    checked ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* Global Announcement Bar & Ad Sales Emails */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-900">
            Top Announcement Strip &amp; Contact Emails
          </h2>
          <label
            htmlFor="announcement-enabled"
            className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <input
              id="announcement-enabled"
              type="checkbox"
              checked={draft.announcementEnabled}
              onChange={() => toggleField('announcementEnabled')}
              className="accent-rose-600"
            />
            Show Top Strip
          </label>
        </div>

        <div className="space-y-1">
          <label htmlFor="announcement-text" className="text-xs font-bold text-slate-700">
            Announcement Message
          </label>
          <input
            id="announcement-text"
            type="text"
            value={draft.announcementText}
            onChange={(e) => setDraft({ ...draft, announcementText: e.target.value })}
            placeholder="Enter announcement banner text..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="ad-sales-email" className="text-xs font-bold text-slate-700">
              Brand Advertising Inbox Email (Public)
            </label>
            <input
              id="ad-sales-email"
              type="email"
              value={draft.adSalesEmail}
              onChange={(e) => setDraft({ ...draft, adSalesEmail: e.target.value })}
              placeholder="ads@your-domain.org"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="support-email" className="text-xs font-bold text-slate-700">
              Sakhi Support Email
            </label>
            <input
              id="support-email"
              type="email"
              value={draft.supportEmail}
              onChange={(e) => setDraft({ ...draft, supportEmail: e.target.value })}
              placeholder="support@your-domain.org"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400"
            />
          </div>
        </div>
      </div>
    </form>
  );
};
