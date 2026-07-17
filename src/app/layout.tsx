import type { Metadata } from "next";
import { Noto_Naskh_Arabic, Noto_Nastaliq_Urdu } from "next/font/google";

import { PreferencesProvider } from "@/components/preferences/preferences-provider";
import { serverEnvironment } from "@/lib/env/server";

import "./globals.css";

const urduNaskh = Noto_Naskh_Arabic({
  variable: "--font-urdu-naskh-loaded",
  subsets: ["arabic"],
  display: "swap",
});

const urduNastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-urdu-nastaliq-loaded",
  subsets: ["arabic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(serverEnvironment.NEXT_PUBLIC_APP_URL),
  title: {
    default: "UrduGo",
    template: "%s · UrduGo",
  },
  description: "Learn Urdu from the alphabet to confident comprehension.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${urduNaskh.variable} ${urduNastaliq.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
