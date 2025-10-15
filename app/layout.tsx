import type { Metadata } from "next";
import "./globals.css";
import { ClientProviders } from "@/components/ClientProviders";

export const metadata: Metadata = {
  title: "MonFlip - Coinflip Game on Monad",
  description: "The coolest coinflip game on Monad Testnet!",
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/heads.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-arial">
        <ClientProviders>
          {children}
        </ClientProviders>
      </body>
    </html>
  );
}

