import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Megaphone,
  Calendar,
  ExternalLink,
  Pause,
  Play,
  Trash2,
  Edit3,
  CheckCircle2,
  Upload,
  Sparkles,
  IndianRupee,
  AlertCircle,
} from 'lucide-react';
import {
  AdCampaign,
  AdPlacement,
  AdStatus,
  PaymentStatus,
} from '../types/admin';
import { AD_PLACEMENTS } from '../data/initialAdminData';
import { ModalDialog } from './ModalDialog';
import {
  FALLBACK_BANNER_DATA_URI,
  handleBannerImageError,
  sanitizeHttpUrl,
} from '../utils/adHelpers';

export interface AdDraftPrefill {
  brandName?: string;
  companyEmail?: string;
  productTitle?: string;
  tagline?: string;
  placement?: AdPlacement;
  durationDays?: number;
  priceInr?: number;
  notes?: string;
  fromInquiryId?: string;
}

interface AdCampaignManagerProps {
  campaigns: AdCampaign[];
  onSaveCampaign: (campaign: AdCampaign, fromInquiryId?: string) => void;
  onUpdateStatus: (id: string, status: AdStatus) => void;
  onMarkPaid: (id: string) => void;
  onDeleteCampaign: (id: string) => void;
  prefillDraft: AdDraftPrefill | null;
  onClearPrefill: () => void;
  openCreateSignal: number;
  onConsumeCreateSignal: () => void;
}

function addDaysToIso(dateIso: string, days: number): string {
  const dt = new Date(dateIso + 'T00:00:00');
  if (Number.isNaN(dt.getTime())) return dateIso;
  dt.setDate(dt.getDate() + days);
  return dt.toISOString().split('T')[0];
}

function calcDaysBetween(startIso: string, endIso: string): number {
  const s = new Date(startIso + 'T00:00:00').getTime();
  const e = new Date(endIso + 'T00:00:00').getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e < s) return 1;
  return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)) || 1);
}

const DEFAULT_BANNER =
  'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=900&auto=format&fit=crop&q=80';

