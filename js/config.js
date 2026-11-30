// =========================================================
// PHOTO SHARING CONFIGURATION
// =========================================================
// 1. Deploy apps-script/Code.gs as a Web App (see README.md).
// 2. Paste the Web App URL (ends with /exec) below.
// =========================================================

export const PHOTO_CONFIG = {
    // e.g. "https://script.google.com/macros/s/AKfycbxM63FAPvmVzO-aloBji3qyhgF5Yr6ZzDWa-L2-ZKvGUE-GJHt28J9wr4_2H7G41w4U/exec"
    APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxM63FAPvmVzO-aloBji3qyhgF5Yr6ZzDWa-L2-ZKvGUE-GJHt28J9wr4_2H7G41w4U/exec",

    // Set to true if you set UPLOAD_KEY in Code.gs (guests must type the event code)
    REQUIRE_EVENT_CODE: false,

    // How often the gallery checks Drive for new photos from other guests
    POLL_INTERVAL_MS: 15000,

    // Photos are resized on the phone before upload (faster on venue Wi-Fi)
    MAX_DIMENSION: 1600,
    JPEG_QUALITY: 0.82,

    // Max photos a guest can pick per upload batch
    MAX_FILES_PER_UPLOAD: 10
};
