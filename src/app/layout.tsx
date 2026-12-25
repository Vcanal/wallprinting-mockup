import type { Metadata } from "next";
import { Bebas_Neue, Cormorant_Garamond, Fraunces, Outfit, Permanent_Marker } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-elegant",
});

const bebas = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-poster",
});

const marker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-marker",
});

export const metadata: Metadata = {
  title: "Wall Printer Digital Mockup Studio",
  description:
    "Snap a blank wall, preview a custom mural, and request a free measurement for commercial wall printing in Boston.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${outfit.variable} ${fraunces.variable} ${cormorant.variable} ${bebas.variable} ${marker.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
