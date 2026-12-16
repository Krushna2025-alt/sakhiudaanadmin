import { AdPlacement, BrandInquiryMail, InquiryReply } from '../types/admin';
import { AD_PLACEMENTS } from '../data/initialAdminData';

export const MAILBOX_GMAIL_ADDRESS = 'sakhiudaanadmin@gmail.com';
export const GMAIL_WEB_APP_URL_KEY = 'sakhi_mailbox_gas_url_v1';
export const GMAIL_SYNC_SECRET_KEY = 'sakhi_mailbox_gas_secret_v1';

export const GOOGLE_APPS_SCRIPT_CODE = `var MAILBOX_ADDRESS = 'sakhiudaanadmin@gmail.com';
var SHARED_SECRET = ''; // Optional: set a passphrase if you want extra protection

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function isAuthorized(secretParam) {
  if (!SHARED_SECRET) return true;
  return String(secretParam || '') === SHARED_SECRET;
}

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    if (!isAuthorized(params.secret)) {
      return jsonResponse({ ok: false, error: 'Invalid sync secret.' });
    }
    var limit = Math.min(50, Math.max(1, Number(params.limit) || 25));
    var threads = GmailApp.getInboxThreads(0, limit);
    var items = [];

    for (var i = 0; i < threads.length; i++) {
      var thread = threads[i];
      var messages = thread.getMessages();
      if (!messages || messages.length === 0) continue;

      var initialMsg = messages[0];
      var bodyParts = [String(initialMsg.getPlainBody() || '').trim()];
      var replies = [];
      for (var j = 1; j < messages.length; j++) {
        var msg = messages[j];
        var fromStr = String(msg.getFrom() || '');
        var isFromAdmin = fromStr.toLowerCase().indexOf(MAILBOX_ADDRESS) !== -1;
        if (isFromAdmin) {
          replies.push({
            id: 'gmail-msg-' + msg.getId(),
            sentAt: msg.getDate().toISOString(),
            message: String(msg.getPlainBody() || '').trim(),
          });
        } else {
          bodyParts.push(
            '--- Follow-up from ' + fromStr + ' ---\\n' + String(msg.getPlainBody() || '').trim()
          );
        }
      }

      items.push({
        threadId: thread.getId(),
        from: String(initialMsg.getFrom() || ''),
        subject: String(thread.getFirstMessageSubject() || '(No Subject)'),
        body: bodyParts.filter(Boolean).join('\\n\\n'),
        receivedAt: initialMsg.getDate().toISOString(),
        isUnread: thread.isUnread(),
        replies: replies,
      });
    }

    return jsonResponse({
      ok: true,
      mailbox: MAILBOX_ADDRESS,
      syncedAt: new Date().toISOString(),
      threads: items,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var data = JSON.parse(raw);
    if (!isAuthorized(data.secret)) {
      return jsonResponse({ ok: false, error: 'Invalid sync secret.' });
    }
    if (data.action === 'reply') {
      var threadId = String(data.threadId || '').trim();
      var body = String(data.body || '').trim();
      if (!threadId || !body) {
        return jsonResponse({ ok: false, error: 'Missing threadId or reply body.' });
      }
      var thread = GmailApp.getThreadById(threadId);
      if (!thread) {
        return jsonResponse({ ok: false, error: 'Gmail thread not found.' });
      }
      thread.reply(body);
      thread.markRead();
      return jsonResponse({ ok: true, sentAt: new Date().toISOString() });
    }
    return jsonResponse({ ok: false, error: 'Unsupported POST action.' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}`;

interface RawGmailThread {
  threadId: string;
  from: string;
  subject: string;
  body: string;
  receivedAt: string;
  isUnread?: boolean;
  replies?: InquiryReply[];
}

interface AppsScriptListResponse {
  ok: boolean;
  mailbox?: string;
  syncedAt?: string;
  threads?: RawGmailThread[];
  error?: string;
}

interface AppsScriptReplyResponse {
  ok: boolean;
  sentAt?: string;
  error?: string;
}

const FREE_MAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'yahoo.co.in',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
]);

