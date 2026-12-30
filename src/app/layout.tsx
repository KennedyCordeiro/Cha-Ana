import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chá de Casa Nova Ana Lucia| Lista de Presentes",
  description:
    "Escolha seu presente para o nosso Chá de Casa Nova e celebre esse novo lar conosco.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.png", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
  },
  manifest: "/site.webmanifest",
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
