import type { Metadata } from "next";

import { serverEnvironment } from "@/lib/env/server";

import "./globals.css";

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
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
