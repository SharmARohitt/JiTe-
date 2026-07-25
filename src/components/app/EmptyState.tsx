import { type LucideIcon } from "lucide-react";
import { type ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 select-none">
      <div
        className="size-12 rounded-2xl border grid place-items-center mb-4"
        style={{
          background: "oklch(0.13 0.005 265)",
          borderColor: "oklch(0.22 0.005 265)",
        }}
      >
        <Icon className="size-5 text-zinc-500" />
      </div>
      <h3 className="text-sm font-semibold text-zinc-200">{title}</h3>
      <p className="text-xs text-zinc-600 mt-1 max-w-[28ch] leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
