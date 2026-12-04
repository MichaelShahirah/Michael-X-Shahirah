import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

import { DEFAULT_WEDDING_DATA } from "./data.js";
import { escapeHtml, refreshIcons } from "./utils.js";
import { initPhotos, onPhotoTabShown, onPhotoTabHidden } from "./photos.js";

// Application State
let weddingData = JSON.parse(JSON.stringify(DEFAULT_WEDDING_DATA));
let selectedGuestId = null;
let selectedTableId = "tvip";
let searchQuery = "";
let selectedAlphaFilter = "ALL";

// Cloud Sync Variables
let db = null;
let auth = null;
let weddingDocRef = null;
let currentUser = null;

async function initCloudSync() {
    try {
        if (typeof __firebase_config !== "undefined" && __firebase_config) {
            const firebaseConfig = JSON.parse(__firebase_config);
            const app = initializeApp(firebaseConfig);
            auth = getAuth(app);
            db = getFirestore(app);

            if (typeof __initial_auth_token !== "undefined" && __initial_auth_token) {
                const cred = await signInWithCustomToken(auth, __initial_auth_token);
                currentUser = cred.user;
            } else {
                const cred = await signInAnonymously(auth);
                currentUser = cred.user;
            }

            const appId = typeof __app_id !== "undefined" ? __app_id : "default-wedding-app";
            weddingDocRef = doc(db, "artifacts", appId, "public", "data", "wedding_planner", "main_mobile_v3");
            const snap = await getDoc(weddingDocRef);
            if (!snap.exists()) {
                await setDoc(weddingDocRef, weddingData);
            }

            onSnapshot(weddingDocRef, (docSnap) => {
                if (docSnap.exists()) {
                    const remoteData = docSnap.data();
                    weddingData = {
                        ...DEFAULT_WEDDING_DATA,
                        ...remoteData,
                        event: { ...DEFAULT_WEDDING_DATA.event, ...(remoteData.event || {}) }
                    };
                    renderAll();
                }
            });
        } else {
            const savedLocal = localStorage.getItem("wedding_planner_mobile_v4");
            if (savedLocal) {
                weddingData = JSON.parse(savedLocal);
                renderAll();
            }
        }
    } catch (err) {
        console.warn("Cloud sync fallback to local storage:", err);
        const savedLocal = localStorage.getItem("wedding_planner_mobile_v4");
        if (savedLocal) {
            weddingData = JSON.parse(savedLocal);
            renderAll();
        }
    }
}

// =========================================================
// 1. NAVIGATION & HEADER HELPERS
// =========================================================
function getTableBadgeText(table) {
    if (!table) return "?";
    if (table.number === 0 || String(table.label).toUpperCase() === "VIP") return "VIP";
    return String(table.label || table.number);
}

function getTableShortLabel(table) {
    if (!table) return "Unassigned";
    const badge = getTableBadgeText(table);
    return badge === "VIP" ? "VIP Table" : `Table ${badge}`;
}

function getGuestPax(guest) {
    const p = parseInt(guest?.pax, 10);
    return Number.isFinite(p) && p > 0 ? p : 1;
}

function getTableOccupiedSeats(tableId) {
    return weddingData.guests
        .filter(g => g.tableId === tableId)
        .reduce((sum, g) => sum + getGuestPax(g), 0);
}

window.switchTab = function(tabName) {
    document.querySelectorAll(".tab-section").forEach(sec => sec.classList.add("hidden"));
    const target = document.getElementById(`section-${tabName}`);
    if (target) target.classList.remove("hidden");

    document.querySelectorAll(".nav-tab").forEach(btn => {
        btn.classList.toggle("nav-tab-active", btn.getAttribute("data-tab") === tabName);
    });

    if (tabName === "floor") renderFloorPlan();
    if (tabName === "photo") onPhotoTabShown();
    else onPhotoTabHidden();
    refreshIcons();
};

