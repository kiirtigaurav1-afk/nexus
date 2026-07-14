import "./globals.css";
import { ThemeProvider } from "@nexus/ui";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body><ThemeProvider nicheId="real-estate">{children}</ThemeProvider></body>
    </html>
  );
}
