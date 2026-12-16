import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  Search,
  Send,
  Megaphone,
  Archive,
  RotateCcw,
  Trash2,
  Phone,
  Clock,
  IndianRupee,
  Plus,
  CheckCircle2,
  RefreshCw,
  Settings2,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  AdPlacement,
  BrandInquiryMail,
  InquiryStatus,
} from '../types/admin';
import { AD_PLACEMENTS } from '../data/initialAdminData';
import { ModalDialog } from './ModalDialog';
import {
  GOOGLE_APPS_SCRIPT_CODE,
  MAILBOX_GMAIL_ADDRESS,
  isValidAppsScriptUrl,
} from '../utils/gmailSync';

interface BrandMailboxProps {
  inquiries: BrandInquiryMail[];
  selectedMailId: string | null;
  onSelectMail: (id: string) => void;
  onReplyMail: (mailId: string, replyText: string) => Promise<{ sentViaGmail: boolean }>;
  onConvertToAd: (mail: BrandInquiryMail) => void;
  onArchiveMail: (mailId: string) => void;
  onRestoreMail: (mailId: string) => void;
  onDeleteMail: (mailId: string) => void;
  onAddNewMail: (mail: Omit<BrandInquiryMail, 'id' | 'receivedAt' | 'status' | 'replies'>) => void;
  gmailUrl: string;
  gmailSecret: string;
  isSyncingGmail: boolean;
  gmailSyncError: string;
  lastGmailSyncAt: string | null;
  onSyncGmail: () => Promise<boolean>;
  onSaveGmailConfig: (url: string, secret: string) => Promise<{ ok: boolean; error?: string }>;
}

