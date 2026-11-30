// Shared helpers

export function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

export function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons();
    }
}

export function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const styles = {
        info: "bg-blush-50 text-burgundy-950 border-blush-300",
        success: "bg-blush-50 text-burgundy-950 border-champagne-500",
        error: "bg-burgundy-950 text-blush-50 border-blush-400"
    };
    const icon = { info: "info", success: "check-circle-2", error: "alert-triangle" }[type] || "info";
    const el = document.createElement("div");
    el.className = `toast-in pointer-events-auto px-4 py-3 rounded-xl border shadow-xl text-xs font-medium flex items-center gap-2 ${styles[type] || styles.info}`;
    el.innerHTML = `<i data-lucide="${icon}" class="w-4 h-4 shrink-0"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(el);
    refreshIcons();
    setTimeout(() => {
        el.style.transition = "opacity 0.3s";
        el.style.opacity = "0";
        setTimeout(() => el.remove(), 300);
    }, 3200);
}

export function safeStorageGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
}

export function safeStorageSet(key, value) {
    try { localStorage.setItem(key, value); } catch { /* ignore */ }
}