function renderHeader() {
    const namesEl = document.getElementById("header-couple-names");
    const dateEl = document.getElementById("header-wedding-date");
    const venueEl = document.getElementById("header-venue-name");

    if (namesEl) {
        const rawNames = weddingData.event.coupleNames || "Michael Calvin & Raja Shahirah";
        if (rawNames.includes("&")) {
            const parts = rawNames.split("&");
            const partner1 = parts[0].trim();
            const partner2 = parts.slice(1).join("&").trim();
            namesEl.innerHTML = `
                <span class="block">${escapeHtml(partner1)}</span>
                <span class="block text-2xl sm:text-3xl text-blush-200">&amp;</span>
                <span class="block">${escapeHtml(partner2)}</span>
            `;
        } else {
            namesEl.textContent = rawNames;
        }
    }
    if (dateEl) dateEl.textContent = weddingData.event.weddingDate;
    if (venueEl) venueEl.textContent = weddingData.event.venueName;
}

// =========================================================
// 2. SEAT FINDER & A–Z GUEST DIRECTORY
// =========================================================
window.handleSeatSearch = function(val) {
    searchQuery = val.trim();
    const clearBtn = document.getElementById("clear-search-btn");
    if (clearBtn) {
        clearBtn.classList.toggle("hidden", searchQuery.length === 0);
    }
    renderGuestDirectory();
};

window.clearSeatSearch = function() {
    searchQuery = "";
    const input = document.getElementById("seat-search-input");
    if (input) input.value = "";
    const clearBtn = document.getElementById("clear-search-btn");
    if (clearBtn) clearBtn.classList.add("hidden");
    renderGuestDirectory();
};

window.setAlphaFilter = function(letter) {
    selectedAlphaFilter = letter;
    renderGuestDirectory();
};

function renderGuestDirectory() {
    const azBar = document.getElementById("az-filter-bar");
    const listEl = document.getElementById("guest-directory-list");
    const countEl = document.getElementById("guest-directory-count");
    if (!azBar || !listEl) return;

    const sortedGuests = [...weddingData.guests].sort((a, b) => a.name.localeCompare(b.name));
    const availableLetters = [...new Set(
        sortedGuests
            .map(g => (g.name.trim()[0] || "").toUpperCase())
            .filter(ch => /[A-Z]/.test(ch))
    )].sort();

    if (selectedAlphaFilter !== "ALL" && !availableLetters.includes(selectedAlphaFilter)) {
        selectedAlphaFilter = "ALL";
    }

    const letters = ["ALL", ...availableLetters];
    azBar.innerHTML = letters.map(l => {
        const isActive = selectedAlphaFilter === l;
        const label = l === "ALL" ? "All" : l;
        const cls = isActive
            ? "px-3 py-1 rounded-full text-[11px] font-bold bg-blush-100 text-burgundy-950 shrink-0 shadow-sm"
            : "w-6 h-6 rounded-full text-[11px] font-semibold bg-burgundy-700/70 text-blush-200 hover:bg-burgundy-600 flex items-center justify-center shrink-0";
        return `<button onclick="setAlphaFilter('${l}')" class="${cls}">${label}</button>`;
    }).join("");

    const filtered = sortedGuests.filter(g => {
        const matchesSearch = !searchQuery || g.name.toLowerCase().includes(searchQuery.toLowerCase());
        const firstLetter = (g.name.trim()[0] || "").toUpperCase();
        const matchesAlpha = selectedAlphaFilter === "ALL" || firstLetter === selectedAlphaFilter;
        return matchesSearch && matchesAlpha;
    });

    if (countEl) {
        const totalPax = filtered.reduce((sum, g) => sum + getGuestPax(g), 0);
        countEl.textContent = `${filtered.length} ${filtered.length === 1 ? "party" : "parties"} (${totalPax} pax)`;
    }

    if (filtered.length === 0) {
        listEl.innerHTML = `<div class="py-8 text-center text-xs text-blush-200/75">No matching guest found. Try another name or tap "All".</div>`;
        return;
    }

    listEl.innerHTML = filtered.map(g => {
        const table = weddingData.tables.find(t => t.id === g.tableId);
        const tableLabel = getTableShortLabel(table);
        const isSelected = g.id === selectedGuestId;
        const pax = getGuestPax(g);
        return `
            <button onclick="selectGuest('${g.id}')" class="w-full py-3.5 px-2 flex items-center justify-between text-left transition rounded-xl ${isSelected ? "bg-burgundy-700/70" : "hover:bg-burgundy-700/40"}">
                <div class="flex items-center gap-2 min-w-0 pr-2">
                    <span class="font-serif italic font-semibold text-lg text-white truncate">${escapeHtml(g.name)}</span>
                    ${pax > 1 ? `<span class="px-2 py-0.5 rounded-full bg-blush-300/20 text-blush-200 text-[10px] font-bold shrink-0">${pax} pax</span>` : ""}
                </div>
                <span class="font-serif italic text-base text-blush-200 shrink-0">${escapeHtml(tableLabel)}</span>
            </button>
        `;
    }).join("");
}

