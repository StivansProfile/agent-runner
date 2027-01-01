import { Check, ImagePlus, MessageSquare, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { PhotoPlaceholder, StageBadge } from "@/components/status-badges";
import { claims, driverTimeline, selectedClaim } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const metadata = { title: "My claims · Claims" };

const myClaims = claims.filter((c) => c.driver === "Sam Carter");
const currentStep = 2; // index in driverTimeline: "With a handler"

export default function DriverPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Hello, Sam</h1>
        <p className="text-muted-foreground">Report an accident or check on a claim.</p>
      </div>

      <Tabs defaultValue="claims">
        <TabsList>
          <TabsTrigger value="claims">My claims</TabsTrigger>
          <TabsTrigger value="new">New claim</TabsTrigger>
        </TabsList>

        {/* ---- Claim list + detail ---- */}
        <TabsContent value="claims" className="mt-4 grid gap-6 lg:grid-cols-[320px_1fr]">
          <div className="space-y-3">
            {myClaims.map((c, i) => (
              <Card
                key={c.claimNumber}
                size="sm"
                className={cn(i === 0 && "ring-2 ring-primary")}
              >
                <CardHeader>
                  <CardTitle className="font-mono text-sm">{c.claimNumber}</CardTitle>
                  <CardDescription>
                    {c.registration} · accident {c.accidentDate}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <StageBadge stage={c.stage} />
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardDescription>Claim number</CardDescription>
              <CardTitle className="font-mono text-xl">{selectedClaim.claimNumber}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Progress tracker */}
              <ol className="grid grid-cols-5 gap-2">
                {driverTimeline.map((step, i) => {
                  const done = i < currentStep;
                  const active = i === currentStep;
                  return (
                    <li key={step.stage} className="flex flex-col items-center gap-2 text-center">
                      <div className="flex w-full items-center">
                        <div className={cn("h-0.5 flex-1", i === 0 ? "invisible" : done || active ? "bg-primary" : "bg-border")} />
                        <span
                          className={cn(
                            "flex size-8 items-center justify-center rounded-full border-2 text-xs font-semibold",
                            done && "border-primary bg-primary text-primary-foreground",
                            active && "border-primary bg-background text-primary",
                            !done && !active && "border-border text-muted-foreground",
                          )}
                        >
                          {done ? <Check className="size-4" /> : i + 1}
                        </span>
                        <div className={cn("h-0.5 flex-1", i === driverTimeline.length - 1 ? "invisible" : done ? "bg-primary" : "bg-border")} />
                      </div>
                      <span className={cn("text-xs", active ? "font-medium" : "text-muted-foreground")}>
                        {step.label}
                      </span>
                    </li>
                  );
                })}
              </ol>

              <div className="rounded-lg border bg-muted/40 p-4 text-sm">
                <p className="font-medium">A claims handler is looking at your claim.</p>
                <p className="mt-1 text-muted-foreground">
                  Our checks have finished. We&apos;ll let you know the outcome and the reason here
                  and by email.
                </p>
              </div>

              {/* Example "more info needed" request (shown when stage is AwaitingDriverInfo) */}
              <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-orange-900">
                  <MessageSquare className="size-4" />
                  Example: the handler asked for more information
                  <Badge variant="outline" className="ml-auto">Preview</Badge>
                </div>
                <p className="mt-2 text-sm text-orange-900/80">
                  &ldquo;Could you send a photo showing the other car&apos;s number plate?&rdquo;
                </p>
                <div className="mt-3 space-y-2">
                  <Textarea placeholder="Your reply" className="bg-background" />
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <ImagePlus /> Add photos
                    </Button>
                    <Button size="sm">Send reply</Button>
                  </div>
                </div>
              </div>

              <Separator />

              <dl className="grid gap-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-muted-foreground">Policy</dt>
                  <dd className="font-medium">{selectedClaim.policyNumber}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Registration</dt>
                  <dd className="font-medium">{selectedClaim.registration}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Accident date</dt>
                  <dd className="font-medium">{selectedClaim.accidentDate}</dd>
                </div>
                <div className="sm:col-span-3">
                  <dt className="text-muted-foreground">What happened</dt>
                  <dd>{selectedClaim.description}</dd>
                </div>
              </dl>

              <div>
                <p className="mb-2 text-sm text-muted-foreground">Your photos</p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {selectedClaim.photos.map((p) => (
                    <PhotoPlaceholder key={p} label={p} />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---- New claim form ---- */}
        <TabsContent value="new" className="mt-4">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Report an accident</CardTitle>
              <CardDescription>
                You&apos;ll get a claim number as soon as you submit. You can add more photos later.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="policy">Policy number</Label>
                  <Input id="policy" placeholder="POL-00000" defaultValue="POL-88213" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg">Car registration</Label>
                  <Input id="reg" placeholder="AB12 CDE" className="uppercase" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Accident date</Label>
                  <Input id="date" type="date" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="what">What happened</Label>
                <Textarea
                  id="what"
                  rows={5}
                  placeholder="Where were you, what happened, and what was damaged?"
                />
              </div>
              <div className="space-y-2">
                <Label>Photos of the damage</Label>
                <div className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 text-center">
                  <Upload className="size-6 text-muted-foreground" />
                  <p className="text-sm font-medium">Drag photos here or choose files</p>
                  <p className="text-xs text-muted-foreground">JPEG or PNG, up to 10 MB each</p>
                  <Button variant="outline" size="sm" className="mt-2">Choose files</Button>
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button variant="ghost">Cancel</Button>
              <Button>Submit claim</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
