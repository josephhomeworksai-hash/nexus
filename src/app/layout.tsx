import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Overlays } from "@/components/shell";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "My Portfolio of People — the personal CRM for students and young professionals",
  description:
    "A networking tracker for business students and young professionals. Remember everyone you meet, how you met and what you talked about — and find them in seconds.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <StoreProvider>
          {children}
          <Overlays />
        </StoreProvider>
      </body>
    </html>
  );
}
