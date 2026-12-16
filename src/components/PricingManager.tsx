import React, { useState } from 'react';
import { IndianRupee, Check, Edit3, Save, Sparkles, X, Plus, Trash2 } from 'lucide-react';
import { AdCampaign, AdPackagePlan, AdPlacement } from '../types/admin';
import { AD_PLACEMENTS } from '../data/initialAdminData';
import { getPaymentBadgeClasses } from '../utils/adHelpers';
import { ModalDialog } from './ModalDialog';

interface PricingManagerProps {
  packages: AdPackagePlan[];
  campaigns: AdCampaign[];
  onSavePackage: (pkg: AdPackagePlan) => void;
  onDeletePackage: (id: string) => void;
}

export const PricingManager: React.FC<PricingManagerProps> = ({
  packages,
  campaigns,
  onSavePackage,
  onDeletePackage,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editDays, setEditDays] = useState<number>(7);

  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [placement, setPlacement] = useState<AdPlacement>('Hero Banner');
  const [durationDays, setDurationDays] = useState<number>(15);
  const [priceInr, setPriceInr] = useState<number>(0);
  const [featuresText, setFeaturesText] = useState('');
  const [popular, setPopular] = useState(false);

  const startEdit = (pkg: AdPackagePlan) => {
    setEditingId(pkg.id);
    setEditPrice(pkg.priceInr);
    setEditDays(pkg.durationDays);
  };

  const saveEdit = (pkg: AdPackagePlan) => {
    const parsedPrice = Number.isFinite(editPrice) ? Math.max(0, Math.round(editPrice)) : pkg.priceInr;
    const parsedDays = Number.isFinite(editDays) ? Math.max(1, Math.round(editDays)) : pkg.durationDays;

    onSavePackage({
      ...pkg,
      priceInr: parsedPrice,
      durationDays: parsedDays,
    });
    setEditingId(null);
  };

  const handleCreatePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const features = featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    onSavePackage({
      id: `pkg-${Date.now()}`,
      name: name.trim(),
      placement,
      durationDays: Math.max(1, Math.round(Number(durationDays) || 1)),
      priceInr: Math.max(0, Math.round(Number(priceInr) || 0)),
      features,
      popular,
    });

    setName('');
    setPlacement('Hero Banner');
    setDurationDays(15);
    setPriceInr(0);
    setFeaturesText('');
    setPopular(false);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <IndianRupee className="w-6 h-6 text-emerald-600" aria-hidden="true" />
            <span>Ad Pricing Packages &amp; Billing Ledger</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Set standard brand advertisement rates (in ₹ INR) and track client billing history.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-rose-200 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Pricing Package</span>
        </button>
      </div>

      {/* Packages Grid */}
      {packages.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-2 shadow-xs">
          <IndianRupee className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
          <p className="text-sm font-bold text-slate-800">No pricing packages added yet</p>
          <p className="text-xs text-slate-500">
            Click &ldquo;Add Pricing Package&rdquo; to create your first advertisement rate card.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {packages.map((pkg) => {
            const isEditing = editingId === pkg.id;
            return (
              <div
                key={pkg.id}
                className={`rounded-2xl p-6 border shadow-xs flex flex-col justify-between space-y-5 ${
                  pkg.popular
                    ? 'bg-gradient-to-b from-rose-50/80 to-white border-rose-300'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
                      {pkg.placement}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {pkg.popular && (
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-600 text-white flex items-center gap-1">
                          <Sparkles className="w-3 h-3" aria-hidden="true" /> Popular
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeletePackage(pkg.id)}
                        aria-label={`Delete ${pkg.name} package`}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <h2 className="text-lg font-extrabold text-slate-900">{pkg.name}</h2>

                  {isEditing ? (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label
                          htmlFor={`pkg-price-${pkg.id}`}
                          className="text-[10px] text-slate-600 font-bold"
                        >
                          Price (₹)
                        </label>
                        <input
                          id={`pkg-price-${pkg.id}`}
                          type="number"
                          min={0}
                          value={editPrice}
                          onChange={(e) => setEditPrice(Number(e.target.value))}
                          className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs font-bold text-emerald-700"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`pkg-days-${pkg.id}`}
                          className="text-[10px] text-slate-600 font-bold"
                        >
                          Days
                        </label>
                        <input
                          id={`pkg-days-${pkg.id}`}
                          type="number"
                          min={1}
                          value={editDays}
                          onChange={(e) => setEditDays(Number(e.target.value))}
                          className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs font-bold text-slate-900"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl font-extrabold text-slate-900">
                        ₹{pkg.priceInr.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-slate-600">/ {pkg.durationDays} days</span>
                    </div>
                  )}

                  {pkg.features.length > 0 && (
                    <ul className="space-y-2 pt-2">
                      {pkg.features.map((feat) => (
                        <li key={feat} className="text-xs text-slate-700 flex items-start gap-2">
                          <Check
                            className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cancel</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => saveEdit(pkg)}
                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Save Rate Card</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEdit(pkg)}
                    className="w-full py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit Price / Duration</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Billing Ledger Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 id="billing-ledger-title" className="text-sm font-bold text-slate-900">
            Sponsor Invoices &amp; Payments
          </h2>
        </div>
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="billing-ledger-title"
          className="overflow-x-auto"
        >
          <table className="w-full text-left text-xs">
            <caption className="sr-only">Sponsor invoices and payment statuses</caption>
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px]">
              <tr>
                <th scope="col" className="px-5 py-3 whitespace-nowrap">
                  Brand / Company
                </th>
                <th scope="col" className="px-5 py-3 whitespace-nowrap">
                  Slot &amp; Duration
                </th>
                <th scope="col" className="px-5 py-3 whitespace-nowrap">
                  Run Dates
                </th>
                <th scope="col" className="px-5 py-3 whitespace-nowrap">
                  Fee (₹)
                </th>
                <th scope="col" className="px-5 py-3 whitespace-nowrap">
                  Payment Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {campaigns.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                    No sponsor invoice records yet.
                  </td>
                </tr>
              ) : (
                campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">{c.brandName}</p>
                      <p className="text-[11px] text-slate-500">{c.companyEmail}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 whitespace-nowrap">
                      {c.placement} ({c.durationDays}d)
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                      {c.startDate} → {c.endDate}
                    </td>
                    <td className="px-5 py-3.5 font-extrabold text-emerald-700 whitespace-nowrap">
                      ₹{c.priceInr.toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${getPaymentBadgeClasses(
                          c.paymentStatus
                        )}`}
                      >
                        {c.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Pricing Package Modal */}
      <ModalDialog
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        titleId="add-package-modal-title"
        title="Add Pricing Package"
        subtitle="Create a new brand advertisement package rate card."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleCreatePackage} className="p-5 space-y-4 bg-white">
          <div className="space-y-1">
            <label htmlFor="pkg-name" className="text-xs font-bold text-slate-700">
              Package Name *
            </label>
            <input
              id="pkg-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Hero Brand Takeover"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1 sm:col-span-1">
              <label htmlFor="pkg-placement" className="text-xs font-bold text-slate-700">
                Slot
              </label>
              <select
                id="pkg-placement"
                value={placement}
                onChange={(e) => setPlacement(e.target.value as AdPlacement)}
                className="w-full px-2.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
              >
                {AD_PLACEMENTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="pkg-duration" className="text-xs font-bold text-slate-700">
                Days
              </label>
              <input
                id="pkg-duration"
                type="number"
                min={1}
                required
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="pkg-price" className="text-xs font-bold text-slate-700">
                Price (₹)
              </label>
              <input
                id="pkg-price"
                type="number"
                min={0}
                required
                value={priceInr}
                onChange={(e) => setPriceInr(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold text-emerald-700"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="pkg-features" className="text-xs font-bold text-slate-700">
              Included Features (one per line)
            </label>
            <textarea
              id="pkg-features"
              rows={3}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              placeholder="Enter package benefits, one per line..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
            />
          </div>

          <label htmlFor="pkg-popular" className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              id="pkg-popular"
              type="checkbox"
              checked={popular}
              onChange={(e) => setPopular(e.target.checked)}
              className="accent-rose-600"
            />
            Highlight as Popular Package
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
            >
              Save Package
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
