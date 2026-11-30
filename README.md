# Wedding Seat Planner & Event Companion

Michael Calvin & Raja Shahirah · 05 December 2026 · Ballroom 2–3

## Project structure

```
wedding-app/
├── index.html              ← page layout (5 tabs: Seat, Floor Plan, Tentative, Menu, Photo)
├── css/
│   └── styles.css          ← custom styles
├── js/
│   ├── tailwind.config.js  ← colour theme
│   ├── config.js           ← ⚙️ Photo settings (paste your Apps Script URL here)
│   ├── data.js             ← guests, tables, schedule, menu
│   ├── utils.js            ← shared helpers (toast, escapeHtml…)
│   ├── app.js              ← seat finder, floor plan, schedule, menu, tabs
│   └── photos.js           ← Photo tab: upload, live gallery, lightbox
└── apps-script/
    └── Code.gs             ← Google Drive backend (runs on your Google account)
```

## How photo sharing works

1. A guest picks or takes a photo. The phone resizes it to 1600 px so it uploads quickly on venue Wi-Fi.
2. The photo is sent to your **Google Apps Script web app**, which saves it into a folder in **your Google Drive**, together with the guest's name and caption.
3. Every phone that has the Photo tab open checks the folder every 15 seconds, so new photos appear for all guests on any device.
4. After the wedding, all the photos are in one Drive folder ready to download.

Guests don't need a Google account.

---

## Setup (about 10 minutes)

### Step 1: Create the Google Drive backend
1. Go to **https://script.google.com** and sign in with the Google account whose Drive should hold the photos.
2. Click **New project** and rename it to *Wedding Moments*.
3. Delete the sample code and paste in everything from `apps-script/Code.gs`.
4. *(Optional)* To require an event code, set `UPLOAD_KEY = 'MS2026'` (or any code you like).
5. Click **Save**. In the function dropdown, choose **setup**, then click **Run**.
   - Google will ask for permission. Click **Review permissions**, choose your account, then **Advanced → Go to Wedding Moments (unsafe) → Allow**. The "unsafe" warning appears because the script is your own and hasn't been reviewed by Google.
   - Open **Execution log** to find the link to your new Drive folder, *"Wedding Moments – Michael & Raja Shahirah"*.

### Step 2: Deploy it as a web app
1. Click **Deploy → New deployment**, open the ⚙️ icon and choose **Web app**.
2. Set **Execute as: Me** and **Who has access: Anyone**.
3. Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).

### Step 3: Connect the website
Open `js/config.js` and paste the URL:
```js
APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycb..../exec",
```
If you set an `UPLOAD_KEY`, also set `REQUIRE_EVENT_CODE: true`.

### Step 4: Host the site
The app uses JavaScript modules, so double-clicking `index.html` won't work. It has to be served from a web address. Free options:
- **Netlify Drop**: drag the `wedding-app` folder onto https://app.netlify.com/drop
- **GitHub Pages**: push the folder to a repo, then go to Settings → Pages
- **To test locally**: run `npx serve wedding-app` or `python3 -m http.server` inside the folder

Turn the final link into a QR code for the table cards.

---

## Notes & troubleshooting

- **Photos don't display (only names show):** open the Drive folder, click **Share**, and set *General access* to **Anyone with the link: Viewer**. Some Google Workspace (work or school) accounts block this. A personal @gmail.com account works best.
- **After editing Code.gs:** go to **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. The URL stays the same.
- **Removing an unwanted photo:** delete it from the Drive folder. It disappears from the app within about 15 seconds.
- **Limits:** a free Google account allows roughly 20,000 script runs a day, which is plenty for one event. Each photo is about 300–600 KB after resizing.
- **iPhone HEIC photos** are converted to JPEG automatically in Safari.
