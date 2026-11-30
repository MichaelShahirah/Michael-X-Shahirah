// =========================================================
// PHOTO – SHARED MOMENTS
// Uploads go to a Google Drive folder via a Google Apps Script
// web app. Every device polls the same folder, so photos from
// one guest appear for everyone.
// =========================================================
import { PHOTO_CONFIG } from "./config.js";
import { escapeHtml, refreshIcons, showToast, safeStorageGet, safeStorageSet } from "./utils.js";

const NAME_KEY = "wedding_photo_uploader_name";
const CODE_KEY = "wedding_photo_event_code";

let photos = [];
let pendingFiles = [];        // [{ file, previewUrl }]
let isUploading = false;
let isTabVisible = false;
let pollTimer = null;
let lastSignature = "";
let hasLoadedOnce = false;
let lightboxIndex = -1;

const $ = (id) => document.getElementById(id);

function scriptUrl() {
    return (PHOTO_CONFIG.APPS_SCRIPT_URL || "").trim();
}

function isConfigured() {
    return /^https:\/\/script\.google\.com\/.+\/exec$/.test(scriptUrl());
}

// Drive URLs (files are shared "anyone with the link – viewer")
const thumbUrl = (id, size = 600) => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${size}`;
const fullUrl = (id) => thumbUrl(id, 2000);
const downloadUrl = (id) => `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;

// ---------------------------------------------------------
// Public API (called from app.js)
// ---------------------------------------------------------
export function initPhotos() {
    const fileInput = $("photo-file-input");
    const nameInput = $("photo-uploader-name");
    const codeInput = $("photo-event-code");

    if (!isConfigured()) {
        $("photo-setup-notice")?.classList.remove("hidden");
    }

    if (PHOTO_CONFIG.REQUIRE_EVENT_CODE && codeInput) {
        codeInput.classList.remove("hidden");
        codeInput.value = safeStorageGet(CODE_KEY) || "";
    }

    if (nameInput) {
        nameInput.value = safeStorageGet(NAME_KEY) || "";
        nameInput.addEventListener("input", updateUploadButton);
    }

    fileInput?.addEventListener("change", (e) => {
        addPendingFiles([...(e.target.files || [])]);
        e.target.value = ""; // allow re-selecting the same file
    });

    $("photo-upload-btn")?.addEventListener("click", uploadPending);
    $("photo-refresh-btn")?.addEventListener("click", () => fetchPhotos({ silent: false }));

    // Preview strip: remove a pending photo
    $("photo-preview-strip")?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-remove-index]");
        if (!btn || isUploading) return;
        const idx = parseInt(btn.dataset.removeIndex, 10);
        const [removed] = pendingFiles.splice(idx, 1);
        if (removed) URL.revokeObjectURL(removed.previewUrl);
        renderPreviewStrip();
    });

    // Gallery: open lightbox
    const grid = $("photo-gallery-grid");
    grid?.addEventListener("click", (e) => {
        const tile = e.target.closest("[data-photo-index]");
        if (tile) openLightbox(parseInt(tile.dataset.photoIndex, 10));
    });

    // Drive thumbnails can take a few seconds to generate right after upload → retry
    grid?.addEventListener("error", (e) => {
        const img = e.target;
        if (img.tagName !== "IMG") return;
        const tries = parseInt(img.dataset.tries || "0", 10);
        if (tries >= 4) return;
        img.dataset.tries = String(tries + 1);
        setTimeout(() => {
            img.src = `${thumbUrl(img.dataset.id)}&r=${Date.now()}`;
        }, 2500 * (tries + 1));
    }, true);

    initLightbox();

    // Pause polling while the phone screen is off / app in background
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) stopPolling();
        else if (isTabVisible) { fetchPhotos(); startPolling(); }
    });

    renderGallery();
    updateUploadButton();
}

export function onPhotoTabShown() {
    isTabVisible = true;
    fetchPhotos();
    startPolling();
}

export function onPhotoTabHidden() {
    isTabVisible = false;
    stopPolling();
}

