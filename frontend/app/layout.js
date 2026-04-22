import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Aero Inventory | Distributed Systems",
  description: "A highly resilient, distributed inventory system.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark antialiased`}>
      <body className="min-h-screen flex flex-col bg-slate-950 text-slate-50">
        <nav className="sticky top-0 z-50 w-full backdrop-blur-xl bg-slate-950/80 border-b border-slate-800">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <span className="font-bold text-white tracking-tighter">A</span>
              </div>
              <span className="font-semibold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400">
                Aero Inventory
              </span>
            </Link>
            <div className="flex space-x-6 text-sm font-medium">
              <Link href="/" className="text-slate-400 hover:text-white transition-colors">Shop</Link>
              <Link href="/admin" className="text-slate-400 hover:text-white transition-colors">Dashboard</Link>
              <Link href="/logs" className="text-slate-400 hover:text-white transition-colors">Logs</Link>
            </div>
          </div>
        </nav>
        <main className="flex-grow container mx-auto px-4 py-8 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-64 bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
          {children}
        </main>
      </body>
    </html>
  );
}
