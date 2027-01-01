import { Bot, Flag, Link2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { CheckOutcomeLabel, PhotoPlaceholder, StageBadge } from "@/components/status-badges";
import { checkLabels, claims, selectedClaim } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const metadata = { title: "Claims queue · Claims" };

const queue = claims.filter((c) => c.stage !== "Paid");
const claim = selectedClaim;

export default function HandlerPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Claims queue</h1>
          <p className="text-muted-foreground">
            {queue.filter((c) => c.stage === "AwaitingDecision").length} claims waiting for a decision
          </p>
        </div>
        <Input placeholder="Search claim number or registration" className="w-72 bg-background" />
      </div>

      {/* ---- Queue ---- */}
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Claim</TableHead>
              <TableHead>Driver</TableHead>
              <TableHead>Registration</TableHead>
              <TableHead>Accident</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead>Waiting</TableHead>
              <TableHead className="pr-4 text-right">Flag</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {queue.map((c) => (
              <TableRow
                key={c.claimNumber}
                className={cn(c.claimNumber === claim.claimNumber && "bg-muted")}
              >
                <TableCell className="pl-4 font-mono">{c.claimNumber}</TableCell>
                <TableCell>{c.driver}</TableCell>
                <TableCell>{c.registration}</TableCell>
                <TableCell>{c.accidentDate}</TableCell>
                <TableCell><StageBadge stage={c.stage} /></TableCell>
                <TableCell>{c.waitingFor}</TableCell>
                <TableCell className="pr-4 text-right">
                  {c.flagged && (
                    <Badge variant="outline" className="border-violet-300 text-violet-800">
                      <Flag /> Investigated
                    </Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* ---- Selected claim ---- */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <CardDescription>{claim.driver} · {claim.policyNumber}</CardDescription>
            <CardTitle className="font-mono text-xl">{claim.claimNumber}</CardTitle>
            <CardAction><StageBadge stage={claim.stage} /></CardAction>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="checks">
              <TabsList>
                <TabsTrigger value="checks">Checks</TabsTrigger>
                <TabsTrigger value="report">AI report</TabsTrigger>
                <TabsTrigger value="details">Details &amp; photos</TabsTrigger>
              </TabsList>

              <TabsContent value="checks" className="mt-4 divide-y rounded-lg border">
                {claim.checks.map((check) => (
                  <div key={check.type} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-start sm:gap-6">
                    <div className="w-44 shrink-0 font-medium">{checkLabels[check.type]}</div>
                    <p className="flex-1 text-muted-foreground">{check.summary}</p>
                    <CheckOutcomeLabel value={check.outcome} />
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="report" className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Bot className="size-4" />
                  <span className="font-medium text-foreground">Investigator report</span>
                  <Badge variant="secondary">{claim.investigation.status}</Badge>
                  <span>{claim.investigation.steps}</span>·
                  <span>{claim.investigation.cost}</span>·
                  <span>{claim.investigation.duration}</span>
                </div>
                <p className="rounded-lg bg-violet-50 p-4 text-violet-950">
                  {claim.investigation.summary}
                </p>
                <ul className="space-y-3">
                  {claim.investigation.findings.map((f) => (
                    <li key={f.text} className="rounded-lg border p-3">
                      <p>{f.text}</p>
                      <a href="#" className="mt-1 inline-flex items-center gap-1 text-xs text-primary underline-offset-4 hover:underline">
                        <Link2 className="size-3" /> {f.evidence}
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground">
                  The investigator cannot approve, reject or pay. You can disagree with it.
                </p>
              </TabsContent>

              <TabsContent value="details" className="mt-4 space-y-4">
                <dl className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <dt className="text-muted-foreground">Registration</dt>
                    <dd className="font-medium">{claim.registration}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Accident date</dt>
                    <dd className="font-medium">{claim.accidentDate}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Submitted</dt>
                    <dd className="font-medium">{claim.submittedAt}</dd>
                  </div>
                  <div className="sm:col-span-3">
                    <dt className="text-muted-foreground">Driver&apos;s account</dt>
                    <dd>{claim.description}</dd>
                  </div>
                </dl>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {claim.photos.map((p, i) => (
                    <PhotoPlaceholder key={p} label={`${i + 1}. ${p}`} />
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* ---- Decision panel ---- */}
        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle>Decision</CardTitle>
            <CardDescription>A reason is required and is shown to the driver.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-800">Approve</Button>
              <Button variant="outline">Reject</Button>
              <Button variant="outline">Ask driver</Button>
            </div>
            <div className="space-y-2">
              <Label htmlFor="payout">Payout amount</Label>
              <Input id="payout" defaultValue="£1,450.00" />
              <p className="text-xs text-muted-foreground">Policy excess of £250 already taken off.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                rows={4}
                placeholder="Explain the decision in plain words"
              />
            </div>
            <Separator />
            <div className="space-y-2 text-xs">
              <p className="font-medium text-muted-foreground">History</p>
              <ul className="space-y-1.5 text-muted-foreground">
                <li>28 Dec 14:02 · Driver submitted claim</li>
                <li>28 Dec 14:03 · System ran 4 checks</li>
                <li>28 Dec 14:05 · Sent to investigator (new policy)</li>
                <li>28 Dec 14:06 · Investigator report finished</li>
              </ul>
            </div>
          </CardContent>
          <CardFooter className="border-t bg-muted/40 py-3">
            <Button className="w-full">Confirm decision</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
