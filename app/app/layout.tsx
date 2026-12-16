import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Abel, IM_Fell_English } from "next/font/google";

const storyBody = IM_Fell_English({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-story-body",
  display: "swap",
});

const abel = Abel({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-abel",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Para el amor de mi vida",
  description: "Navidad o un cumpleaños.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Edu+VIC+WA+NT+Hand:wght@400..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${storyBody.variable} ${abel.variable}`}>{children}</body>
    </html>
  );
}
