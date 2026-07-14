import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@nexus/ui";

export const metadata: Metadata = {
  title: "Health Portal",
  description: "Nexus Health — Clinic & Patient Management",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider nicheId="health">{children}</ThemeProvider>
      </body>
    </html>
  );
}