window.selectGuest = function(guestId) {
    selectedGuestId = guestId;
    const guest = weddingData.guests.find(g => g.id === guestId);
    const passEl = document.getElementById("guest-seat-pass");
    if (!guest || !passEl) return;

    const table = weddingData.tables.find(t => t.id === guest.tableId);
    if (table) selectedTableId = table.id;

    const companions = weddingData.guests.filter(g => g.tableId === guest.tableId && g.id !== guest.id);
    const companionPaxTotal = companions.reduce((sum, c) => sum + getGuestPax(c), 0);
    const tableShort = getTableShortLabel(table);
    const guestPax = getGuestPax(guest);

    passEl.classList.remove("hidden");
    passEl.innerHTML = `
        <div class="flex items-start justify-between gap-2">
            <div>
                <div class="flex items-center gap-1.5">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-burgundy-600">Digital Seating Pass</span>
                    <span class="px-2 py-0.5 rounded-full bg-burgundy-800 text-white text-[10px] font-bold">${guestPax} Pax</span>
                </div>
                <h3 class="text-2xl font-serif italic font-bold text-burgundy-950 mt-0.5">${escapeHtml(guest.name)}</h3>
                <p class="text-xs text-burgundy-700 mt-0.5">${escapeHtml(guest.group || "Honored Guest")} &bull; Reserved for ${guestPax} ${guestPax === 1 ? "person" : "people"}</p>
            </div>
            <button onclick="dismissGuestPass()" class="p-1.5 rounded-full text-burgundy-600 hover:bg-blush-200">
                <i data-lucide="x" class="w-4 h-4"></i>
            </button>
        </div>

        <div class="bg-white rounded-xl p-3 border border-blush-200 flex items-center justify-between">
            <div>
                <span class="text-[10px] uppercase font-bold text-burgundy-600 block">Assigned Table</span>
                <span class="text-xl font-serif italic font-bold text-burgundy-900">${escapeHtml(tableShort)}</span>
                <span class="text-[11px] text-burgundy-700 block">${table ? escapeHtml(table.zone) : ""} ${guest.seatNote ? `(${escapeHtml(guest.seatNote)})` : ""}</span>
            </div>
            <button onclick="viewGuestOnFloorPlan('${guest.tableId}')" class="px-3.5 py-2.5 rounded-xl bg-burgundy-800 hover:bg-burgundy-900 text-white text-xs font-semibold flex items-center gap-1.5 shadow">
                <i data-lucide="map-pin" class="w-3.5 h-3.5"></i>
                <span>Floor Plan</span>
            </button>
        </div>

        <div>
            <p class="text-[10px] font-bold uppercase tracking-wider text-burgundy-700 mb-1.5">
                Seated With You (${companionPaxTotal} other ${companionPaxTotal === 1 ? "guest" : "guests"})
            </p>
            ${
                companions.length === 0
                    ? `<p class="text-xs text-burgundy-600 italic">Only your party (${guestPax} pax) is assigned to this table so far.</p>`
                    : `<div class="flex flex-wrap gap-1.5">
                        ${companions.map(c => {
                            const cPax = getGuestPax(c);
                            return `
                                <span class="px-2.5 py-1 rounded-full bg-blush-200/75 text-burgundy-900 text-[11px] font-medium">
                                    ${escapeHtml(c.name)}${cPax > 1 ? ` (${cPax} pax)` : ""}
                                </span>
                            `;
                        }).join("")}
                    </div>`
            }
        </div>
    `;

    renderGuestDirectory();
    refreshIcons();
};

window.dismissGuestPass = function() {
    selectedGuestId = null;
    const passEl = document.getElementById("guest-seat-pass");
    if (passEl) passEl.classList.add("hidden");
    renderGuestDirectory();
};

window.viewGuestOnFloorPlan = function(tableId) {
    if (tableId) selectedTableId = tableId;
    switchTab("floor");
};

