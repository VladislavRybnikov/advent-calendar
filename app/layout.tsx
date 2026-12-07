import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Твій грудень · 18 маленьких див",
  description: "Особливий адвент-календар для особливої тебе. Відкривай маленьке диво щодня.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Твій грудень" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#261017" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="uk"><body>{children}</body></html>;
}
