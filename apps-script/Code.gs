// TTO House Cup - points storage (Google Apps Script, bound to a Google Sheet)
const START_CLASSES = ['1VTa', '1VTb', '1HVT', '2VTa', '2VTb', '2HT', '3VTa', '3VTb', '3HT'];

// Run this once from the editor.
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName('Classes')) {
    const s = ss.insertSheet('Classes');
    s.appendRow(['Class', 'Points']);
    START_CLASSES.forEach(c => s.appendRow([c, 0]));
  }
  if (!ss.getSheetByName('Settings')) {
    ss.insertSheet('Settings').appendRow(['Teacher password', '']);
    ss.getSheetByName('Settings').appendRow(['Logo URL (optional)', '']);
  }
}

// The website (GitHub Pages) talks to this script.
function doGet() {
  const logo = String(SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName('Settings').getRange('B2').getValue());
  return json({ classes: getScores(), logo: logo });
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.action === 'login') {
      checkPassword(d.password);
      return json({ ok: true });
    }
    return json({ classes: changePoints(d.password, d.className, d.delta) });
  } catch (err) {
    return json({ error: err.message });
  }
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}

function getScores() {
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Classes');
  return s.getDataRange().getValues().slice(1)
    .filter(r => r[0] !== '')
    .map(r => ({ name: String(r[0]), points: Number(r[1]) || 0 }));
}

function checkPassword(password) {
  const real = String(SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName('Settings').getRange('B1').getValue());
  if (real === '' || String(password) !== real) {
    Utilities.sleep(1000);
    throw new Error('Wrong password');
  }
  return true;
}

function changePoints(password, className, delta) {
  checkPassword(password);
  delta = Number(delta);
  if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 50) {
    throw new Error('Invalid number of points');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // two teachers clicking at once
  try {
    const s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Classes');
    const rows = s.getDataRange().getValues();
    const i = rows.findIndex((r, n) => n > 0 && String(r[0]) === className);
    if (i < 0) throw new Error('Unknown class');
    const old = Number(rows[i][1]) || 0;
    const total = Math.max(0, old + delta);
    s.getRange(i + 1, 2).setValue(total);
    SpreadsheetApp.flush();
    return getScores();
  } finally {
    lock.releaseLock();
  }
}
