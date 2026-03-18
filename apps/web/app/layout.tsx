// apps/web/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal Imobiliário",
  description: "Imóveis de alto padrão em São Paulo",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <main className="page-container">
          {children}
        </main>
      </body>
    </html>
  );
}
