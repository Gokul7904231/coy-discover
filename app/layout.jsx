import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"], display: "swap", variable: "--font-bricolage",
});

export const metadata = { title: "Coy · Discover", description: "Swipe discovery with mutual-only match reveal." };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }) {
  return <html lang="en" className={bricolage.variable}><body>{children}</body></html>;
}
