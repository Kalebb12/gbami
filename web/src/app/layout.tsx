import type { Metadata, Viewport } from "next";
import { Archivo, Atkinson_Hyperlegible } from "next/font/google";
import RegisterSW from "@/components/RegisterSW";
import "./globals.css";

// Atkinson Hyperlegible: designed for low-vision legibility.
const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
});

// Archivo, condensed + heavy: display type in the spirit of painted danfo lettering.
const archivo = Archivo({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Gbàmí: we help the stranger help you",
  description: "Emergency companion on the lock screen. Prototype for the AI in Nigeria × Flutterwave AI Startup Challenge 2026.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Gbàmí", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0e1116",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${atkinson.variable} ${archivo.variable} h-full antialiased`}>
      <body className="h-full">
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
