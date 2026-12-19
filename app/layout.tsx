import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "web-pages — artefatos",
  description: "Índice dos artefatos publicados neste site.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <main className="container">{children}</main>
        <footer className="container footer">
          <span>web-pages</span>
          <span>Next.js estático · Cloudflare Pages</span>
        </footer>
      </body>
    </html>
  );
}
