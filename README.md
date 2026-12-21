# 📄 ATSScan AI — Smart Resume Analyzer, Company Resume Tailoring & Interview Prep Engine

**ATSScan AI** is a client-side Applicant Tracking System (ATS) resume optimization, company-tailoring, and interview preparation platform built with pure **HTML5, CSS3, and Vanilla JavaScript**. It evaluates resumes against job descriptions, computes deterministic compatibility scores, builds company-specific tailored resume blueprints, generates gap-based interview cross-questions, and visualizes skill alignment in 3D and radar views.

All file parsing and analysis runs **100% locally in the browser** — no resume text or personal details are transmitted to external servers.

---

## ✨ Key Features

### 1. 🎨 Modern SaaS Interface & 3D Visualizations
- **Premium Palette & 3D Preview:** Deep navy, indigo, and violet design with a 3D floating laser resume scanner preview and soft elevation shadows.
- **Light & Dark Mode:** Smooth theme switcher with preference persistence in `localStorage`.
- **Interactive 3D Skill Galaxy:** HTML5 Canvas 3D Fibonacci-sphere orbit showing matched vs. missing skills with drag-to-rotate, scroll-to-zoom, hover tooltips, and filter controls.
- **5-Axis Competency Radar:** SVG radar chart and metric breakdown across *Tech Stack*, *Cloud & Tools*, *Domain Fit*, *Structure*, and *Impact*.

### 2. 📂 Flexible Document Input & Presets
- **Dual Resume Modes:**
  - **📁 Upload File:** Drag-and-drop or browse for **PDF**, **DOCX**, and **TXT** files (up to 10MB) with collapsible text preview.
  - **✍️ Paste Text:** Clean textarea with live character and word counters.
- **25 Pre-Loaded Sample Roles & Companies:**
  - **🏢 11 Top IT & Tech Companies:** TCS, Infosys, Wipro, Accenture, Cognizant, HCLTech, Google, Microsoft, Amazon, Flipkart, and Zoho.
  - **💻 14 IT Sector Roles:** Full Stack, Frontend, Backend, Java Full Stack, Python Backend, DevOps & Cloud, Data Science / AI & ML, Data Analyst, QA Automation, Cybersecurity, Mobile, UI/UX, System Admin, and Product Manager.

### 3. 🧠 Deterministic ATS Scoring, X-Ray & Simulator
- **Animated Circular Score Gauge & Waterfall Breakdown:** Transparent point breakdown across keyword alignment (50 pts), skills presence (25 pts), section completeness (15 pts), and action verbs/metrics (10 pts).
- **ATS X-Ray Resume Highlighter:** Highlights matched JD keywords, high-impact action verbs, and quantifiable metrics directly inside your resume text.
- **Interactive "What-If" Score Simulator & STAR Bullet Builder:** Click missing skill chips to generate tailored STAR-method bullet points, insert them into an editable sandbox, and watch your ATS score update live.
- **Best-Fit IT & Tech Company Leaderboard:** Ranks your resume simultaneously across all 11 pre-loaded IT & Tech company job descriptions with an interactive comparison bar chart.

### 4. 🛠️ Auto-Tailored Company Resume & Gap Blueprint
- **1-Click Company Switcher:** Switch between HCLTech, TCS, Infosys, Wipro, Google, Microsoft, Amazon, Flipkart, Zoho, and more to instantly build a role-aligned resume draft from your existing profile.
- **Missing Skill Gap Blueprint:** Lists exact missing technical/tool competencies required for the chosen company alongside the **Before → After ATS score lift**.
- **Highlighted Upgrades vs. Clean Final View:** Clearly distinguishes your original resume content from added company-specific keyword upgrades and STAR bullets.
- **Instant Export:** Copy clean resume text, download `.txt`, download MS Word-ready `.doc`, or load directly into the live What-If Simulator.

### 5. 🎯 Gap-Based Mock Interview & Cross-Question Generator
- **Skill Gap Trap Questions:** Role- and skill-specific technical defense questions for missing JD requirements, paired with interviewer rationale and answer strategies.
- **Resume Claim Audit:** Quotes actual metric-backed lines from your resume to ask verification, debugging, and 10x scalability cross-questions.
- **Role & Viva Readiness:** End-to-end project architecture and 30-day onboarding screen questions with category filters (`All`, `Skill Gaps`, `Resume Claims`, `Role & Viva`), **Mark Practiced** progress tracking, and 1-click **Copy Prep Kit**.

### 6. 🚀 Practical Productivity & Privacy Tools
- **🖨️ PDF / Print Export:** Executive printable report styling via `@media print`.
- **💾 Local Scan History:** Saves summary scan history in `localStorage` with individual delete and clear-all controls.
- **🔒 100% Client-Side Privacy:** Zero backend dependencies or external data storage.

---

## 🛠️ Technology Stack

- **HTML5 & CSS3:** Semantic layout, CSS custom properties for light/dark themes, responsive grid/flexbox, and print styles.
- **Vanilla JavaScript (ES6+):** Client-side tokenization, keyword taxonomy matching, 3D Canvas projection, SVG radar rendering, resume section parsing, `.doc`/`.txt` blob generation, and DOM state management.
- **PDF.js (CDN):** Client-side PDF text extraction.
- **Mammoth.js (CDN):** Client-side Word (`.docx`) text extraction.
- **live-server & Node.js:** Local dev server and automated black-box/engine test suite (`tests.js`).

---

## 📐 Scoring Formula & Transparency

ATSScan AI calculates compatibility using a transparent, multi-factor deterministic formula:

$$\text{ATS Score} = \left(\frac{\text{Matched Keywords}}{\text{Total Job Keywords}} \times 50\right) + \left(\text{Skills Match Ratio} \times 25\right) + \left(\frac{\text{Section Score}}{100} \times 15\right) + \text{Impact Score (up to 10)}$$

> *Disclaimer:* ATSScan AI is an educational and analytical tool designed to optimize resume keyword alignment, structure, and interview readiness. Real corporate Applicant Tracking Systems (e.g., Workday, Greenhouse, Taleo) employ varied proprietary parsing filters, and hiring managers evaluate candidates subjectively. This tool does not guarantee job placement.

---

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed.

### Installation & Launch
```bash
# 1. Clone repository
git clone https://github.com/AKASH4YOU/ats-checker-.git
cd ats-checker-

# 2. Install dependencies
npm install

# 3. Start local server
npm start
```

The application will launch automatically at `http://127.0.0.1:8080`.

### Running Automated Tests
```bash
node tests.js
```

---

## 📄 License
This project is licensed under the [ISC License](LICENSE).
