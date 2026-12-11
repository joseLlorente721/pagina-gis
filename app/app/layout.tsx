import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Almendra, IM_Fell_English } from "next/font/google";

const storyTitle = Almendra({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-story-title",
  display: "swap",
});

const storyBody = IM_Fell_English({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-story-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Para el amor de mi vida",
  description: "Navidad o un cumpleaños.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className={`${storyTitle.variable} ${storyBody.variable}`}>{children}</body>
    </html>
  );
}
