import { CircleAlert, CircleCheck, CircleDashed, CircleX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { stageLabels, type CheckOutcome, type ClaimStage } from "@/lib/mock-data";

const stageTone: Record<ClaimStage, string> = {
  Submitted: "bg-slate-100 text-slate-700",
  Checking: "bg-sky-100 text-sky-800",
  Investigating: "bg-violet-100 text-violet-800",
  AwaitingDecision: "bg-amber-100 text-amber-800",
  AwaitingDriverInfo: "bg-orange-100 text-orange-800",
  Approved: "bg-emerald-100 text-emerald-800",
  Rejected: "bg-red-100 text-red-800",
  Challenged: "bg-fuchsia-100 text-fuchsia-800",
  Paid: "bg-emerald-600 text-white",
  Closed: "bg-slate-200 text-slate-600",
};

export function StageBadge({ stage }: { stage: ClaimStage }) {
  return (
    <Badge variant="secondary" className={cn(stageTone[stage])}>
      {stageLabels[stage]}
    </Badge>
  );
}

const outcome: Record<CheckOutcome, { label: string; icon: typeof CircleCheck; tone: string }> = {
  Passed: { label: "Passed", icon: CircleCheck, tone: "text-emerald-700" },
  NeedsLook: { label: "Needs a look", icon: CircleAlert, tone: "text-amber-700" },
  CouldNotComplete: { label: "Could not complete", icon: CircleX, tone: "text-red-700" },
  Pending: { label: "Pending", icon: CircleDashed, tone: "text-muted-foreground" },
};

export function CheckOutcomeLabel({ value }: { value: CheckOutcome }) {
  const { label, icon: Icon, tone } = outcome[value];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm font-medium", tone)}>
      <Icon className="size-4" />
      {label}
    </span>
  );
}

export function PhotoPlaceholder({ label, className }: { label: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex aspect-4/3 items-end rounded-lg border border-dashed bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_8px,transparent_8px,transparent_16px)] p-2",
        className,
      )}
    >
      <span className="rounded bg-background/90 px-1.5 py-0.5 text-xs text-muted-foreground">
        {label}
      </span>
    </div>
  );
}
