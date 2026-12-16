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
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  AdPlacement,
  BrandInquiryMail,
  InquiryStatus,
} from '../types/admin';
import { AD_PLACEMENTS } from '../data/initialAdminData';
import { ModalDialog } from './ModalDialog';

interface BrandMailboxProps {
  inquiries: BrandInquiryMail[];
  selectedMailId: string | null;
  onSelectMail: (id: string) => void;
  onReplyMail: (mailId: string, replyText: string) => void;
  onConvertToAd: (mail: BrandInquiryMail) => void;
  onArchiveMail: (mailId: string) => void;
  onRestoreMail: (mailId: string) => void;
  onDeleteMail: (mailId: string) => void;
  onAddNewMail: (mail: Omit<BrandInquiryMail, 'id' | 'receivedAt' | 'status' | 'replies'>) => void;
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
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | InquiryStatus>('All');
  const [replyText, setReplyText] = useState('');
  const [showAddMailModal, setShowAddMailModal] = useState(false);
  const [statusToast, setStatusToast] = useState('');
  const toastTimerRef = useRef<number | null>(null);

  // Add incoming company mail form (lead logging)
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [requestedPlacement, setRequestedPlacement] = useState<AdPlacement>('Home Mid-Banner');
  const [requestedDurationDays, setRequestedDurationDays] = useState(15);
  const [proposedBudgetInr, setProposedBudgetInr] = useState(7500);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setStatusToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setStatusToast(''), 2500);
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

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMail || !replyText.trim()) return;
    onReplyMail(activeMail.id, replyText.trim());
    setReplyText('');
    showToast(`Reply sent and saved for ${activeMail.companyName}.`);
  };

  const handleInsertSampleReply = () => {
    if (!activeMail) return;
    setReplyText(
      `Hello ${activeMail.contactPerson},\n\nThank you for your interest in advertising with Sakhi Udaan! Our ${activeMail.requestedPlacement} slot for ${activeMail.requestedDurationDays} days is available. Please share your banner creative (1200x360px) and preferred start date to schedule your campaign.`
    );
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
      message: message.trim() || 'Requesting advertisement slot details on Sakhi Udaan.',
      requestedPlacement,
      requestedDurationDays: Math.max(1, Number(requestedDurationDays) || 15),
      proposedBudgetInr: Math.max(0, Number(proposedBudgetInr) || 5000),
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
            View emails from companies &amp; brands wanting to advertise on Sakhi Udaan, reply, and
            convert approved requests directly into live ad campaigns.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddMailModal(true)}
          className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shadow-2xs"
        >
          <Plus className="w-4 h-4 text-rose-600" aria-hidden="true" />
          <span>Log / Test Incoming Mail</span>
        </button>
      </div>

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
                No brand inquiry emails match this filter.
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
                      <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                        ₹{mail.proposedBudgetInr.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 font-semibold truncate">{mail.subject}</p>
                    <p className="text-[11px] text-slate-500 truncate">{mail.senderEmail}</p>
                    <div className="flex items-center justify-between pt-0.5 text-[10px]">
                      <span className="text-slate-500">
                        {mail.requestedPlacement} • {mail.requestedDurationDays}d
                      </span>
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
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Mail Detail Reader & Reply */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col overflow-hidden">
          {!activeMail ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-slate-500 space-y-2">
              <Mail className="w-10 h-10 text-slate-300" aria-hidden="true" />
              <p className="text-xs font-semibold">Select a company email to read details</p>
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
                        showToast(`Deleted inquiry from ${activeMail.companyName}.`);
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
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center gap-1">
                    <IndianRupee className="w-3 h-3" aria-hidden="true" />
                    Budget: ₹{activeMail.proposedBudgetInr.toLocaleString('en-IN')}
                  </span>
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
                          <span>Sakhi Udaan Admin</span>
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
                  placeholder={`Reply to ${activeMail.companyName} with pricing, UPI/payment details, or ad slot confirmation...`}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-rose-500"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleInsertSampleReply}
                    className="text-[11px] font-semibold text-slate-600 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Insert Quick Reply</span>
                  </button>

                  <button
                    type="submit"
                    disabled={!replyText.trim()}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Save &amp; Send Reply</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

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