// =========================================================
// 3. INTERACTIVE FLOOR PLAN (SLIM FOYER & BALANCED LAYOUT)
// =========================================================
const BALLROOM_COORDS = {
    "tvip": { x: 830, y: 420, r: 52 },

    // Upper Section (4 evenly spaced columns of 2 tables)
    "t3":   { x: 646, y: 146, r: 27 },
    "t2":   { x: 646, y: 232, r: 27 },
    "t4":   { x: 520, y: 146, r: 27 },
    "t5":   { x: 520, y: 232, r: 27 },
    "t11":  { x: 394, y: 146, r: 27 },
    "t10":  { x: 394, y: 232, r: 27 },
    "t15":  { x: 268, y: 146, r: 27 },
    "t14":  { x: 268, y: 232, r: 27 },

    // Lower Section (Table 6 aligned horizontally with Table 13, generous room for Table 8)
    "t1":   { x: 646, y: 354, r: 27 },
    "t7":   { x: 646, y: 476, r: 27 },
    "t6":   { x: 520, y: 420, r: 27 },
    "t8":   { x: 520, y: 500, r: 27 },
    "t9":   { x: 394, y: 354, r: 27 },
    "t12":  { x: 394, y: 476, r: 27 },
    "t13":  { x: 268, y: 420, r: 27 },

    // Left Wing Column (4 evenly spaced tables)
    "t16":  { x: 115, y: 150, r: 27 },
    "t17":  { x: 115, y: 248, r: 27 },
    "t18":  { x: 115, y: 348, r: 27 },
    "t19":  { x: 115, y: 448, r: 27 }
};

function getTableSvgPosition(table, fallbackIdx) {
    if (BALLROOM_COORDS[table.id]) return BALLROOM_COORDS[table.id];
    const byNumKey = table.number === 0 ? "tvip" : `t${table.number}`;
    if (BALLROOM_COORDS[byNumKey]) return BALLROOM_COORDS[byNumKey];
    const col = fallbackIdx % 5;
    const row = Math.floor(fallbackIdx / 5);
    return { x: 180 + col * 110, y: 195 + row * 95, r: 26 };
}

