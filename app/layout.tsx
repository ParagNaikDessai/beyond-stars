import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

const brace = localFont({
  src: "../public/fonts/Brace.otf",
  variable: "--font-brace",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Solar System — Beyond Stars",
  description: "An immersive cinematic journey through our solar system. Explore the planets, their atmospheres, and the beauty of deep space.",
  keywords: ["solar system", "planets", "space", "3D", "interactive", "earth", "mars", "jupiter"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${montserrat.variable} ${brace.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
