import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, context, icon: Icon, actions, className }: {
  title: string;
  context?: string;
  icon?: LucideIcon;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("page-heading", className)}>
      <div className="flex min-w-0 items-center gap-3">
        {Icon && <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-border bg-surface text-primary"><Icon className="h-5 w-5" aria-hidden /></span>}
        <div className="min-w-0">
          {context && <p className="mb-1 text-xs font-medium text-muted-foreground">{context}</p>}
          <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">{title}</h1>
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}