/**
 * Google Apps Script for Sakhi Udaan Brand Advertisement Mailbox
 * Deploy inside the sakhiudaanadmin@gmail.com Google account at https://script.google.com
 *
 * Deploy -> New deployment -> Select type: Web app
 * - Execute as: Me (sakhiudaanadmin@gmail.com)
 * - Who has access: Anyone
 */

var MAILBOX_ADDRESS = 'sakhiudaanadmin@gmail.com';
// Optional: set a shared secret here and enter the same secret in the Mailbox Settings modal.
var SHARED_SECRET = '';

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

    var action = params.action || 'list';
    if (action !== 'list') {
      return jsonResponse({ ok: false, error: 'Unsupported action.' });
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
            '--- Follow-up from ' +
              fromStr +
              ' (' +
              msg.getDate().toLocaleString() +
              ') ---\n' +
              String(msg.getPlainBody() || '').trim()
          );
        }
      }

      items.push({
        threadId: thread.getId(),
        from: String(initialMsg.getFrom() || ''),
        subject: String(thread.getFirstMessageSubject() || '(No Subject)'),
        body: bodyParts.filter(Boolean).join('\n\n'),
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
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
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

      return jsonResponse({
        ok: true,
        sentAt: new Date().toISOString(),
      });
    }

    return jsonResponse({ ok: false, error: 'Unsupported POST action.' });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}
