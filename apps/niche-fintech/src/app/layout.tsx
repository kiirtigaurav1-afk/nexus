import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@nexus/ui";

export const metadata: Metadata = {
  title: "Fintech Portal",
  description: "Nexus Fintech — Lending & Draw Management",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider nicheId="fintech">{children}</ThemeProvider>
      </body>
    </html>
  );
}