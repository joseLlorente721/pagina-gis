import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Abel, Edu_VIC_WA_NT_Hand, IM_Fell_English } from "next/font/google";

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

const hand = Edu_VIC_WA_NT_Hand({
  subsets: ["latin"],
  variable: "--font-hand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Para el amor de mi vida",
  description: "Navidad o un cumpleaños.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className={`${storyBody.variable} ${abel.variable} ${hand.variable}`}>{children}</body>
    </html>
  );
}
