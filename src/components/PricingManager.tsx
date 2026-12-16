import React, { useState } from 'react';
import { IndianRupee, Check, Edit3, Save, Sparkles, X } from 'lucide-react';
import { AdCampaign, AdPackagePlan } from '../types/admin';
import { getPaymentBadgeClasses } from '../utils/adHelpers';

interface PricingManagerProps {
  packages: AdPackagePlan[];
  campaigns: AdCampaign[];
  onUpdatePackage: (updated: AdPackagePlan) => void;
}

export const PricingManager: React.FC<PricingManagerProps> = ({
  packages,
  campaigns,
  onUpdatePackage,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editDays, setEditDays] = useState<number>(7);

  const startEdit = (pkg: AdPackagePlan) => {
    setEditingId(pkg.id);
    setEditPrice(pkg.priceInr);
    setEditDays(pkg.durationDays);
  };

  const saveEdit = (pkg: AdPackagePlan) => {
    const parsedPrice = Number.isFinite(editPrice) ? Math.max(0, Math.round(editPrice)) : pkg.priceInr;
    const parsedDays = Number.isFinite(editDays) ? Math.max(1, Math.round(editDays)) : pkg.durationDays;

    onUpdatePackage({
      ...pkg,
      priceInr: parsedPrice,
      durationDays: parsedDays,
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <IndianRupee className="w-6 h-6 text-emerald-600" aria-hidden="true" />
          <span>Ad Pricing Packages &amp; Billing Ledger</span>
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Set standard brand advertisement rates (in ₹ INR) and track client billing history.
        </p>
      </div>

      {/* Packages Grid */}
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
                  {pkg.popular && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-600 text-white flex items-center gap-1">
                      <Sparkles className="w-3 h-3" aria-hidden="true" /> Popular
                    </span>
                  )}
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
    </div>
  );
};
