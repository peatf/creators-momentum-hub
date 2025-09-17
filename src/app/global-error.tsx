"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html>
      <body className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
        <div className="max-w-sm rounded-lg border bg-card p-6 shadow-sm">
          <h1 className="text-xl font-semibold">Something went sideways</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The last action hit an unexpected error. Try again in a moment; your
            work is safe locally.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-4 inline-flex items-center rounded-md border px-4 py-2 text-sm"
          >
            Back to safety
          </button>
        </div>
      </body>
    </html>
  );
}
