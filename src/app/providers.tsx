import type { ReactNode } from "react";
import { ErrorBoundary } from "@sentry/react";

function ErrorFallback() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="text-lg font-semibold text-destructive">Something went wrong.</p>
      <p className="text-sm text-muted-foreground">
        The error has been reported. Refresh the page to try again.
      </p>
      <button
        className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
        onClick={() => window.location.reload()}
      >
        Refresh
      </button>
    </div>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return <ErrorBoundary fallback={<ErrorFallback />}>{children}</ErrorBoundary>;
}
