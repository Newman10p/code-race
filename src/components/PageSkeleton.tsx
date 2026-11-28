import { Skeleton } from "@/components/ui/skeleton";

export function PageSkeleton() {
  return (
    <div className="app-page space-y-8" role="status" aria-label="Loading">
      <span className="sr-only">Loading…</span>
      <div className="space-y-3"><Skeleton className="h-4 w-24" /><Skeleton className="h-8 w-56" /></div>
      <Skeleton className="h-11 w-full" />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((key) => <div key={key} className="space-y-4 rounded-lg border border-border bg-card p-5"><Skeleton className="h-20 w-full" /><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>)}
      </div>
    </div>
  );
}