function renderFloorPlan() {
    const wrapper = document.getElementById("floor-plan-svg-wrapper");
    const pillsContainer = document.getElementById("floor-quick-pills");
    const sortedTables = [...weddingData.tables].sort((a, b) => a.number - b.number);

    if (!sortedTables.some(t => t.id === selectedTableId) && sortedTables.length > 0) {
        selectedTableId = sortedTables[0].id;
    }

    if (pillsContainer) {
        pillsContainer.innerHTML = sortedTables.map(t => {
            const isSel = t.id === selectedTableId;
            const badge = getTableBadgeText(t);
            const cls = isSel
                ? "px-3 py-1 rounded-full text-[11px] font-bold bg-blush-100 text-burgundy-950 shrink-0 shadow-sm"
                : "px-2.5 py-1 rounded-full text-[11px] font-medium bg-burgundy-900/90 text-blush-200/80 border border-blush-300/15 hover:text-white shrink-0";
            return `<button onclick="selectFloorTable('${t.id}')" class="${cls}">${escapeHtml(badge)}</button>`;
        }).join("");
    }

    const tableCirclesSvg = sortedTables.map((table, idx) => {
        const pos = getTableSvgPosition(table, idx);
        const isSelected = table.id === selectedTableId;
        const tableGuests = weddingData.guests.filter(g => g.tableId === table.id);
        const occupiedSeats = getTableOccupiedSeats(table.id);
        const hasSelectedGuest = selectedGuestId && tableGuests.some(g => g.id === selectedGuestId);
        const badgeText = getTableBadgeText(table);

        const isHighlighted = isSelected || hasSelectedGuest;
        const fillColor = isSelected ? "#FDF5F6" : (hasSelectedGuest ? "#F2C7CE" : "#420D17");
        const textColor = isHighlighted ? "#2E0910" : "#FDF5F6";
        const strokeColor = isSelected ? "#E6C27A" : (hasSelectedGuest ? "#FDF5F6" : "rgba(229, 163, 175, 0.45)");
        const strokeWidth = isSelected ? 3 : 1.75;
        const fontSize = badgeText === "VIP" ? 21 : 18;

        return `
            <g onclick="selectFloorTable('${table.id}')" style="cursor:pointer;">
                ${isSelected ? `<circle cx="${pos.x}" cy="${pos.y}" r="${pos.r + 7}" fill="none" stroke="#E6C27A" stroke-width="1.5" stroke-dasharray="4 3" />` : ""}
                <circle cx="${pos.x}" cy="${pos.y}" r="${pos.r}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
                <text x="${pos.x}" y="${pos.y - (occupiedSeats > 0 ? 4 : 0)}" text-anchor="middle" dominant-baseline="central" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="${fontSize}" fill="${textColor}">
                    ${escapeHtml(badgeText)}
                </text>
                ${occupiedSeats > 0 ? `
                    <text x="${pos.x}" y="${pos.y + (badgeText === "VIP" ? 17 : 13)}" text-anchor="middle" dominant-baseline="central" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="10" fill="${isHighlighted ? "#6F1B2B" : "#E5A3AF"}">
                        ${occupiedSeats}/${table.capacity}
                    </text>
                ` : ""}
            </g>
        `;
    }).join("");

    wrapper.innerHTML = `
        <svg viewBox="0 0 1000 620" class="w-full h-auto block select-none" role="img" aria-label="Minimalist Reception Ballroom Floor Plan">
            <rect x="0" y="0" width="1000" height="620" fill="#25060C" />

            <!-- Top: Slim Back Area -->
            <rect x="10" y="10" width="980" height="54" rx="10" fill="#320A12" stroke="rgba(229,163,175,0.22)" stroke-width="1.5" />
            <text x="455" y="37" text-anchor="middle" dominant-baseline="central" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="16" letter-spacing="6" fill="rgba(249,228,231,0.55)">BACK AREA</text>

            <!-- Expanded Main Ballroom Perimeter -->
            <rect x="10" y="72" width="980" height="476" rx="12" fill="#2E0910" stroke="rgba(229,163,175,0.28)" stroke-width="1.5" />

            <!-- Minimalist Top Doors -->
            <text x="208" y="54" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="12" letter-spacing="1" fill="rgba(249,228,231,0.5)">DOOR</text>
            <line x1="168" y1="72" x2="248" y2="72" stroke="#E5A3AF" stroke-width="3" stroke-linecap="round" />

            <text x="668" y="54" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="12" letter-spacing="1" fill="rgba(249,228,231,0.5)">DOOR</text>
            <line x1="628" y1="72" x2="708" y2="72" stroke="#E5A3AF" stroke-width="3" stroke-linecap="round" />

            <!-- Minimalist P.A System -->
            <rect x="782" y="84" width="120" height="36" rx="8" fill="#420D17" stroke="rgba(229,163,175,0.3)" stroke-width="1.2" />
            <text x="842" y="102" text-anchor="middle" dominant-baseline="central" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="13" letter-spacing="1" fill="#F2C7CE">P.A SYSTEM</text>

            <!-- Minimalist STAGE (Right Side) -->
            <rect x="932" y="218" width="50" height="184" rx="10" fill="#420D17" stroke="#E6C27A" stroke-width="1.5" />
            <text x="957" y="310" text-anchor="middle" dominant-baseline="central" transform="rotate(-90 957 310)" font-family="'Playfair Display', serif" font-style="italic" font-weight="700" font-size="20" letter-spacing="6" fill="#FDF5F6">STAGE</text>

            <!-- Minimalist L-Shaped Bridal Walkway -->
            <path d="M 208 514 L 208 292 L 758 292" fill="none" stroke="rgba(229,163,175,0.14)" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M 208 514 L 208 292 L 758 292" fill="none" stroke="rgba(230,194,122,0.35)" stroke-width="1.5" stroke-dasharray="6 6" stroke-linecap="round" stroke-linejoin="round" />

            <!-- Bottom: Slim Ballroom Foyer -->
            <rect x="10" y="556" width="980" height="54" rx="10" fill="#320A12" stroke="rgba(229,163,175,0.22)" stroke-width="1.5" />
            <text x="465" y="584" text-anchor="middle" dominant-baseline="central" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="16" letter-spacing="6" fill="rgba(249,228,231,0.55)">BALLROOM FOYER</text>

            <!-- Bottom Doors: Ballroom 2 & Ballroom 3 -->
            <line x1="168" y1="548" x2="248" y2="548" stroke="#E5A3AF" stroke-width="3" stroke-linecap="round" />
            <text x="208" y="573" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="12" letter-spacing="1" fill="rgba(249,228,231,0.65)">Ballroom 2</text>

            <line x1="628" y1="548" x2="708" y2="548" stroke="#E5A3AF" stroke-width="3" stroke-linecap="round" />
            <text x="668" y="573" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="12" letter-spacing="1" fill="rgba(249,228,231,0.65)">Ballroom 3</text>

            <!-- Bottom Right: Toilet -->
            <line x1="984" y1="564" x2="984" y2="602" stroke="#E5A3AF" stroke-width="2.5" stroke-linecap="round" />
            <text x="956" y="583" text-anchor="middle" dominant-baseline="central" transform="rotate(-90 956 583)" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="12" letter-spacing="1.5" fill="rgba(249,228,231,0.55)">TOILET</text>

            <!-- Interactive Minimalist Guest Tables -->
            ${tableCirclesSvg}
        </svg>
    `;

    renderTableDetailDrawer();
}

