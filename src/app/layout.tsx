import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chá de Casa Nova | Site em andamento",
  description: "Estamos preparando nosso cantinho especial para o Chá de Casa Nova.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased selection:bg-[#c86d51]/20 selection:text-[#2d2a26]">
        {children}
      </body>
    </html>
  );
}
