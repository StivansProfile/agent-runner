"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const roles = [
  { href: "/driver", label: "Driver" },
  { href: "/handler", label: "Handler" },
  { href: "/admin", label: "Admin" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <ShieldCheck className="size-5" />
          Claims
        </Link>
        <nav className="flex items-center gap-1" aria-label="Switch role">
          <span className="mr-2 hidden text-xs text-muted-foreground sm:inline">
            Viewing as
          </span>
          {roles.map((role) => (
            <Link
              key={role.href}
              href={role.href}
              className={cn(
                buttonVariants({
                  variant: pathname.startsWith(role.href) ? "secondary" : "ghost",
                  size: "sm",
                }),
              )}
            >
              {role.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