export const AdCampaignManager: React.FC<AdCampaignManagerProps> = ({
  campaigns,
  onSaveCampaign,
  onUpdateStatus,
  onMarkPaid,
  onDeleteCampaign,
  prefillDraft,
  onClearPrefill,
  openCreateSignal,
  onConsumeCreateSignal,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | AdStatus>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [linkedInquiryId, setLinkedInquiryId] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState('');

  // Form fields
  const todayIso = new Date().toISOString().split('T')[0];
  const [brandName, setBrandName] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [productTitle, setProductTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [placement, setPlacement] = useState<AdPlacement>('Hero Banner');
  const [bannerImage, setBannerImage] = useState(DEFAULT_BANNER);
  const [targetUrl, setTargetUrl] = useState('');
  const [startDate, setStartDate] = useState(todayIso);
  const [endDate, setEndDate] = useState(addDaysToIso(todayIso, 15));
  const [priceInr, setPriceInr] = useState<number>(7500);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Pending');
  const [adStatus, setAdStatus] = useState<AdStatus>('Active');
  const [notes, setNotes] = useState('');

  const resetForm = () => {
    const t = new Date().toISOString().split('T')[0];
    setEditingId(null);
    setLinkedInquiryId(undefined);
    setFormError('');
    setBrandName('');
    setCompanyEmail('');
    setProductTitle('');
    setTagline('');
    setPlacement('Hero Banner');
    setBannerImage(DEFAULT_BANNER);
    setTargetUrl('');
    setStartDate(t);
    setEndDate(addDaysToIso(t, 15));
    setPriceInr(7500);
    setPaymentStatus('Pending');
    setAdStatus('Active');
    setNotes('');
  };

  useEffect(() => {
    if (prefillDraft) {
      const t = new Date().toISOString().split('T')[0];
      const days = prefillDraft.durationDays || 15;
      setEditingId(null);
      setLinkedInquiryId(prefillDraft.fromInquiryId);
      setFormError('');
      setBrandName(prefillDraft.brandName || '');
      setCompanyEmail(prefillDraft.companyEmail || '');
      setProductTitle(prefillDraft.productTitle || '');
      setTagline(prefillDraft.tagline || '');
      setPlacement(prefillDraft.placement || 'Home Mid-Banner');
      setBannerImage(DEFAULT_BANNER);
      setTargetUrl('');
      setStartDate(t);
      setEndDate(addDaysToIso(t, days));
      setPriceInr(prefillDraft.priceInr || 7500);
      setPaymentStatus('Invoice Sent');
      setAdStatus('Scheduled');
      setNotes(prefillDraft.notes || '');
      setIsModalOpen(true);
      onClearPrefill();
    }
  }, [prefillDraft, onClearPrefill]);

  useEffect(() => {
    if (openCreateSignal > 0) {
      resetForm();
      setIsModalOpen(true);
      onConsumeCreateSignal();
    }
  }, [openCreateSignal, onConsumeCreateSignal]);

  const openEditModal = (ad: AdCampaign) => {
    setEditingId(ad.id);
    setLinkedInquiryId(undefined);
    setFormError('');
    setBrandName(ad.brandName);
    setCompanyEmail(ad.companyEmail);
    setProductTitle(ad.productTitle);
    setTagline(ad.tagline);
    setPlacement(ad.placement);
    setBannerImage(ad.bannerImage || DEFAULT_BANNER);
    setTargetUrl(ad.targetUrl);
    setStartDate(ad.startDate);
    setEndDate(ad.endDate);
    setPriceInr(ad.priceInr);
    setPaymentStatus(ad.paymentStatus);
    setAdStatus(ad.status);
    setNotes(ad.notes || '');
    setIsModalOpen(true);
  };

  const handleDurationPreset = (days: number) => {
    setFormError('');
    setEndDate(addDaysToIso(startDate, days));
    if (days === 7) setPriceInr(3000);
    if (days === 15) setPriceInr(7500);
    if (days === 30) setPriceInr(15000);
  };

  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (PNG, JPG, WebP, or SVG).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFormError('Please choose an image under 2 MB.');
      return;
    }
    setFormError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBannerImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim() || !productTitle.trim()) return;

    if (endDate < startDate) {
      setFormError('End Date must be on or after the Start Date.');
      return;
    }

    const existing = editingId ? campaigns.find((c) => c.id === editingId) : null;
    const durationDays = calcDaysBetween(startDate, endDate);

    const payload: AdCampaign = {
      id: existing ? existing.id : `ad-${Date.now()}`,
      brandName: brandName.trim(),
      companyEmail: companyEmail.trim(),
      productTitle: productTitle.trim(),
      tagline: tagline.trim() || `Exclusive offer from ${brandName.trim()} for Sakhi Udaan members.`,
      placement,
      bannerImage: bannerImage.trim() || FALLBACK_BANNER_DATA_URI,
      targetUrl: sanitizeHttpUrl(targetUrl),
      startDate,
      endDate,
      durationDays,
      priceInr: Math.max(0, Math.round(Number(priceInr) || 0)),
      paymentStatus,
      status: adStatus,
      impressions: existing ? existing.impressions : 0,
      clicks: existing ? existing.clicks : 0,
      notes: notes.trim(),
      createdAt: existing ? existing.createdAt : new Date().toISOString(),
    };

    onSaveCampaign(payload, linkedInquiryId);
    setIsModalOpen(false);
    resetForm();
  };

  const filtered = campaigns.filter((c) => {
    const q = search.toLowerCase();
    const matchesSearch =
      c.brandName.toLowerCase().includes(q) ||
      c.productTitle.toLowerCase().includes(q) ||
      c.placement.toLowerCase().includes(q) ||
      c.companyEmail.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusBadge = (status: AdStatus) => {
    switch (status) {
      case 'Active':
        return 'bg-emerald-600 text-white border-emerald-500';
      case 'Scheduled':
        return 'bg-sky-600 text-white border-sky-500';
      case 'Paused':
        return 'bg-amber-500 text-slate-950 border-amber-400';
      case 'Expired':
        return 'bg-slate-600 text-white border-slate-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-rose-600" aria-hidden="true" />
            <span>Brand Advertisements Manager</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Publish paid company &amp; product banners onto Sakhi Udaan for fixed durations and
            track sponsor payments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-rose-200 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Brand Advertisement</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search brand campaigns"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brand, product, slot, email..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-rose-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
          {(['All', 'Active', 'Scheduled', 'Paused', 'Expired'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              aria-pressed={statusFilter === st}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-rose-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Campaigns Grid */}
      {filtered.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-slate-200 text-center space-y-2 shadow-xs">
          <Megaphone className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
          <p className="text-sm font-bold text-slate-800">No advertisements found</p>
          <p className="text-xs text-slate-500">
            Click &ldquo;Add Brand Advertisement&rdquo; to schedule a new paid brand banner.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {filtered.map((ad) => (
            <div
              key={ad.id}
              className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between"
            >
              {/* Banner Visual Header */}
              <div className="relative h-40 bg-slate-900 overflow-hidden">
                <img
                  src={ad.bannerImage || FALLBACK_BANNER_DATA_URI}
                  alt={ad.productTitle}
                  onError={handleBannerImageError}
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent" />
                <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 pr-20">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/95 text-rose-700 border border-rose-200 shadow-2xs">
                    {ad.placement}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border shadow-2xs ${statusBadge(
                      ad.status
                    )}`}
                  >
                    {ad.status}
                  </span>
                </div>
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-extrabold bg-white/95 text-emerald-700 border border-emerald-200 shadow-2xs">
                  ₹{ad.priceInr.toLocaleString('en-IN')}
                </div>
                <div className="absolute bottom-3 left-4 right-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-rose-200 truncate">
                    {ad.brandName}
                  </p>
                  <h2 className="text-base font-extrabold text-white truncate">
                    {ad.productTitle}
                  </h2>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 space-y-3 bg-white">
                <p className="text-xs text-slate-600 line-clamp-2">{ad.tagline}</p>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Duration</p>
                    <p className="text-xs font-bold text-slate-900 mt-0.5">
                      {ad.durationDays} Days
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Payment</p>
                    <p
                      className={`text-xs font-bold mt-0.5 ${
                        ad.paymentStatus === 'Paid' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {ad.paymentStatus}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Clicks</p>
                    <p className="text-xs font-bold text-sky-700 mt-0.5">
                      {ad.clicks.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                    {ad.startDate} → {ad.endDate}
                  </span>
                  <a
                    href={sanitizeHttpUrl(ad.targetUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1"
                  >
                    <span>Target Link</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateStatus(ad.id, ad.status === 'Active' ? 'Paused' : 'Active')
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer border ${
                        ad.status === 'Active'
                          ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      }`}
                    >
                      {ad.status === 'Active' ? (
                        <>
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Go Live</span>
                        </>
                      )}
                    </button>

                    {ad.paymentStatus !== 'Paid' && (
                      <button
                        type="button"
                        onClick={() => onMarkPaid(ad.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mark Paid</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(ad)}
                      aria-label={`Edit ${ad.brandName} campaign`}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCampaign(ad.id)}
                      aria-label={`Delete ${ad.brandName} campaign`}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Ad Modal with Live Banner Preview */}
      <ModalDialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        titleId="ad-campaign-modal-title"
        title={editingId ? 'Edit Brand Advertisement' : 'Publish New Brand Advertisement'}
        subtitle="Configure sponsor details, run duration, fee (₹), and live banner preview."
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-white">
          {formError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          {/* Live Preview Box */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Live Banner Preview ({placement})
            </span>
            <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-[#fff0f5] via-white to-[#fff5f8] text-slate-900 border border-pink-200 p-4 flex flex-col sm:flex-row items-center gap-4">
              <img
                src={bannerImage || FALLBACK_BANNER_DATA_URI}
                alt="Banner preview"
                onError={handleBannerImageError}
                className="w-full sm:w-36 h-24 rounded-xl object-cover shrink-0 border border-pink-100"
              />
              <div className="flex-1 min-w-0 space-y-1 text-center sm:text-left">
                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-100 text-pink-700">
                  Sponsored by {brandName || 'Brand Name'}
                </span>
                <h2 className="text-sm font-extrabold text-slate-900 truncate">
                  {productTitle || 'Product / Brand Offer Headline'}
                </h2>
                <p className="text-xs text-slate-600 line-clamp-2">
                  {tagline || 'Your short promotional offer description for Sakhi entrepreneurs.'}
                </p>
              </div>
              <span className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-bold shrink-0">
                Explore Offer →
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="ad-brand-name" className="text-xs font-bold text-slate-700">
                Brand / Company Name *
              </label>
              <input
                id="ad-brand-name"
                type="text"
                required
                autoFocus
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="e.g. Usha Silai Machines"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:border-rose-500"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="ad-company-email" className="text-xs font-bold text-slate-700">
                Company Contact Email *
              </label>
              <input
                id="ad-company-email"
                type="email"
                required
                value={companyEmail}
                onChange={(e) => setCompanyEmail(e.target.value)}
                placeholder="marketing@company.in"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:border-rose-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="ad-product-title" className="text-xs font-bold text-slate-700">
                Product / Ad Headline *
              </label>
              <input
                id="ad-product-title"
                type="text"
                required
                value={productTitle}
                onChange={(e) => setProductTitle(e.target.value)}
                placeholder="e.g. Wholesale Masala Pouches & Jars"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:border-rose-500"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="ad-placement" className="text-xs font-bold text-slate-700">
                Placement Slot
              </label>
              <select
                id="ad-placement"
                value={placement}
                onChange={(e) => setPlacement(e.target.value as AdPlacement)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:border-rose-500"
              >
                {AD_PLACEMENTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="ad-tagline" className="text-xs font-bold text-slate-700">
              Short Promotional Tagline
            </label>
            <input
              id="ad-tagline"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Special discount or offer details for women entrepreneurs..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:border-rose-500"
            />
          </div>

          {/* Duration Quick Presets + Dates */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">
                Advertisement Duration ({calcDaysBetween(startDate, endDate)} Days)
              </span>
              <div className="flex items-center gap-1.5">
                {[7, 15, 30].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleDurationPreset(d)}
                    className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold border border-rose-200 cursor-pointer"
                  >
                    {d} Days
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label htmlFor="ad-start-date" className="text-[11px] text-slate-600 font-semibold">
                  Start Date
                </label>
                <input
                  id="ad-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setStartDate(nextStart);
                    if (endDate < nextStart) setEndDate(nextStart);
                  }}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="ad-end-date" className="text-[11px] text-slate-600 font-semibold">
                  End Date
                </label>
                <input
                  id="ad-end-date"
                  type="date"
                  min={startDate}
                  value={endDate}
                  onChange={(e) => {
                    setFormError('');
                    setEndDate(e.target.value);
                  }}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="ad-price-inr"
                  className="text-[11px] text-slate-600 font-semibold flex items-center gap-1"
                >
                  <IndianRupee className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                  Fee Charged (₹ INR)
                </label>
                <input
                  id="ad-price-inr"
                  type="number"
                  min={0}
                  value={priceInr}
                  onChange={(e) => setPriceInr(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-emerald-700"
                />
              </div>
            </div>
          </div>

          {/* Banner Image & Target URL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="ad-banner-image" className="text-xs font-bold text-slate-700">
                Banner Image URL or Upload
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="ad-banner-image"
                  type="text"
                  value={bannerImage}
                  onChange={(e) => setBannerImage(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
                />
                <label className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLocalImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="ad-target-url" className="text-xs font-bold text-slate-700">
                Click Target URL
              </label>
              <input
                id="ad-target-url"
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://example.com/offer"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="ad-payment-status" className="text-xs font-bold text-slate-700">
                Payment Status
              </label>
              <select
                id="ad-payment-status"
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
              >
                <option value="Paid">Paid</option>
                <option value="Invoice Sent">Invoice Sent</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="ad-campaign-status" className="text-xs font-bold text-slate-700">
                Campaign Status
              </label>
              <select
                id="ad-campaign-status"
                value={adStatus}
                onChange={(e) => setAdStatus(e.target.value as AdStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
              >
                <option value="Active">Active (Live Now)</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Paused">Paused</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="ad-internal-notes" className="text-xs font-bold text-slate-700">
              Internal Admin Notes
            </label>
            <textarea
              id="ad-internal-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="UTR/UPI reference, client phone, renewal reminders..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              {editingId ? 'Save Changes' : 'Publish Advertisement'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
