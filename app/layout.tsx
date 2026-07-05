import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { EVENT } from "@/lib/event-config";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: `${EVENT.name} ${EVENT.edition} — ${EVENT.tagline} | ${EVENT.organizer}`,
    template: `%s | ${EVENT.name}`,
  },
  description: EVENT.subtitle,
  keywords: ["hackathon", "BYTE", "ByteBraniacs", "college hackathon", "coding competition", "innovation"],
  openGraph: {
    title: `${EVENT.name} ${EVENT.edition} — ${EVENT.tagline}`,
    description: EVENT.subtitle,
    type: "website",
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
};

export const viewport: Viewport = {
  themeColor: "#06100c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable} ${mono.variable} dark`} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-slate-200 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
