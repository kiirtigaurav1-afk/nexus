import "./globals.css";
import { ThemeProvider } from "@nexus/ui";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body><ThemeProvider nicheId="healthcare">{children}</ThemeProvider></body>
    </html>
  );
}
