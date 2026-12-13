import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Abdullah Emad · Photoshop Portfolio",
  description:
    "An interactive Photoshop-style portfolio for Abdullah Emad — Graphic Designer & PharmD Student from Egypt. Pan, zoom, paint, and type right on the canvas.",
  keywords: [
    "Abdullah Emad",
    "Graphic Designer",
    "Egypt",
    "Photoshop Portfolio",
    "PHAI",
    "Branding",
    "PharmD",
  ],
  authors: [{ name: "Abdullah Emad" }],
  openGraph: {
    title: "Abdullah Emad · Photoshop Portfolio",
    description:
      "An interactive Photoshop-style portfolio. Pan, zoom, paint, and type right on the canvas.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abdullah Emad · Photoshop Portfolio",
    description:
      "An interactive Photoshop-style portfolio. Pan, zoom, paint, and type right on the canvas.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
