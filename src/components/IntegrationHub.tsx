import React, { useEffect, useRef, useState } from 'react';
import {
  PlugZap,
  Copy,
  Check,
  RotateCcw,
  Database,
  Code2,
  CheckCircle2,
} from 'lucide-react';

interface IntegrationHubProps {
  onResetSampleData: () => void;
}

const AD_WIDGET_SNIPPET = `// Sakhi Udaan Brand Ad Slot Component
export interface SakhiAdBannerProps {
  brandName: string;
  productTitle: string;
  tagline: string;
  placement?: string;
}

export function SakhiAdBanner({
  brandName,
  productTitle,
  tagline,
  placement = 'Hero Banner',
}: SakhiAdBannerProps) {
  return (
    <div className="rounded-2xl border border-pink-200 bg-white p-4">
      <span className="text-[10px] font-bold text-pink-600">
        {placement} • Sponsored by {brandName}
      </span>
      <h4 className="font-bold text-slate-900">{productTitle}</h4>
      <p className="text-xs text-slate-600">{tagline}</p>
    </div>
  );
}`;

export const IntegrationHub: React.FC<IntegrationHubProps> = ({
  onResetSampleData,
}) => {
  const [copied, setCopied] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const timerRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(AD_WIDGET_SNIPPET);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted browser environments
    }
  };

  const handleReset = () => {
    onResetSampleData();
    setResetDone(true);
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => setResetDone(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <PlugZap className="w-6 h-6 text-rose-600" aria-hidden="true" />
          <span>Ad Widget &amp; Workspace Settings</span>
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Manage your Sakhi Udaan ad banner component and workspace records. All campaigns,
          inquiries, pricing, and site toggles stay stored locally in your browser.
        </p>
      </div>

      {/* Status Card */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-emerald-50 border border-emerald-200 text-emerald-700 shrink-0">
            <Database className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-extrabold text-slate-900">
              Sakhi Udaan Control Workspace Active
            </p>
            <p className="text-xs text-slate-600">
              All brand campaigns, inquiry emails, rate cards, and site controls are active.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
          <span>Restore Default Data</span>
        </button>
      </div>

      {resetDone && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>Default campaigns, inquiries, pricing, and site controls restored.</span>
        </div>
      )}

      {/* Quick Workflow Guide */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900">Quick Workflow Overview</h2>
        <ol className="space-y-3 text-xs text-slate-700 list-decimal list-inside leading-relaxed">
          <li>
            Use <strong className="text-slate-900">Brand Advertisements</strong> to publish, edit,
            pause, mark paid, or filter brand campaigns with live banner previews.
          </li>
          <li>
            Use <strong className="text-slate-900">Brand Inquiry Mail</strong> to manage incoming
            company sponsorship requests, send replies, and convert approved leads into live ads.
          </li>
          <li>
            Use <strong className="text-slate-900">Ad Packages &amp; Billing</strong> and{' '}
            <strong className="text-slate-900">Main Site Controls</strong> to adjust rate cards
            and platform modules, or click{' '}
            <strong className="text-rose-700">Restore Default Data</strong> above anytime.
          </li>
        </ol>
      </div>

      {/* Copyable Ad Slot Component */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-900 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-rose-600" aria-hidden="true" />
            Main Website Ad Slot Component
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied!' : 'Copy Snippet'}</span>
          </button>
        </div>
        <pre className="p-4 text-[11px] text-slate-800 bg-slate-50/70 overflow-x-auto font-mono leading-relaxed">
          {AD_WIDGET_SNIPPET}
        </pre>
      </div>
    </div>
  );
};
