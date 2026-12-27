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

// Eagle Lake: the small section labels on the intro and coming-soon pages.
const eagleLake = localFont({
  src: "./fonts/eagle-lake/EagleLake-Regular.ttf",
  weight: "400",
  variable: "--font-eagle",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RoomCove: your room, reimagined",
  description:
    "Upload a photo of your room, share your ideas and set a budget. See your own room redesigned, with a costed plan to make it real.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${baumans.variable} ${eagleLake.variable}`}
      data-scroll-behavior="smooth"
    >
      <body><SiteBackground />{children}</body>
    </html>
  );
}
