// Signup form receiver for ameesia.com.
// Lives in the Google Sheet: Extensions > Apps Script, paste this, then
// Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
// Sheet columns: Date | First name | Email | Page

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.website) return reply('ok'); // hidden field only bots fill in

  var email = String(p.email || '').trim().toLowerCase().slice(0, 200);
  var first = clean(String(p.firstName || '').trim().slice(0, 80));
  var page = clean(String(p.page || '').trim().slice(0, 80));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply('invalid');

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(['Date', 'First name', 'Email', 'Page']);
    var rows = sheet.getLastRow();
    if (rows > 1) {
      var existing = sheet.getRange(2, 3, rows - 1, 1).getValues();
      for (var i = 0; i < existing.length; i++) {
        if (String(existing[i][0]).toLowerCase() === email) return reply('ok');
      }
    }
    sheet.appendRow([new Date(), first, clean(email), page]);
  } finally {
    lock.releaseLock();
  }
  return reply('ok');
}

// Stops a typed value being read by Sheets as a formula.
function clean(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function reply(text) {
  return ContentService.createTextOutput(text);
}
