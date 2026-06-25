import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "StemMotion — Audiovisual Systems Editor",
  description:
    "Map audio stems to visual effects and interaction. StemMotion turns sound into a control system for image and motion.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.className} bg-surface text-white antialiased h-full overflow-hidden`}
      >
        {children}
      </body>
    </html>
  );
}
