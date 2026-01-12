import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL('https://cheatsheet.milanmuriithi.com'),
  title: "Cheat Sheet Generator",
  description: "Create optimized, print-ready cheat sheets. Paste notes, customize layout, and print to PDF.",
  keywords: ["cheat sheet", "study guide", "print", "PDF", "notes", "markdown"],
  authors: [{ name: "Milan Muriithi" }],
  creator: "Milan Muriithi",
  openGraph: {
    title: "Cheat Sheet Generator",
    description: "Create optimized, print-ready cheat sheets in seconds",
    type: "website",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Cheat Sheet Generator - Create print-ready cheat sheets",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cheat Sheet Generator",
    description: "Create optimized, print-ready cheat sheets in seconds",
    images: ["/og-image.svg"],
    creator: "@MilanMuriithi1",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-100 min-h-screen">{children}</body>
    </html>
  );
}
