import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteBackground } from "@/components/SiteBackground";

// A smaller copy of brand/fonts/inter: Latin and Latin Extended, weights 400 to 600.
const inter = localFont({
  src: "./fonts/inter/Inter-Latin.woff2",
  weight: "400 600",
  variable: "--font-inter",
  display: "swap",
});

const baumans = localFont({
  src: "./fonts/baumans/Baumans-Regular.ttf",
  weight: "400",
  variable: "--font-baumans",
  display: "swap",
});

// Eagle Lake (./fonts/eagle-lake) is the wordmark font. The header uses the
// outlined logo file instead of live text, so the font is not loaded here.

export const metadata: Metadata = {
  title: "RoomCove: your room, reimagined",
  description:
    "Upload a photo of your room, share your ideas and set a budget. See your own room redesigned, with a costed plan to make it real.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${baumans.variable}`}
      data-scroll-behavior="smooth"
    >
      <body><SiteBackground />{children}</body>
    </html>
  );
}
