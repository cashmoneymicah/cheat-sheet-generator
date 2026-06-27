# Cheat Sheet Generator

A web app for creating optimized, print-ready cheat sheets from Markdown or plain text — customize the layout and print directly to PDF.

## What This Is

Paste your notes, pick your paper size and column count, adjust font size and density, and hit print. The live preview shows exactly what will come out. Designed for exam prep, reference cards, and anything else you want to fit a lot of information onto one page.

## Features

- **Markdown support** — headings, bold, italic, code blocks, bullet lists
- **File import** — paste text or upload `.txt`, `.md`, or `.docx` files
- **Paper sizes** — Letter, A4, Legal, A5
- **Orientation** — Portrait or Landscape
- **Columns** — 1 to 4
- **Font sizes** — 5pt to 12pt
- **Font families** — Sans, Serif, Mono
- **Density** — Normal, Compact, Ultra-compact
- **Live preview** — see changes instantly
- **Capacity indicator** — shows how much content fits on the page
- **Print-ready** — optimized for browser print to PDF

## Getting Started

Requires Node.js 18+.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Usage

1. Paste text or upload a file (`.txt`, `.md`, `.docx`)
2. Format content with Markdown
3. Adjust layout settings (paper, columns, font, density)
4. Check the live preview
5. Click **Print / Save as PDF**

## Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Mammoth (DOCX parsing)

## License

MIT
