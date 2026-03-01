import type { Metadata } from "next";
import { Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";

const notoNastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-noto-nastaliq",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "AI Urdu Video Dubbing",
  description: "Automatically translate and dub YouTube, Facebook, TikTok, and Instagram videos into Urdu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ur" dir="rtl">
      <body
        className={`${notoNastaliq.variable} min-h-screen antialiased bg-gray-50 text-gray-900 dark:bg-slate-950 dark:text-gray-100 flex flex-col`}
      >
        <header className="w-full bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 p-4 sticky top-0 z-50 glass-panel">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <h1 className="text-2xl font-bold gradient-text tracking-tight">AI Urdu Dub</h1>
            <nav className="hidden sm:flex space-x-6 space-x-reverse font-medium text-sm">
              <a href="#" className="hover:text-emerald-500 transition-colors">صرفہ اول</a>
              <a href="#" className="hover:text-emerald-500 transition-colors">تاریخچہ</a>
              <a href="#" className="hover:text-emerald-500 transition-colors">ترتیبات</a>
            </nav>
          </div>
        </header>

        <main className="flex-1 w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center">
          {children}
        </main>

        <footer className="w-full text-center p-6 text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-slate-800 mt-auto">
          © {new Date().getFullYear()} AI Urdu Video Dubbing. جملہ حقوق محفوظ ہیں۔
        </footer>
      </body>
    </html>
  );
}
