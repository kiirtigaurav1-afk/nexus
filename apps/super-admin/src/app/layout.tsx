import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@nexus/ui";

export const metadata: Metadata = {
  title: "Nexus Control Room",
  description: "Super-admin control room for all Nexus niches",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider nicheId="default">{children}</ThemeProvider>
      </body>
    </html>
  );
}