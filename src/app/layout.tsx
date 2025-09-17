import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { MomentumProvider } from "@/lib/momentum-context";

export const metadata: Metadata = {
  title: "Creators Momentum Hub",
  description: "Calm, track-scoped workspace for multi-hyphenate creators.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground antialiased">
        <MomentumProvider>
          <header className="sticky top-0 z-40 w-full border-b bg-white/80 backdrop-blur dark:bg-black/70">
            <nav className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3 text-sm">
              <Link href="/" className="font-semibold tracking-tight">
                Momentum
              </Link>
              <div className="ml-auto flex items-center gap-3 text-muted-foreground">
                <Link href="/onboarding" className="hover:text-foreground">
                  Onboarding
                </Link>
                <Link href="/dashboard" className="hover:text-foreground">
                  Today
                </Link>
                <Link href="/ideas" className="hover:text-foreground">
                  Ideas
                </Link>
                <Link href="/planner" className="hover:text-foreground">
                  Planner
                </Link>
                <Link href="/log" className="hover:text-foreground">
                  Log
                </Link>
                <Link href="/review" className="hover:text-foreground">
                  Review
                </Link>
              </div>
            </nav>
          </header>
          <div className="min-h-[calc(100vh-56px)] bg-background">
            {children}
          </div>
        </MomentumProvider>
      </body>
    </html>
  );
}
