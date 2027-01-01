import Link from "next/link";
import { ArrowRight, Car, ClipboardCheck, Gauge } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const screens = [
  {
    href: "/driver",
    title: "Driver",
    description: "Make a claim, upload photos and follow its progress.",
    icon: Car,
  },
  {
    href: "/handler",
    title: "Claims handler",
    description: "Review the evidence, checks and AI report, then decide.",
    icon: ClipboardCheck,
  },
  {
    href: "/admin",
    title: "Admin",
    description: "See what is running, stuck or broken, and restart it.",
    icon: Gauge,
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-3xl py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Car insurance claims</h1>
      <p className="mt-2 text-muted-foreground">
        UI mock-ups. Pick a role to see its screen. No data is saved.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {screens.map(({ href, title, description, icon: Icon }) => (
          <Link key={href} href={href} className="group">
            <Card className="h-full transition-shadow group-hover:shadow-md">
              <CardHeader>
                <Icon className="mb-2 size-6 text-muted-foreground" />
                <CardTitle className="flex items-center gap-1">
                  {title}
                  <ArrowRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
                </CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
