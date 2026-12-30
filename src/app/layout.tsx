import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chá de Casa Nova Ana Lucia| Lista de Presentes",
  description:
    "Escolha seu presente para o nosso Chá de Casa Nova e celebre esse novo lar conosco.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-[#FAF9F6] text-[#2D2A26] antialiased selection:bg-[#5B7065]/20 selection:text-[#2D2A26]">
        {children}
        <Toaster
          position="top-center"
          richColors
          toastOptions={{
            className: "rounded-xl border border-[#E6DFD5]",
          }}
        />
      </body>
    </html>
  );
}
