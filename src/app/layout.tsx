import type { Metadata } from "next";
import { Gowun_Batang, IBM_Plex_Sans_KR } from "next/font/google";
import "./globals.css";
import StoreHydrator from "@/components/StoreHydrator";
import ElementalBackground from "@/components/ElementalBackground";

const displaySerif = Gowun_Batang({
  variable: "--font-display-serif",
  weight: ["400", "700"],
  subsets: ["latin"],
  preload: false,
});

const ui = IBM_Plex_Sans_KR({
  variable: "--font-ui",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "Splendor: Elemental Masters",
  description: "원소의 마스터가 되어 겨루는 2인용 로컬 보드게임",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${displaySerif.variable} ${ui.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <ElementalBackground />
        <StoreHydrator>{children}</StoreHydrator>
      </body>
    </html>
  );
}