function parseSender(fromRaw: string): {
  contactPerson: string;
  senderEmail: string;
  companyName: string;
} {
  const angleMatch = fromRaw.match(/^(.*?)\s*<([^>]+)>$/);
  const senderEmail = (angleMatch ? angleMatch[2] : fromRaw).trim();
  const displayName = (angleMatch ? angleMatch[1] : '')
    .replace(/^["']|["']$/g, '')
    .trim();

  const localPart = senderEmail.split('@')[0] || 'Sender';
  const domain = (senderEmail.split('@')[1] || '').toLowerCase();
  const domainLabel = domain.split('.')[0] || '';

  const contactPerson = displayName || localPart;
  const companyName =
    domain && !FREE_MAIL_DOMAINS.has(domain) && domainLabel
      ? domainLabel.charAt(0).toUpperCase() + domainLabel.slice(1)
      : contactPerson;

  return { contactPerson, senderEmail, companyName };
}

function inferPlacement(text: string): AdPlacement {
  const lower = text.toLowerCase();
  for (const placement of AD_PLACEMENTS) {
    if (lower.includes(placement.toLowerCase())) return placement;
  }
  return 'Hero Banner';
}

function inferDurationDays(text: string): number {
  const match = text.match(/(\d{1,3})\s*(?:days?|d)\b/i);
  if (!match) return 15;
  const days = Number(match[1]);
  return Number.isFinite(days) && days > 0 ? Math.min(365, days) : 15;
}

function inferBudgetInr(text: string): number {
  const match = text.match(/(?:₹|rs\.?|inr)\s*([\d,]+)/i);
  if (!match) return 0;
  const val = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(val) && val >= 0 ? val : 0;
}

function inferPhone(text: string): string {
  const match = text.match(/(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/);
  return match ? match[0].trim() : 'Not provided';
}

export function isValidAppsScriptUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'script.google.com' ||
        parsed.hostname === 'script.googleusercontent.com')
    );
  } catch {
    return false;
  }
}

export function loadSavedAppsScriptConfig(): { url: string; secret: string } {
  const envUrl = import.meta.env.VITE_GMAIL_APPS_SCRIPT_URL || '';
  try {
    const storedUrl = localStorage.getItem(GMAIL_WEB_APP_URL_KEY) || '';
    const storedSecret = localStorage.getItem(GMAIL_SYNC_SECRET_KEY) || '';
    return {
      url: storedUrl || envUrl,
      secret: storedSecret,
    };
  } catch {
    return { url: envUrl, secret: '' };
  }
}

export function saveAppsScriptConfig(url: string, secret: string): void {
  try {
    const cleanUrl = url.trim();
    const cleanSecret = secret.trim();
    if (cleanUrl) {
      localStorage.setItem(GMAIL_WEB_APP_URL_KEY, cleanUrl);
    } else {
      localStorage.removeItem(GMAIL_WEB_APP_URL_KEY);
    }
    if (cleanSecret) {
      localStorage.setItem(GMAIL_SYNC_SECRET_KEY, cleanSecret);
    } else {
      localStorage.removeItem(GMAIL_SYNC_SECRET_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export async function fetchGmailInbox(
  webAppUrl: string,
  secret = ''
): Promise<{ mails: BrandInquiryMail[]; syncedAt: string }> {
  if (!isValidAppsScriptUrl(webAppUrl)) {
    throw new Error(
      'Enter a valid Google Apps Script Web App URL (https://script.google.com/macros/s/.../exec).'
    );
  }

  const endpoint = new URL(webAppUrl.trim());
  endpoint.searchParams.set('action', 'list');
  endpoint.searchParams.set('limit', '30');
  if (secret.trim()) {
    endpoint.searchParams.set('secret', secret.trim());
  }

  const res = await fetch(endpoint.toString(), { method: 'GET' });
  if (!res.ok) {
    throw new Error(`Gmail sync returned HTTP ${res.status}.`);
  }

  const payload = (await res.json()) as AppsScriptListResponse;
  if (!payload.ok) {
    throw new Error(payload.error || 'Failed to read Gmail inbox.');
  }

  const mails: BrandInquiryMail[] = (payload.threads || []).map((t) => {
    const { contactPerson, senderEmail, companyName } = parseSender(t.from || '');
    const combined = `${t.subject}\n${t.body}`;
    const replies = Array.isArray(t.replies) ? t.replies : [];

    return {
      id: `gmail-${t.threadId}`,
      gmailThreadId: t.threadId,
      source: 'gmail',
      companyName,
      contactPerson,
      senderEmail,
      phone: inferPhone(t.body || ''),
      subject: t.subject || '(No Subject)',
      message: t.body || '(Empty message)',
      requestedPlacement: inferPlacement(combined),
      requestedDurationDays: inferDurationDays(combined),
      proposedBudgetInr: inferBudgetInr(combined),
      receivedAt: t.receivedAt || new Date().toISOString(),
      status: replies.length > 0 ? 'Replied' : 'Unread',
      replies,
    };
  });

  return {
    mails,
    syncedAt: payload.syncedAt || new Date().toISOString(),
  };
}

export async function sendGmailReply(
  webAppUrl: string,
  threadId: string,
  replyBody: string,
  secret = ''
): Promise<{ sentAt: string }> {
  if (!isValidAppsScriptUrl(webAppUrl)) {
    throw new Error('Google Apps Script Web App URL is not configured.');
  }

  // Use text/plain to avoid CORS preflight rejection by Google Apps Script
  const res = await fetch(webAppUrl.trim(), {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      action: 'reply',
      threadId,
      body: replyBody,
      secret: secret.trim() || undefined,
    }),
  });

  if (!res.ok) {
    throw new Error(`Gmail reply failed with HTTP ${res.status}.`);
  }

  const payload = (await res.json()) as AppsScriptReplyResponse;
  if (!payload.ok) {
    throw new Error(payload.error || 'Failed to send Gmail reply.');
  }

  return { sentAt: payload.sentAt || new Date().toISOString() };
}
