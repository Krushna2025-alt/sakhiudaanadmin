import type { SyntheticEvent } from 'react';
import type { PaymentStatus } from '../types/admin';

/**
 * Local inline SVG banner used when no custom banner is supplied or when an
 * external banner image fails to load offline.
 */
export const FALLBACK_BANNER_DATA_URI =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#6b21a8"/>
          <stop offset="55%" stop-color="#e11d48"/>
          <stop offset="100%" stop-color="#f43f5e"/>
        </linearGradient>
      </defs>
      <rect width="800" height="320" fill="url(#g)"/>
      <circle cx="690" cy="70" r="95" fill="#ffffff" fill-opacity="0.16"/>
      <circle cx="110" cy="260" r="120" fill="#ffffff" fill-opacity="0.12"/>
      <text x="48" y="148" fill="#ffffff" font-family="system-ui, sans-serif" font-size="30" font-weight="800">Sakhi Udaan Sponsor Banner</text>
      <text x="48" y="190" fill="#ffe4e6" font-family="system-ui, sans-serif" font-size="18" font-weight="600">Sponsored Partner Offer</text>
    </svg>`
  );

/** Replaces broken or offline banner images with the local SVG placeholder once. */
export function handleBannerImageError(e: SyntheticEvent<HTMLImageElement>): void {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.src = FALLBACK_BANNER_DATA_URI;
}

/** Validates that a user-entered target URL uses a safe http/https scheme. */
export function sanitizeHttpUrl(rawUrl: string, fallback = 'https://example.com/sakhi-partner'): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Fall through to safe fallback below
  }
  return fallback;
}

/** Shared styling for payment status pills across dashboard and campaign views. */
export function getPaymentBadgeClasses(status: PaymentStatus): string {
  switch (status) {
    case 'Paid':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'Invoice Sent':
      return 'bg-sky-50 text-sky-700 border border-sky-200';
    case 'Pending':
      return 'bg-amber-50 text-amber-800 border border-amber-200';
  }
}
