import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import BackgroundMusic from "../components/BackgroundMusic";

export const metadata: Metadata = {
  title: "Para el amor de mi vida",
  description: "Navidad o un cumpleaños.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        {children}
        <BackgroundMusic />
      </body>
    </html>
  );
}
