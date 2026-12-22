import type { Metadata } from "next";
import "./globals.css";
import PwaRegister from "@/components/PwaRegister";
export const metadata: Metadata = { title: "Mira — Companion Messenger", description: "A private messenger with an AI companion layer.", manifest: "/manifest.webmanifest", appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Mira" }, themeColor: "#07110f" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><PwaRegister />{children}</body></html>;
}
