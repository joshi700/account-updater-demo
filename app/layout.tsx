import type { Metadata } from "next";
import "./globals.css";
import { DemoProvider } from "@/lib/state";
import Shell from "@/components/Shell";

export const metadata: Metadata = {
  title: "Account Updater Demo",
  description: "Simulated Account Updater workflow for Mastercard Gateway merchants and partners. Fictional data only.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans min-h-screen">
        <DemoProvider>
          <Shell>{children}</Shell>
        </DemoProvider>
      </body>
    </html>
  );
}