export const BrandMailbox: React.FC<BrandMailboxProps> = ({
  inquiries,
  selectedMailId,
  onSelectMail,
  onReplyMail,
  onConvertToAd,
  onArchiveMail,
  onRestoreMail,
  onDeleteMail,
  onAddNewMail,
  gmailUrl,
  gmailSecret,
  isSyncingGmail,
  gmailSyncError,
  lastGmailSyncAt,
  onSyncGmail,
  onSaveGmailConfig,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | InquiryStatus>('All');
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [showAddMailModal, setShowAddMailModal] = useState(false);
  const [showGmailSetupModal, setShowGmailSetupModal] = useState(false);

  const [statusToast, setStatusToast] = useState('');
  const [errorToast, setErrorToast] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  // Gmail Apps Script setup form
  const [draftGasUrl, setDraftGasUrl] = useState(gmailUrl);
  const [draftGasSecret, setDraftGasSecret] = useState(gmailSecret);
  const [setupError, setSetupError] = useState('');
  const [savingSetup, setSavingSetup] = useState(false);

  // Add incoming company mail form
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [requestedPlacement, setRequestedPlacement] = useState<AdPlacement>('Home Mid-Banner');
  const [requestedDurationDays, setRequestedDurationDays] = useState(15);
  const [proposedBudgetInr, setProposedBudgetInr] = useState(0);

  const isGmailConnected = isValidAppsScriptUrl(gmailUrl);

  useEffect(() => {
    setDraftGasUrl(gmailUrl);
    setDraftGasSecret(gmailSecret);
  }, [gmailUrl, gmailSecret]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string, isError = false) => {
    if (isError) {
      setErrorToast(msg);
      setStatusToast('');
    } else {
      setStatusToast(msg);
      setErrorToast('');
    }
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setStatusToast('');
      setErrorToast('');
    }, 3500);
  };

  const filtered = inquiries.filter((m) => {
    const q = search.toLowerCase();
    const matchText =
      m.companyName.toLowerCase().includes(q) ||
      m.contactPerson.toLowerCase().includes(q) ||
      m.senderEmail.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'All' || m.status === statusFilter;
    return matchText && matchStatus;
  });

  const activeMail =
    filtered.find((m) => m.id === selectedMailId) || filtered[0] || null;

  useEffect(() => {
    if (activeMail && activeMail.id !== selectedMailId) {
      onSelectMail(activeMail.id);
    }
  }, [activeMail, selectedMailId, onSelectMail]);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(MAILBOX_GMAIL_ADDRESS);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMail || !replyText.trim() || sendingReply) return;

    setSendingReply(true);
    try {
      const { sentViaGmail } = await onReplyMail(activeMail.id, replyText.trim());
      setReplyText('');
      showToast(
        sentViaGmail
          ? `Reply emailed from ${MAILBOX_GMAIL_ADDRESS} to ${activeMail.senderEmail}.`
          : `Reply saved for ${activeMail.companyName}.`
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to send reply via Gmail.',
        true
      );
    } finally {
      setSendingReply(false);
    }
  };

  const handleSaveGmailSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSetupError('');
    setSavingSetup(true);
    try {
      const result = await onSaveGmailConfig(draftGasUrl, draftGasSecret);
      if (!result.ok) {
        setSetupError(result.error || 'Could not save Gmail connection.');
        return;
      }
      setShowGmailSetupModal(false);
      showToast(
        draftGasUrl.trim()
          ? `Connected & synced ${MAILBOX_GMAIL_ADDRESS}.`
          : 'Disconnected Gmail Web App sync.'
      );
    } finally {
      setSavingSetup(false);
    }
  };

  const handleDisconnectGmail = async () => {
    setSetupError('');
    setSavingSetup(true);
    try {
      await onSaveGmailConfig('', '');
      setDraftGasUrl('');
      setDraftGasSecret('');
      setShowGmailSetupModal(false);
      showToast('Disconnected Gmail Web App sync.');
    } finally {
      setSavingSetup(false);
    }
  };

  const handleLogMailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !senderEmail.trim() || !subject.trim()) return;
    onAddNewMail({
      companyName: companyName.trim(),
      contactPerson: contactPerson.trim() || companyName.trim(),
      senderEmail: senderEmail.trim(),
      phone: phone.trim() || 'Not provided',
      subject: subject.trim(),
      message: message.trim(),
      requestedPlacement,
      requestedDurationDays: Math.max(1, Number(requestedDurationDays) || 15),
      proposedBudgetInr: Math.max(0, Number(proposedBudgetInr) || 0),
    });
    showToast(`Added inquiry from ${companyName.trim()} to inbox.`);
    setCompanyName('');
    setContactPerson('');
    setSenderEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
    setShowAddMailModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Mail className="w-6 h-6 text-rose-600" aria-hidden="true" />
            <span>Brand Advertisement Mailbox</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Receive brand sponsorship emails sent to{' '}
            <strong className="text-slate-900">{MAILBOX_GMAIL_ADDRESS}</strong>, reply directly,
            and convert inquiries into ad campaigns.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setSetupError('');
              setShowGmailSetupModal(true);
            }}
            className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Settings2 className="w-4 h-4 text-rose-600" aria-hidden="true" />
            <span>{isGmailConnected ? 'Gmail Settings' : 'Connect Gmail'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddMailModal(true)}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Plus className="w-4 h-4 text-rose-600" aria-hidden="true" />
            <span>Log Incoming Mail</span>
          </button>
        </div>
      </div>

      {/* Gmail Receiving Status Bar */}
      <div
        className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isGmailConnected
            ? 'bg-emerald-50/70 border-emerald-200'
            : 'bg-amber-50/80 border-amber-200'
        }`}
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
              isGmailConnected
                ? 'bg-white border-emerald-200 text-emerald-700'
                : 'bg-white border-amber-200 text-amber-700'
            }`}
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
          </div>

          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold text-slate-900">
                Receiving Address: {MAILBOX_GMAIL_ADDRESS}
              </span>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {copiedEmail ? (
                  <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
              </button>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  isGmailConnected
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-200/80 text-amber-900'
                }`}
              >
                {isGmailConnected ? 'Live Sync Active' : 'Apps Script Setup Needed'}
              </span>
            </div>

            <p className="text-[11px] text-slate-600">
              {isGmailConnected
                ? `Auto-checking ${MAILBOX_GMAIL_ADDRESS} every 15s.${
                    lastGmailSyncAt
                      ? ` Last synced: ${new Date(lastGmailSyncAt).toLocaleTimeString()}`
                      : ''
                  }`
                : `Deploy the Google Apps Script inside ${MAILBOX_GMAIL_ADDRESS} and paste its Web App URL so incoming emails appear here automatically.`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isGmailConnected ? (
            <button
              type="button"
              disabled={isSyncingGmail}
              onClick={() => void onSyncGmail()}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isSyncingGmail ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isSyncingGmail ? 'Syncing...' : 'Sync Now'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSetupError('');
                setShowGmailSetupModal(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
            >
              Setup Google Apps Script
            </button>
          )}
        </div>
      </div>

      {gmailSyncError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>Gmail Sync Error: {gmailSyncError}</span>
        </div>
      )}

      {errorToast && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>{errorToast}</span>
        </div>
      )}

      {statusToast && (
        <div
          role="status"
          aria-live="polite"
          className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{statusToast}</span>
        </div>
      )}

      {/* Split Mailbox UI */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[580px]">
        {/* Left: Mail List */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col overflow-hidden max-h-[440px] lg:max-h-[680px]">
          <div className="p-3 border-b border-slate-200 space-y-2.5">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search brand inquiry emails"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company, email, subject..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-rose-500"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {(['All', 'Unread', 'Replied', 'Converted', 'Archived'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  aria-pressed={statusFilter === st}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer ${
                    statusFilter === st
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-200">
            {filtered.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                {inquiries.length === 0
                  ? `No emails yet. Any email sent to ${MAILBOX_GMAIL_ADDRESS} will appear here once Gmail Sync is connected.`
                  : 'No brand inquiry emails match this filter.'}
              </div>
            ) : (
              filtered.map((mail) => {
                const isSelected = activeMail?.id === mail.id;
                return (
                  <button
                    key={mail.id}
                    type="button"
                    onClick={() => onSelectMail(mail.id)}
                    className={`w-full text-left p-4 transition-all cursor-pointer space-y-1.5 ${
                      isSelected
                        ? 'bg-rose-50 border-l-4 border-l-rose-600'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5 truncate">
                        {mail.status === 'Unread' && (
                          <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0" />
                        )}
                        <span className="truncate">{mail.companyName}</span>
                      </span>
                      {mail.proposedBudgetInr > 0 && (
                        <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                          ₹{mail.proposedBudgetInr.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-800 font-semibold truncate">{mail.subject}</p>
                    <p className="text-[11px] text-slate-500 truncate">{mail.senderEmail}</p>
                    <div className="flex items-center justify-between pt-0.5 text-[10px]">
                      <span className="text-slate-500">
                        {mail.requestedPlacement} • {mail.requestedDurationDays}d
                      </span>
                      <div className="flex items-center gap-1">
                        {mail.source === 'gmail' && (
                          <span className="px-1.5 py-0.5 rounded-full font-bold bg-purple-100 text-purple-800">
                            Gmail
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            mail.status === 'Unread'
                              ? 'bg-rose-100 text-rose-700'
                              : mail.status === 'Converted'
                              ? 'bg-emerald-100 text-emerald-700'
                              : mail.status === 'Replied'
                              ? 'bg-sky-100 text-sky-700'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {mail.status}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Mail Detail Reader & Reply */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col overflow-hidden">
          {!activeMail ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-slate-500 space-y-2 text-center">
              <Mail className="w-10 h-10 text-slate-300" aria-hidden="true" />
              <p className="text-xs font-semibold">
                {inquiries.length === 0
                  ? `Emails sent to ${MAILBOX_GMAIL_ADDRESS} will show up here.`
                  : 'Select a company email to read details'}
              </p>
            </div>
          ) : (
            <>
              {/* Mail Header */}
              <div className="p-5 border-b border-slate-200 space-y-3 bg-slate-50">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                      {activeMail.companyName}
                    </span>
                    <h2 className="text-base font-extrabold text-slate-900 mt-0.5 break-words">
                      {activeMail.subject}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {activeMail.status !== 'Converted' ? (
                      <button
                        type="button"
                        onClick={() => onConvertToAd(activeMail)}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Approve &amp; Create Ad</span>
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Converted to Ad
                      </span>
                    )}

                    {activeMail.status === 'Archived' ? (
                      <button
                        type="button"
                        onClick={() => {
                          onRestoreMail(activeMail.id);
                          showToast(`Restored mail from ${activeMail.companyName}.`);
                        }}
                        aria-label={`Restore inquiry from ${activeMail.companyName}`}
                        className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-emerald-700 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onArchiveMail(activeMail.id);
                          showToast(`Archived inquiry from ${activeMail.companyName}.`);
                        }}
                        aria-label={`Archive inquiry from ${activeMail.companyName}`}
                        className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer"
                      >
                        <Archive className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        onDeleteMail(activeMail.id);
                        showToast(`Removed inquiry from ${activeMail.companyName}.`);
                      }}
                      aria-label={`Delete inquiry from ${activeMail.companyName}`}
                      className="p-2 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 text-slate-600 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Metadata Strip */}
                <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-700">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 break-all">
                    From: <strong>{activeMail.contactPerson}</strong> ({activeMail.senderEmail})
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-rose-600" aria-hidden="true" />
                    {activeMail.phone}
                  </span>
                  {activeMail.proposedBudgetInr > 0 && (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center gap-1">
                      <IndianRupee className="w-3 h-3" aria-hidden="true" />
                      Budget: ₹{activeMail.proposedBudgetInr.toLocaleString('en-IN')}
                    </span>
                  )}
                  <span className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-center gap-1">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    {activeMail.requestedPlacement} ({activeMail.requestedDurationDays} Days)
                  </span>
                </div>
              </div>

              {/* Message Body & Reply History */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-white">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {activeMail.message}
                </div>

                {activeMail.replies.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Admin Replies ({activeMail.replies.length})
                    </p>
                    {activeMail.replies.map((rep) => (
                      <div
                        key={rep.id}
                        className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-950 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[10px] text-rose-700 font-bold">
                          <span>{MAILBOX_GMAIL_ADDRESS}</span>
                          <span>{new Date(rep.sentAt).toLocaleString()}</span>
                        </div>
                        <p className="leading-relaxed whitespace-pre-line">{rep.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Reply Composer */}
              <form
                onSubmit={handleSendReply}
                className="p-4 border-t border-slate-200 bg-slate-50 space-y-2.5"
              >
                <label htmlFor="reply-message-input" className="sr-only">
                  Reply message
                </label>
                <textarea
                  id="reply-message-input"
                  rows={2}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={
                    activeMail.source === 'gmail' && isGmailConnected
                      ? `Reply directly from ${MAILBOX_GMAIL_ADDRESS} to ${activeMail.senderEmail}...`
                      : `Reply to ${activeMail.companyName} with pricing, UPI/payment details, or ad slot confirmation...`
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-rose-500"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">
                    {activeMail.source === 'gmail' && isGmailConnected
                      ? `Replies send via Gmail from ${MAILBOX_GMAIL_ADDRESS}`
                      : 'Saved locally in Mailbox'}
                  </span>

                  <button
                    type="submit"
                    disabled={!replyText.trim() || sendingReply}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {sendingReply
                        ? 'Sending...'
                        : activeMail.source === 'gmail' && isGmailConnected
                        ? 'Send Reply via Gmail'
                        : 'Save & Send Reply'}
                    </span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Modal: Google Apps Script Setup for sakhiudaanadmin@gmail.com */}
      <ModalDialog
        open={showGmailSetupModal}
        onClose={() => setShowGmailSetupModal(false)}
        titleId="gmail-setup-modal-title"
        title={`Connect ${MAILBOX_GMAIL_ADDRESS}`}
        subtitle="Deploy a free Google Apps Script Web App inside this Gmail account so incoming mails arrive here automatically."
      >
        <form onSubmit={handleSaveGmailSetup} className="p-6 space-y-5 bg-white">
          {setupError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" aria-hidden="true" />
              <span>{setupError}</span>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <h2 className="text-xs font-extrabold text-slate-900">
              One-Time Setup Steps (2 Minutes)
            </h2>
            <ol className="text-xs text-slate-700 list-decimal list-inside space-y-1.5 leading-relaxed">
              <li>
                Sign into Google as <strong className="text-slate-900">{MAILBOX_GMAIL_ADDRESS}</strong>{' '}
                and open <span className="font-mono text-rose-700">https://script.google.com</span>.
              </li>
              <li>
                Click <strong>New project</strong>, delete any starter code, and paste the script
                below.
              </li>
              <li>
                Click <strong>Deploy → New deployment</strong>, choose type <strong>Web app</strong>,
                set <strong>Execute as: Me ({MAILBOX_GMAIL_ADDRESS})</strong> and{' '}
                <strong>Who has access: Anyone</strong>, then authorize Gmail permissions.
              </li>
              <li>
                Copy the generated <strong>Web app URL</strong> (ends with{' '}
                <code className="text-rose-700">/exec</code>) and paste it below.
              </li>
            </ol>
          </div>

          <div className="rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">
                Google Apps Script (Code.gs)
              </span>
              <button
                type="button"
                onClick={handleCopyScript}
                className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {copiedScript ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{copiedScript ? 'Copied Script!' : 'Copy Apps Script'}</span>
              </button>
            </div>
            <pre className="p-3.5 text-[11px] text-slate-800 bg-slate-50/70 max-h-48 overflow-auto font-mono leading-relaxed">
              {GOOGLE_APPS_SCRIPT_CODE}
            </pre>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label htmlFor="gas-web-app-url" className="text-xs font-bold text-slate-700">
                Google Apps Script Web App URL *
              </label>
              <input
                id="gas-web-app-url"
                type="url"
                autoFocus
                value={draftGasUrl}
                onChange={(e) => setDraftGasUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="gas-secret" className="text-xs font-bold text-slate-700">
                Shared Secret (Optional — only if you set SHARED_SECRET in Code.gs)
              </label>
              <input
                id="gas-secret"
                type="password"
                value={draftGasSecret}
                onChange={(e) => setDraftGasSecret(e.target.value)}
                placeholder="Leave blank unless set in Code.gs"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
            <div>
              {isGmailConnected && (
                <button
                  type="button"
                  disabled={savingSetup}
                  onClick={() => void handleDisconnectGmail()}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer"
                >
                  Disconnect
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowGmailSetupModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingSetup}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {savingSetup ? 'Connecting...' : 'Save & Sync Inbox'}
              </button>
            </div>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Log / Test New Company Mail */}
      <ModalDialog
        open={showAddMailModal}
        onClose={() => setShowAddMailModal(false)}
        titleId="log-mail-modal-title"
        title="Log Incoming Brand Ad Mail"
        subtitle="Record a brand sponsorship inquiry email for campaign review and ad conversion."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleLogMailSubmit} className="p-5 space-y-3.5 bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="mail-company" className="text-[11px] font-bold text-slate-700">
                Company / Brand Name *
              </label>
              <input
                id="mail-company"
                type="text"
                required
                autoFocus
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Kaveri Foods"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="mail-contact" className="text-[11px] font-bold text-slate-700">
                Contact Person Name
              </label>
              <input
                id="mail-contact"
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="e.g. Meera Patil"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="mail-email" className="text-[11px] font-bold text-slate-700">
                Company Email *
              </label>
              <input
                id="mail-email"
                type="email"
                required
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="brand@example.in"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="mail-phone" className="text-[11px] font-bold text-slate-700">
                Phone
              </label>
              <input
                id="mail-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="mail-subject" className="text-[11px] font-bold text-slate-700">
              Email Subject *
            </label>
            <input
              id="mail-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Advertisement Inquiry..."
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="space-y-1">
              <label htmlFor="mail-placement" className="text-[11px] font-bold text-slate-700">
                Slot
              </label>
              <select
                id="mail-placement"
                value={requestedPlacement}
                onChange={(e) => setRequestedPlacement(e.target.value as AdPlacement)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
              >
                {AD_PLACEMENTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="mail-days" className="text-[11px] font-bold text-slate-700">
                Days
              </label>
              <input
                id="mail-days"
                type="number"
                min={1}
                value={requestedDurationDays}
                onChange={(e) => setRequestedDurationDays(Number(e.target.value))}
                placeholder="Days"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="mail-budget" className="text-[11px] font-bold text-slate-700">
                Budget (₹)
              </label>
              <input
                id="mail-budget"
                type="number"
                min={0}
                value={proposedBudgetInr}
                onChange={(e) => setProposedBudgetInr(Number(e.target.value))}
                placeholder="Budget ₹"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold text-emerald-700"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="mail-message" className="text-[11px] font-bold text-slate-700">
              Message
            </label>
            <textarea
              id="mail-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Full email message from the company..."
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddMailModal(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
            >
              Add to Inbox
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
