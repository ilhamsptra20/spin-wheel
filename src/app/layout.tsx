import type { Metadata } from "next";
import "./globals.css";

// Metadata halaman.
export const metadata: Metadata = {
  title: "Spin Wheel",
  description:
    "Spin wheel menggunakan Next.js dan Canvas API.",
};

// Layout utama aplikasi.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}