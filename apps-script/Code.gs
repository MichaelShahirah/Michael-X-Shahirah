/**
 * Wedding "Shared Moments" – Google Drive photo backend
 * -----------------------------------------------------
 * Paste this into a Google Apps Script project (script.google.com),
 * run setup() once, then Deploy → New deployment → Web app:
 *    Execute as:      Me
 *    Who has access:  Anyone
 * Copy the /exec URL into js/config.js → APPS_SCRIPT_URL.
 */

// Optional: paste an existing Drive folder ID. Leave blank to auto-create one.
const FOLDER_ID = '';
const FOLDER_NAME = 'Wedding Moments – Michael & Raja Shahirah';

// Optional: require guests to type an event code (also set REQUIRE_EVENT_CODE: true in config.js)
const UPLOAD_KEY = '';

const MAX_BYTES = 12 * 1024 * 1024;   // 12 MB per photo
const MAX_LIST = 300;                 // newest N photos returned to the app
const CACHE_KEY = 'photo_list_v1';
const CACHE_SECONDS = 10;             // shields Drive when many guests poll at once

/** Run once from the editor to authorise Drive access and create the folder. */
function setup() {
  const folder = getFolder_();
  Logger.log('Photos will be stored in: ' + folder.getUrl());
}

// ---------------- HTTP handlers ----------------

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'list';
  try {
    if (action === 'list') return json_({ ok: true, photos: listPhotos_() });
    if (action === 'ping') return json_({ ok: true });
    return json_({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (body.action !== 'upload') return json_({ ok: false, error: 'Unknown action' });

    if (UPLOAD_KEY && String(body.key || '').trim().toLowerCase() !== UPLOAD_KEY.toLowerCase()) {
      return json_({ ok: false, error: 'Invalid event code' });
    }

    const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(body.image || '');
    if (!match) return json_({ ok: false, error: 'Invalid image' });

    const mimeType = match[1].toLowerCase();
    const bytes = Utilities.base64Decode(match[2]);
    if (bytes.length > MAX_BYTES) return json_({ ok: false, error: 'Photo is too large' });

    const name = clean_(body.name, 60) || 'Guest';
    const caption = clean_(body.caption, 200);
    const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp',
                   'image/heic': 'heic', 'image/heif': 'heif', 'image/gif': 'gif' })[mimeType] || 'jpg';
    const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmmss');
    const fileName = stamp + '_' + name.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.' + ext;

    const file = getFolder_().createFile(Utilities.newBlob(bytes, mimeType, fileName));
    file.setDescription(JSON.stringify({ name: name, caption: caption }));
    try {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (shareErr) {
      // Some Workspace domains block link-sharing per file; folder sharing (see README) covers it.
    }

    CacheService.getScriptCache().remove(CACHE_KEY);
    return json_({ ok: true, photo: toPhoto_(file) });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

// ---------------- Helpers ----------------

function listPhotos_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get(CACHE_KEY);
  if (cached) return JSON.parse(cached);

  const files = [];
  const it = getFolder_().getFiles();
  while (it.hasNext()) {
    const f = it.next();
    if (f.isTrashed() || String(f.getMimeType()).indexOf('image/') !== 0) continue;
    files.push(f);
  }
  files.sort(function (a, b) { return b.getDateCreated() - a.getDateCreated(); });

  const photos = files.slice(0, MAX_LIST).map(toPhoto_);
  try { cache.put(CACHE_KEY, JSON.stringify(photos), CACHE_SECONDS); } catch (e) { /* >100KB, skip cache */ }
  return photos;
}

function toPhoto_(file) {
  let meta = {};
  try { meta = JSON.parse(file.getDescription() || '{}'); } catch (e) { meta = {}; }
  return {
    id: file.getId(),
    name: meta.name || 'Guest',
    caption: meta.caption || '',
    createdAt: file.getDateCreated().getTime()
  };
}

function getFolder_() {
  if (FOLDER_ID) return DriveApp.getFolderById(FOLDER_ID);

  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('FOLDER_ID');
  if (savedId) {
    try { return DriveApp.getFolderById(savedId); } catch (e) { /* deleted → recreate */ }
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const again = props.getProperty('FOLDER_ID');
    if (again && again !== savedId) return DriveApp.getFolderById(again);
    const folder = DriveApp.createFolder(FOLDER_NAME);
    try { folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
    props.setProperty('FOLDER_ID', folder.getId());
    return folder;
  } finally {
    lock.releaseLock();
  }
}

function clean_(value, maxLen) {
  return String(value || '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
