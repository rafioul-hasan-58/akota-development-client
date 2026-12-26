import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const siliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-siliguri",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Akota Development Group — Savings · Investment · Development",
  description:
    "Member portal and overview for Akota Development Group (একতা ডেভেলপমেন্ট গ্রুপ). Shareholders deposit monthly and invest together for sustainable collective growth.",
};

export const viewport: Viewport = {
  themeColor: "#0ea5e9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${siliguri.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col text-[#0b2447] selection:bg-sky-200 selection:text-[#07286d]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
