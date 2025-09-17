"use client";

import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-[calc(100vh-56px)]">
      <section
        className="relative isolate overflow-hidden"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1517817748492-b2f3b1f1f9a0?q=80&w=2064&auto=format&fit=crop)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-white/70 dark:bg-black/60" />
        <div className="relative mx-auto max-w-5xl px-6 py-24 text-center">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
            Build Creative Momentum
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground">
            Set your North Star, plan your content, and ship daily. Your
            personal momentum OS.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link
              href="/onboarding"
              className="inline-flex items-center rounded-md bg-black text-white px-4 py-2 text-sm hover:opacity-90 dark:bg-white dark:text-black"
            >
              Get Started
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center rounded-md border px-4 py-2 text-sm hover:bg-muted"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        <FeatureCard
          title="Today's Actions"
          desc="Auto-curated list to keep shipping."
          href="/dashboard"
        />
        <FeatureCard
          title="Trend Radar"
          desc="See what's rising and ideate fast."
          href="/ideas"
        />
        <FeatureCard
          title="Planner"
          desc="Kanban + Calendar for content flows."
          href="/planner"
        />
      </section>
    </main>
  );
}

function FeatureCard({
  title,
  desc,
  href,
}: {
  title: string;
  desc: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-lg border p-5 hover:shadow-md transition-shadow bg-card"
    >
      <div className="flex items-start gap-3">
        <div className="size-8 rounded-md bg-black/90 dark:bg-white/90" />
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{desc}</p>
        </div>
      </div>
    </Link>
  );
}