// ---------------------------------------------------------
// Fetching / polling
// ---------------------------------------------------------
function startPolling() {
    stopPolling();
    if (!isConfigured()) return;
    pollTimer = setInterval(() => fetchPhotos(), PHOTO_CONFIG.POLL_INTERVAL_MS);
    $("photo-live-dot")?.classList.replace("hidden", "inline-flex");
}

function stopPolling() {
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = null;
    $("photo-live-dot")?.classList.replace("inline-flex", "hidden");
}

async function fetchPhotos({ silent = true } = {}) {
    if (!isConfigured()) {
        if (!silent) showToast("Photo sharing isn't connected yet.", "error");
        return;
    }
    const refreshIcon = $("photo-refresh-btn")?.querySelector("svg");
    refreshIcon?.classList.add("animate-spin");
    try {
        const res = await fetch(`${scriptUrl()}?action=list&t=${Date.now()}`);
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || "Could not load photos");

        const incoming = Array.isArray(data.photos) ? data.photos : [];
        const signature = incoming.map(p => p.id).join(",");
        hasLoadedOnce = true;
        if (signature !== lastSignature) {
            const newCount = lastSignature ? incoming.filter(p => !photos.some(x => x.id === p.id)).length : 0;
            photos = incoming;
            lastSignature = signature;
            renderGallery();
            if (newCount > 0 && silent) {
                showToast(`${newCount} new ${newCount === 1 ? "moment" : "moments"} shared ✨`, "info");
            }
        } else if (!silent) {
            showToast("Gallery is up to date.", "success");
        }
    } catch (err) {
        console.warn("Photo fetch failed:", err);
        hasLoadedOnce = true;
        renderGallery();
        if (!silent) showToast("Couldn't reach the photo gallery. Check your connection.", "error");
    } finally {
        refreshIcon?.classList.remove("animate-spin");
    }
}

// ---------------------------------------------------------
// Pending files & preview
// ---------------------------------------------------------
function addPendingFiles(files) {
    const images = files.filter(f => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (images.length < files.length) showToast("Only image files can be shared.", "error");

    const room = PHOTO_CONFIG.MAX_FILES_PER_UPLOAD - pendingFiles.length;
    if (images.length > room) {
        showToast(`You can share up to ${PHOTO_CONFIG.MAX_FILES_PER_UPLOAD} photos at a time.`, "error");
    }
    images.slice(0, Math.max(0, room)).forEach(file => {
        pendingFiles.push({ file, previewUrl: URL.createObjectURL(file) });
    });
    renderPreviewStrip();
}

function renderPreviewStrip() {
    const strip = $("photo-preview-strip");
    if (!strip) return;
    strip.classList.toggle("hidden", pendingFiles.length === 0);
    strip.innerHTML = pendingFiles.map((p, i) => `
        <div class="relative w-20 h-20 shrink-0 rounded-xl overflow-hidden border border-blush-200 bg-blush-100">
            <img src="${p.previewUrl}" alt="" class="w-full h-full object-cover" />
            <button data-remove-index="${i}" class="absolute top-1 right-1 w-5 h-5 rounded-full bg-burgundy-950/80 text-white flex items-center justify-center" aria-label="Remove">
                <i data-lucide="x" class="w-3 h-3"></i>
            </button>
        </div>
    `).join("");
    refreshIcons();
    updateUploadButton();
}

function updateUploadButton() {
    const btn = $("photo-upload-btn");
    const label = $("photo-upload-btn-label");
    if (!btn || !label) return;
    const n = pendingFiles.length;
    btn.disabled = isUploading || n === 0 || !isConfigured();
    label.textContent = isUploading
        ? "Sharing…"
        : n > 1 ? `Share ${n} Moments` : "Share Moment";
}

// ---------------------------------------------------------
// Image compression (keeps uploads fast on venue Wi-Fi)
// ---------------------------------------------------------
function loadImage(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("decode failed")); };
        img.src = url;
    });
}

function readAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