window.selectFloorTable = function(tableId) {
    selectedTableId = tableId;
    renderFloorPlan();
};

function getInitials(name) {
    if (!name) return "?";
    const parts = name.trim().split(/\s+/);
    return parts.length > 1
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : parts[0].slice(0, 2).toUpperCase();
}

function renderTableDetailDrawer() {
    const container = document.getElementById("table-detail-content");
    const table = weddingData.tables.find(t => t.id === selectedTableId);

    if (!table) {
        container.innerHTML = `<p class="text-xs text-burgundy-700">Tap any table on the floor plan above to view seated companions.</p>`;
        return;
    }

    const guestsAtTable = weddingData.guests.filter(g => g.tableId === table.id);
    const occupiedSeats = getTableOccupiedSeats(table.id);
    const shortLbl = getTableShortLabel(table);
    const openSeats = Math.max(0, (table.capacity || 8) - occupiedSeats);

    container.innerHTML = `
        <div class="flex items-start justify-between gap-2 pb-3 border-b border-blush-200">
            <div>
                <div class="flex items-center gap-1.5">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-burgundy-600">${escapeHtml(shortLbl)}</span>
                    <span class="text-burgundy-300">&bull;</span>
                    <span class="text-[10px] font-medium text-burgundy-600">${escapeHtml(table.zone)}</span>
                </div>
                <h3 class="text-xl font-serif italic font-bold text-burgundy-950 mt-0.5">${escapeHtml(table.name || shortLbl)}</h3>
            </div>
            <div class="text-right shrink-0">
                <span class="inline-block px-2.5 py-1 rounded-full bg-burgundy-800 text-white text-[11px] font-semibold">
                    ${occupiedSeats}/${table.capacity} Pax
                </span>
                <span class="block text-[10px] text-burgundy-600 mt-1">${openSeats} open ${openSeats === 1 ? "seat" : "seats"}</span>
            </div>
        </div>

        <div class="mt-3">
            <div class="flex items-center justify-between mb-2">
                <p class="text-[10px] font-bold uppercase tracking-wider text-burgundy-700 flex items-center gap-1.5">
                    <i data-lucide="users" class="w-3.5 h-3.5 text-burgundy-700"></i>
                    <span>Who Else Is Seated Here (${occupiedSeats} Pax)</span>
                </p>
            </div>
            ${
                guestsAtTable.length === 0
                    ? `<p class="text-xs text-burgundy-600 italic py-3 text-center bg-white rounded-xl border border-blush-200">No guests assigned to this table yet.</p>`
                    : `<ul class="space-y-2">
                        ${guestsAtTable.map(g => {
                            const isMe = g.id === selectedGuestId;
                            const initials = getInitials(g.name);
                            const pax = getGuestPax(g);
                            return `
                                <li onclick="selectGuest('${g.id}')" class="cursor-pointer p-2.5 rounded-xl border transition ${isMe ? "bg-blush-200/80 border-burgundy-700 shadow-sm" : "bg-white border-blush-200 hover:border-blush-400"} flex items-center justify-between gap-2.5">
                                    <div class="flex items-center gap-2.5 min-w-0">
                                        <div class="w-8 h-8 rounded-full ${isMe ? "bg-burgundy-800 text-white" : "bg-blush-100 text-burgundy-800"} font-bold text-[11px] flex items-center justify-center shrink-0">
                                            ${escapeHtml(initials)}
                                        </div>
                                        <div class="min-w-0">
                                            <p class="text-xs font-bold text-burgundy-950 flex items-center gap-1.5 truncate">
                                                <span class="truncate">${escapeHtml(g.name)}</span>
                                                ${isMe ? `<span class="text-[9px] px-1.5 py-0.5 rounded bg-burgundy-800 text-white font-bold shrink-0">YOU</span>` : ""}
                                            </p>
                                            <p class="text-[10px] text-burgundy-600 truncate">
                                                ${escapeHtml(g.group || "Guest")} ${g.seatNote ? `&bull; ${escapeHtml(g.seatNote)}` : ""}
                                            </p>
                                        </div>
                                    </div>
                                    <span class="px-2.5 py-0.5 rounded-full ${isMe ? "bg-burgundy-800 text-white" : "bg-blush-100 text-burgundy-800"} text-[10px] font-bold shrink-0">
                                        ${pax} Pax
                                    </span>
                                </li>
                            `;
                        }).join("")}
                    </ul>`
            }
        </div>
    `;
    refreshIcons();
}

