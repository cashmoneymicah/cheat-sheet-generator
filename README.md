# Cheat Sheet Generator

A web application for creating optimized, print-ready cheat sheets. Paste your notes, customize the layout, and print directly to PDF.

## Features

- **Markdown Support**: Format with headings, bold, italic, code blocks, and lists
- **File Import**: Upload `.txt`, `.md`, or `.docx` files
- **Customizable Layout**:
  - Paper sizes: Letter, A4, Legal, A5
  - Orientation: Portrait or Landscape
  - 1-4 columns
  - Font sizes: 5-12pt
  - Font families: Sans, Serif, Mono
  - Density: Normal, Compact, Ultra-compact
- **Live Preview**: See changes instantly
- **Print-Ready**: Optimized for browser print to PDF
- **Capacity Indicator**: Shows how much content fits on the page

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd cheat-sheet-generator

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Usage

1. **Add Content**: Paste text or upload a file (.txt, .md, .docx)
2. **Format**: Use Markdown syntax for headings, lists, bold, etc.
3. **Customize**: Adjust paper size, columns, font, and density
4. **Preview**: See real-time preview of your cheat sheet
5. **Print**: Click "Print / Save as PDF" to save

### Markdown Syntax

```markdown
# Heading 1
## Heading 2
### Heading 3

- Bullet point
- Another point

**bold text**
*italic text*
`inline code`

```code block```
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **File Parsing**: Mammoth (DOCX), PDF.js (PDF)

## Project Structure

```
├── app/
│   ├── layout.tsx      # Root layout with metadata
│   ├── page.tsx        # Main application page
│   ├── globals.css     # Global styles
│   └── error.tsx       # Error boundary
├── components/
│   ├── CheatSheetPreview.tsx  # Print preview component
│   └── PrintButton.tsx        # Print trigger
├── lib/
│   ├── markdownParser.ts      # Markdown to HTML
│   ├── layoutEngine.ts        # Layout calculations
│   ├── fileParser.ts          # File import handling
│   └── constants.ts           # Paper sizes, margins
├── types/
│   └── index.ts               # TypeScript types
└── public/
    ├── favicon.ico
    └── robots.txt
```

## License

MIT