async function compressImage(file) {
    try {
        const img = await loadImage(file);
        const max = PHOTO_CONFIG.MAX_DIMENSION;
        const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.round(img.naturalWidth * scale);
        const h = Math.round(img.naturalHeight * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        return canvas.toDataURL("image/jpeg", PHOTO_CONFIG.JPEG_QUALITY);
    } catch {
        // Browser can't decode it (e.g. HEIC on some Android/Chrome) → send original if small enough
        if (file.size <= 10 * 1024 * 1024) return readAsDataUrl(file);
        throw new Error("This photo format isn't supported on your device.");
    }
}

// ---------------------------------------------------------
// Upload
// ---------------------------------------------------------
function setProgress(done, total, text) {
    $("photo-upload-progress")?.classList.toggle("hidden", total === 0);
    const bar = $("photo-progress-bar");
    if (bar) bar.style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
    const t = $("photo-progress-text");
    if (t) t.textContent = text || "";
}

async function uploadOne(dataUrl, meta) {
    // text/plain body = "simple" CORS request, which Apps Script accepts without preflight
    const res = await fetch(scriptUrl(), {
        method: "POST",
        body: JSON.stringify({ action: "upload", image: dataUrl, ...meta })
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Upload failed");
    return data.photo;
}

async function uploadPending() {
    if (isUploading || pendingFiles.length === 0) return;
    if (!isConfigured()) {
        showToast("Photo sharing isn't connected yet.", "error");
        return;
    }

    const nameInput = $("photo-uploader-name");
    const name = (nameInput?.value || "").trim();
    if (!name) {
        showToast("Please enter your name first.", "error");
        nameInput?.focus();
        return;
    }
    const caption = ($("photo-caption")?.value || "").trim();
    const key = ($("photo-event-code")?.value || "").trim();
    if (PHOTO_CONFIG.REQUIRE_EVENT_CODE && !key) {
        showToast("Please enter the event code.", "error");
        $("photo-event-code")?.focus();
        return;
    }

    safeStorageSet(NAME_KEY, name);
    if (key) safeStorageSet(CODE_KEY, key);

    isUploading = true;
    updateUploadButton();

    const queue = [...pendingFiles];
    const total = queue.length;
    let success = 0;
    const failed = [];

    for (let i = 0; i < total; i++) {
        setProgress(i, total, `Sharing ${i + 1} of ${total}…`);
        try {
            const dataUrl = await compressImage(queue[i].file);
            const photo = await uploadOne(dataUrl, { name, caption, key });
            if (photo && !photos.some(p => p.id === photo.id)) {
                photos.unshift(photo);
                lastSignature = photos.map(p => p.id).join(",");
                renderGallery();
            }
            URL.revokeObjectURL(queue[i].previewUrl);
            success++;
        } catch (err) {
            console.warn("Upload failed:", err);
            failed.push({ item: queue[i], message: err.message });
        }
    }

    setProgress(total, total, "");
    setTimeout(() => setProgress(0, 0), 600);

    // Keep only the failed ones so guests can retry
    pendingFiles = failed.map(f => f.item);
    renderPreviewStrip();
    isUploading = false;
    updateUploadButton();

    if (success > 0) {
        const cap = $("photo-caption");
        if (cap && failed.length === 0) cap.value = "";
        showToast(`${success} ${success === 1 ? "moment" : "moments"} shared — thank you! 💕`, "success");
    }
    if (failed.length > 0) {
        showToast(failed[0].message === "Invalid event code"
            ? "That event code isn't right. Please check your table card."
            : `${failed.length} ${failed.length === 1 ? "photo" : "photos"} couldn't be shared. Tap to retry.`, "error");
    }
}

// ---------------------------------------------------------
// Gallery rendering
// ---------------------------------------------------------
function formatTime(ms) {
    if (!ms) return "";
    const diff = Date.now() - ms;
    if (diff < 60 * 1000) return "just now";
    if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60000)} min ago`;
    const d = new Date(ms);
    const sameDay = new Date().toDateString() === d.toDateString();
    const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    return sameDay ? time : `${d.toLocaleDateString([], { day: "numeric", month: "short" })}, ${time}`;
}

function renderGallery() {
    const grid = $("photo-gallery-grid");
    const countEl = $("photo-count");
    if (!grid) return;

    if (countEl) countEl.textContent = `${photos.length} ${photos.length === 1 ? "photo" : "photos"}`;

    if (photos.length === 0) {
        if (isConfigured() && !hasLoadedOnce) {
            grid.innerHTML = Array.from({ length: 4 }, () =>
                `<div class="aspect-square rounded-xl photo-skeleton"></div>`).join("");
        } else {
            grid.innerHTML = `
                <div class="col-span-2 py-10 text-center">
                    <i data-lucide="image" class="w-8 h-8 mx-auto text-blush-300/50"></i>
                    <p class="font-serif italic text-blush-200 mt-2">No moments yet</p>
                    <p class="text-[11px] text-blush-200/60 mt-0.5">Be the first to share a photo from tonight!</p>
                </div>`;
        }
        refreshIcons();
        return;
    }

    grid.innerHTML = photos.map((p, i) => `
        <button data-photo-index="${i}" class="photo-in group relative aspect-square rounded-xl overflow-hidden bg-burgundy-900 border border-blush-300/15 text-left">
            <img src="${thumbUrl(p.id)}" data-id="${escapeHtml(p.id)}" alt="${escapeHtml(p.caption || "Shared moment")}"
                 loading="lazy" referrerpolicy="no-referrer"
                 class="w-full h-full object-cover transition duration-300 group-hover:scale-105" />
            <div class="absolute inset-x-0 bottom-0 px-2 pt-6 pb-1.5 bg-gradient-to-t from-burgundy-950/90 to-transparent">
                <p class="text-[11px] font-semibold text-white truncate">${escapeHtml(p.name || "Guest")}</p>
                <p class="text-[9px] text-blush-200/80 truncate">${escapeHtml(formatTime(p.createdAt))}</p>
            </div>
        </button>
    `).join("");
    refreshIcons();
}

// ---------------------------------------------------------
// Lightbox
// ---------------------------------------------------------
function initLightbox() {
    $("lightbox-close")?.addEventListener("click", closeLightbox);
    $("lightbox-prev")?.addEventListener("click", () => stepLightbox(-1));
    $("lightbox-next")?.addEventListener("click", () => stepLightbox(1));
    $("lightbox-stage")?.addEventListener("click", (e) => {
        if (e.target.id === "lightbox-stage") closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
        if ($("photo-lightbox")?.classList.contains("hidden")) return;
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") stepLightbox(-1);
        if (e.key === "ArrowRight") stepLightbox(1);
    });

    // Swipe left/right on phones
    let startX = null;
    const stage = $("lightbox-stage");
    stage?.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    stage?.addEventListener("touchend", (e) => {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
        startX = null;
    });
}

function openLightbox(index) {
    if (!photos[index]) return;
    lightboxIndex = index;
    renderLightbox();
    $("photo-lightbox")?.classList.remove("hidden");
    document.body.classList.add("lightbox-open");
    refreshIcons();
}

function closeLightbox() {
    $("photo-lightbox")?.classList.add("hidden");
    document.body.classList.remove("lightbox-open");
    const img = $("lightbox-img");
    if (img) img.src = "";
    lightboxIndex = -1;
}

function stepLightbox(delta) {
    if (photos.length === 0) return;
    lightboxIndex = (lightboxIndex + delta + photos.length) % photos.length;
    renderLightbox();
}

function renderLightbox() {
    const p = photos[lightboxIndex];
    if (!p) return;
    const img = $("lightbox-img");
    if (img) {
        img.referrerPolicy = "no-referrer";
        img.src = thumbUrl(p.id, 800);        // quick preview first…
        const hi = new Image();               // …then swap to high-res
        hi.referrerPolicy = "no-referrer";
        hi.onload = () => { if (photos[lightboxIndex]?.id === p.id) img.src = hi.src; };
        hi.src = fullUrl(p.id);
        img.alt = p.caption || "Shared moment";
    }
    $("lightbox-name").textContent = p.name || "Guest";
    $("lightbox-caption").textContent = p.caption || "";
    $("lightbox-time").textContent = formatTime(p.createdAt);
    $("lightbox-counter").textContent = `${lightboxIndex + 1} / ${photos.length}`;
    $("lightbox-download").href = downloadUrl(p.id);
    const multi = photos.length > 1;
    $("lightbox-prev")?.classList.toggle("hidden", !multi);
    $("lightbox-next")?.classList.toggle("hidden", !multi);
}
