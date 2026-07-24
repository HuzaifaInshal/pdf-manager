# PDF Manager & Page Splitter 🗂️

A modern, high-performance **Next.js** application built for selecting, reordering, and extracting specific pages from PDF documents. Designed specifically to handle large PDF files (up to **600+ pages**) seamlessly in the browser without lagging or crashing memory.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-38bdf8?style=flat-square&logo=tailwindcss)
![pnpm](https://img.shields.io/badge/pnpm-v11-f69220?style=flat-square&logo=pnpm)
![Privacy](https://img.shields.io/badge/Privacy-100%25_Client--Side-emerald?style=flat-square)

---

## ✨ Features

- **⚡ Client-Side PDF Engine:** All PDF parsing, thumbnail rendering, and extraction occur strictly inside your browser using `pdf-lib` and `pdfjs-dist`. Your documents **never** leave your machine.
- **📄 600+ Page Scalability:** Utilizes `IntersectionObserver` lazy thumbnail rendering and offscreen canvas caching to load and scroll through large documents effortlessly.
- **🎯 Flexible Range Input Selector:** Type natural page selections like `1-15, 22, 30-45` or use quick presets (`Odd Pages`, `Even Pages`, `First 10`, `All`).
- **🔍 Full-Screen Page Zoom Viewer:** Inspect pages in high resolution before extracting. Navigate through pages using keyboard arrow keys (`Left`/`Right`) or `Esc` to exit.
- **🔄 Page Reordering & Removal:** Move pages left/right or remove unwanted pages directly from the grid before saving your new PDF.
- **📊 Realtime Export Progress:** Features a live extraction progress indicator with percentage feedback and a celebratory completion state.
- **🎨 Midnight Sapphire Design Aesthetic:** Modern UI featuring glassmorphism cards, ambient lighting accents, and light/dark theme toggles.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 16 (App Router)](https://nextjs.org/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **PDF Processing:** [`pdf-lib`](https://pdf-lib.js.org/) & [`pdfjs-dist`](https://mozilla.github.io/pdf.js/)
- **Icons:** [Lucide Icons](https://lucide.dev/)
- **Package Manager:** [`pnpm`](https://pnpm.io/)

---

## 🚀 Getting Started

### Prerequisites

Ensure you have Node.js (v20+) and `pnpm` installed:

```bash
npm install -g pnpm
```

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/HuzaifaInshal/pdf-manager.git
   cd pdf-manager
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Run the development server:
   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx         # App layout with typography & SEO metadata
│   ├── page.tsx           # Main workspace view
│   └── globals.css        # Tailwind v4 theme setup & glassmorphism utilities
├── components/
│   ├── common/
│   │   ├── Header.tsx     # Navigation header & theme mode toggle
│   │   ├── Footer.tsx     # Security & privacy badge footer
│   │   └── ProgressBar.tsx# Visual export progress indicator
│   └── pdf/
│       ├── Dropzone.tsx       # Drag-and-drop file uploader
│       ├── FileMetaCard.tsx   # PDF file details & metadata display
│       ├── RangeSelector.tsx  # Page range input parser
│       ├── SelectionToolbar.tsx# Batch actions (Select All, Odds, Evens, Export)
│       ├── PageGrid.tsx       # Lazy-loaded thumbnail grid
│       ├── PageCard.tsx       # Single page preview card & controls
│       └── PageZoomModal.tsx  # High-res fullscreen zoom viewer
├── hooks/
│   ├── usePdfDocument.ts   # Document buffer & page metadata state
│   ├── usePdfThumbnails.ts # Offscreen thumbnail rendering queue
│   ├── usePageSelection.ts  # Page selection & order state
│   └── usePdfExport.ts     # Client-side page extraction hook
├── lib/
│   ├── pdf-utils.ts        # pdf-lib helpers & Blob generator
│   ├── range-parser.ts     # Range string parsing & formatting
│   └── pdfjs-worker-config.ts # Worker initialization & canvas renderer
└── types/
    └── pdf.ts             # TypeScript interface definitions
```

---

## 🧪 Building for Production

To create an optimized production build:

```bash
pnpm build
```

To start the production server:

```bash
pnpm start
```

---

## 🔒 Security & Privacy

This application processes all files locally using WebAssembly and HTML5 Canvas APIs. No file data or document contents are ever transmitted over the network or stored on remote servers.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
