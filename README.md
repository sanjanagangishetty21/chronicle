# Chronicle Publishing Platform & Author Workspace

Welcome to **Chronicle**, a premium, interactive publishing platform and authoring workspace. Built with a fully vanilla front-end stack (HTML, CSS, JavaScript) and optimized for performance, responsiveness, and clean typography, Chronicle adopts an **Editorial Minimalist** design aesthetic (slate-dark/cream-light theme switchers with warm gold accents).

---

## 🚀 Key Modules & Features

### 1. Interactive Article Catalog (`index.html`)
* **Search & Filters:** Real-time text search and category tag pills (Tech, Future, Design, Coding).
* **Layout Switcher:** Instantly toggle between Grid and List layouts with persistence.
* **Persistent Likes:** Click to like articles; counts increment with custom animations and persist in local storage.
* **Discussion Overlays:** Detailed article modals rendering body HTML alongside an interactive reader comment section.

### 2. Side-by-Side Writer Composer (`composer.html`)
* **Dual-Split Editor:** Form inputs on the left; live formatted HTML preview on the right.
* **Live Statistics:** Character counts, word counts, and average read-time estimators update as you type.
* **Debounced Auto-Save:** Draft progress is auto-saved to client local storage at a 1.2s idle delay.
* **Instant Publisher:** Submitting the form publishes the article directly, prepending it to the homepage feed in real time.

### 3. Author Analytics Dashboard (`dashboard.html`)
* **Workspace Metrics:** Tracks published article count, aggregate likes index, average likes per article, and checked outline ratios.
* **Interactive SVG Charts:** Dynamically plots page view statistics over the last six months with smooth bezier paths, gradients, and interactive hover tooltips.
* **Content Outlines Checklist:** Add outlines, toggle checkmarks (syncing completion metrics), and purge completed tasks.
* **Article Publishing Logs:** Tracks each publication's metadata (unique ID, date, category, title, likes, comments).

### 4. Subscriber Hub & AI Assistant (`subscribe.html`)
* **Form Validation:** Validates subscriber names and email coordinates with instant visual cues and toast notifications.
* **Simulated AI Editorial Assistant:** Built-in chat interface with typing indicators. Responds to keywords:
  * `schedule` / `when` / `publish` -> CADENCE updates.
  * `sponsor` / `ads` / `partner` -> PARTNERSHIP options and media contact.
  * `code` / `guides` / `github` -> DEVELOPER repository links.
  * `guest` / `write` / `submit` -> ABSTRACT submission guidelines.

---

## 🛠️ Build Pipeline & Optimization

Chronicle includes a build compiler script (`build.js`) configured under `npm run build`:
* **JS Minification:** Compiles and minifies script assets using `terser`.
* **CSS Bundling:** Merges global variables with page-specific layouts and minifies using `clean-css`.
* **HTML Compiling:** Strips comments, collapses empty lines, and redirects style/script headers to point to their minified bundles.
* **Destination Output:** Clears and populates a deployment-ready `./dist` folder.

---

## 📁 File Structure

```text
TASK 5/
│
├── build.js            # Build script compiler
├── package.json        # Dependencies & package scripts
├── README.md           # Documentation
│
├── index.html          # Feed Hub homepage
├── composer.html       # Split-screen writer composer
├── dashboard.html      # Analytics dashboard
├── subscribe.html      # Subscription & chatbot hub
│
├── css/
│   ├── main.css        # Global CSS variables, theme resets, navbar/footer
│   ├── blog.css        # Article cards, modal detail layers, comment blocks
│   ├── composer.css    # Composer editor rows and live preview styles
│   └── dashboard.css   # SVG chart grids, metrics cards, checklist layouts
│
├── js/
│   ├── main.js         # Theme switches & observation reveals
│   ├── blog.js         # Articles database, filters, likes & comments logic
│   ├── composer.js     # Counters, auto-saves, and publisher pushes
│   ├── dashboard.js    # Metric aggregations, interactive SVG charts, checklist
│   └── subscribe.js    # Subscriber verification & editorial assistant chatbot
│
└── dist/               # Deployment-ready bundle directory (created on build)
```

---

## 💻 Getting Started

### Local Development

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Run Build Pipeline:**
   ```bash
   npm run build
   ```

3. **Start Development Server:**
   ```bash
   npm run serve
   ```
   Open [http://localhost:8080](http://localhost:8080) to run the application from `./dist`.

---

## 💾 Client Storage Telemetry Maps
Chronicle utilizes the following `localStorage` keys for local data storage:
* `chronicle_articles`: Tracks the main article catalog array.
* `chronicle_user_likes`: Key-value map of articles liked by the current user.
* `chronicle_draft`: Temporary auto-save buffer of composer drafts.
* `chronicle_tickets`: Outline task items array.
* `chronicle_subscriber`: Object storing newsletter subscriber records.