// =========================================================
// 4. TENTATIVE (SCHEDULE)
// =========================================================
function renderTentative() {
    const container = document.getElementById("tentative-timeline-list");
    container.innerHTML = weddingData.tentative.map((item) => `
        <div class="relative bg-burgundy-900/75 border border-blush-300/20 rounded-2xl p-4">
            <span class="absolute -left-[27px] top-5 w-3.5 h-3.5 rounded-full bg-blush-300 ring-4 ring-burgundy-800"></span>
            <span class="inline-block text-[11px] font-bold uppercase tracking-wider text-champagne-400 mb-0.5">
                ${escapeHtml(item.time)}
            </span>
            <h3 class="text-lg font-serif italic font-bold text-white">${escapeHtml(item.title)}</h3>
            ${item.desc ? `<p class="text-xs text-blush-200/85 mt-1 leading-relaxed">${escapeHtml(item.desc)}</p>` : ""}
        </div>
    `).join("");
}

// =========================================================
// 5. DIGITAL MENU
// =========================================================
function renderMenu() {
    const container = document.getElementById("menu-courses-container");
    const courseOrder = ["Appetizers", "Main Courses", "Desserts", "Beverages"];
    const grouped = {};

    weddingData.menu.forEach(item => {
        if (!grouped[item.course]) grouped[item.course] = [];
        grouped[item.course].push(item);
    });

    const allCourses = [...new Set([...courseOrder, ...Object.keys(grouped)])].filter(c => grouped[c]?.length);

    container.innerHTML = allCourses.map(course => `
        <div class="bg-burgundy-900/75 border border-blush-300/20 rounded-2xl p-4 space-y-3">
            <div class="border-b border-blush-300/20 pb-2 flex items-center justify-between">
                <h3 class="text-xl font-serif italic font-bold text-blush-200">${escapeHtml(course)}</h3>
                <i data-lucide="sparkles" class="w-3.5 h-3.5 text-champagne-400"></i>
            </div>
            <div class="space-y-2.5">
                ${grouped[course].map(dish => `
                    <div class="bg-burgundy-800/80 p-3 rounded-xl border border-blush-300/15">
                        <div class="flex items-start justify-between gap-2">
                            <h4 class="font-serif italic font-bold text-white text-base leading-snug">${escapeHtml(dish.name)}</h4>
                            <div class="flex flex-wrap gap-1 shrink-0">
                                ${(dish.tags || []).map(tag => `
                                    <span class="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-blush-300/20 text-blush-200">
                                        ${escapeHtml(tag)}
                                    </span>
                                `).join("")}
                            </div>
                        </div>
                        <p class="text-xs text-blush-200/80 mt-1 leading-relaxed">${escapeHtml(dish.desc)}</p>
                    </div>
                `).join("")}
            </div>
        </div>
    `).join("");
}

function renderAll() {
    renderHeader();
    renderGuestDirectory();
    renderFloorPlan();
    renderTentative();
    renderMenu();
    if (selectedGuestId) {
        selectGuest(selectedGuestId);
    }
    refreshIcons();
}

// =========================================================
// 6. BOOT
// =========================================================
function boot() {
    renderAll();
    initPhotos();
    initCloudSync();
}

if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", boot);
} else {
    boot();
}
