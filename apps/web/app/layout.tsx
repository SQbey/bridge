import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "BRIDGE — Connect Everything. Automate Anything.",
  description:
    "BRIDGE is an open-source platform to connect your internet services, accounts and APIs from one place.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-glow-purple bg-glow-blue bg-bg">
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
