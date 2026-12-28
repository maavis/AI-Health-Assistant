"use client";

import { Component, type ReactNode } from "react";
import { Alert } from "@/components/ui/Alert";

interface MapErrorBoundaryProps {
  readonly children: ReactNode;
}

interface MapErrorBoundaryState {
  readonly hasError: boolean;
}

/**
 * Isolates dynamic map rendering failures so the accessible facility list
 * continues functioning without interruption.
 */
export class MapErrorBoundary extends Component<
  MapErrorBoundaryProps,
  MapErrorBoundaryState
> {
  public override state: MapErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): MapErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(): void {
    // Keep failure silent of any coordinates/PHI; fallback UI informs the user cleanly.
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[260px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
          <Alert variant="warning" title="Harita görünümü yüklenemedi">
            Etkileşimli harita şu anda görüntülenemiyor; ancak yakındaki sağlık
            kuruluşları listesi eksiksiz çalışmaya devam etmektedir.
          </Alert>
        </div>
      );
    }

    return this.props.children;
  }
}
