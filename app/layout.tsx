import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "D.U.G Press — Admin CMS",
  description: "Panel manajemen konten, katalog, artikel, media, dan SEO untuk D.U.G Press.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
