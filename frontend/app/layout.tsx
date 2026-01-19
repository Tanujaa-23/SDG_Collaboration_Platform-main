import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { UserProvider } from "@/lib/user-context";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SDG Collaboration Platform",
  description: "Impact through Collaboration. Connect, Share, and Achieve Sustainable Development Goals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <UserProvider>
          <Navbar />
          <main className="min-h-screen bg-slate-50">
            {children}
          </main>
        </UserProvider>
      </body>
    </html>
  );
}
