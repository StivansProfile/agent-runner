import { Activity, AlertTriangle, Inbox, RotateCcw, Server, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StageBadge } from "@/components/status-badges";
import { auditLog, serviceHealth, stuckClaims, workers } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const metadata = { title: "System · Claims" };

const stats = [
  { label: "Jobs in queue", value: "37", note: "oldest 48s", icon: Inbox },
  { label: "Workers running", value: "3 / 4", note: "1 unresponsive", icon: Server },
  { label: "Stuck claims", value: String(stuckClaims.length), note: "need attention", icon: AlertTriangle, alert: true },
  { label: "Claims today", value: "124", note: "0 lost · 0 double paid", icon: Activity },
];

const statusTone: Record<string, string> = {
  Busy: "bg-sky-100 text-sky-800",
  Idle: "bg-slate-100 text-slate-700",
  Unresponsive: "bg-red-100 text-red-800",
  Up: "bg-emerald-100 text-emerald-800",
  Degraded: "bg-amber-100 text-amber-800",
  Down: "bg-red-100 text-red-800",
};

const actorTone: Record<string, string> = {
  Driver: "text-sky-700",
  Handler: "text-amber-700",
  Admin: "text-fuchsia-700",
  System: "text-slate-600",
  Investigator: "text-violet-700",
};

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">System</h1>
        <p className="text-muted-foreground">What is running, stuck or broken.</p>
      </div>

      {/* ---- Stats ---- */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, note, icon: Icon, alert }) => (
          <Card key={label} className={cn(alert && "ring-red-300")}>
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle className={cn("text-3xl tabular-nums", alert && "text-red-700")}>{value}</CardTitle>
              <CardAction><Icon className="size-4 text-muted-foreground" /></CardAction>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">{note}</CardContent>
          </Card>
        ))}
      </div>

      {/* ---- Stuck claims ---- */}
      <Card className="pb-0">
        <CardHeader>
          <CardTitle>Stuck claims</CardTitle>
          <CardDescription>Steps that ran out of retries or lost their worker.</CardDescription>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Claim</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead>Step</TableHead>
              <TableHead>Stuck for</TableHead>
              <TableHead>Attempts</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead className="pr-4 text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {stuckClaims.map((s) => (
              <TableRow key={s.claimNumber}>
                <TableCell className="pl-4 font-mono">{s.claimNumber}</TableCell>
                <TableCell><StageBadge stage={s.stage} /></TableCell>
                <TableCell>{s.step}</TableCell>
                <TableCell>{s.since}</TableCell>
                <TableCell>{s.attempts}</TableCell>
                <TableCell className="text-muted-foreground">{s.reason}</TableCell>
                <TableCell className="pr-4 text-right">
                  <Button size="sm" variant="outline">
                    <RotateCcw /> Restart step
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ---- Workers ---- */}
        <Card className="pb-0">
          <CardHeader>
            <CardTitle>Workers</CardTitle>
            <CardDescription>Heartbeat every 5s. Unresponsive after 60s.</CardDescription>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Worker</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Current job</TableHead>
                <TableHead className="pr-4 text-right">Heartbeat</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workers.map((w) => (
                <TableRow key={w.id}>
                  <TableCell className="pl-4 font-mono">{w.id}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={statusTone[w.status]}>{w.status}</Badge>
                  </TableCell>
                  <TableCell className="max-w-56 truncate text-muted-foreground">{w.job}</TableCell>
                  <TableCell className="pr-4 text-right tabular-nums">{w.heartbeat}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        {/* ---- Outside services ---- */}
        <Card>
          <CardHeader>
            <CardTitle>Outside services</CardTitle>
            <CardDescription>Only claims that need a service wait when it is down.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {serviceHealth.map((s) => (
              <div key={s.name} className="flex items-center gap-3 rounded-lg border p-3">
                <Badge variant="secondary" className={cn("w-20", statusTone[s.status])}>{s.status}</Badge>
                <div className="flex-1">
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.note}</p>
                </div>
                <span className="text-xs tabular-nums text-muted-foreground">{s.latency}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* ---- Audit log ---- */}
        <Card className="pb-0">
          <CardHeader>
            <CardTitle>Action history</CardTitle>
            <CardDescription>Append-only. Every action, who or what did it, and when.</CardDescription>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Time</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead className="pr-4">Claim</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLog.map((e) => (
                <TableRow key={e.at}>
                  <TableCell className="pl-4 font-mono text-xs">{e.at}</TableCell>
                  <TableCell>
                    <span className={cn("font-medium", actorTone[e.actor])}>{e.actor}</span>
                    <span className="ml-1 text-xs text-muted-foreground">{e.who}</span>
                  </TableCell>
                  <TableCell className="max-w-80 truncate">{e.action}</TableCell>
                  <TableCell className="pr-4 font-mono text-xs">{e.claim}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        {/* ---- Investigator eval ---- */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Investigator test score</CardTitle>
            <CardDescription>Last run against the 50 test claims.</CardDescription>
            <CardAction><Target className="size-4 text-muted-foreground" /></CardAction>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-semibold tabular-nums">44</span>
              <span className="text-muted-foreground">/ 50 correct</span>
              <Badge variant="secondary" className="ml-auto bg-emerald-100 text-emerald-800">+3 vs last</Badge>
            </div>
            <Progress value={88} />
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border p-3">
                <dt className="text-xs text-muted-foreground">Missed fraud</dt>
                <dd className="text-lg font-semibold">2</dd>
              </div>
              <div className="rounded-lg border p-3">
                <dt className="text-xs text-muted-foreground">Honest driver flagged</dt>
                <dd className="text-lg font-semibold">4</dd>
              </div>
              <div className="rounded-lg border p-3">
                <dt className="text-xs text-muted-foreground">Avg steps</dt>
                <dd className="text-lg font-semibold">6.2</dd>
              </div>
              <div className="rounded-lg border p-3">
                <dt className="text-xs text-muted-foreground">Avg cost</dt>
                <dd className="text-lg font-semibold">£0.004</dd>
              </div>
            </dl>
            <Button variant="outline" className="w-full">Run test set</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
