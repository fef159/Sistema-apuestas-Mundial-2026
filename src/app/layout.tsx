import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mundial Predictivo",
  description: "App educativa para pronosticar partidos del Mundial y acumular puntos por precision."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
