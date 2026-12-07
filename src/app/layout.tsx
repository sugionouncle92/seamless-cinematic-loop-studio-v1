import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SEAMLESS CINEMATIC LOOP STUDIO V1.0",
  description:
    "Platform Rekayasa Prompt Video Sinematik AI & Seamless Loop Lingkungan Berbasis Fisika",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark h-full antialiased">
      <body className="min-h-full bg-[#0b0d11] text-zinc-100 font-sans selection:bg-amber-500/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
