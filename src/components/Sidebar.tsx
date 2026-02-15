"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  LineChart,
  PlayCircle,
  Calendar,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/backtest", label: "Backtest", icon: PlayCircle },
  { href: "/strategies", label: "Strategies", icon: BarChart3 },
  { href: "/events", label: "Events", icon: Calendar },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-14 flex-col items-center border-r border-sidebar-border bg-sidebar py-5">
      {/* Logo */}
      <Link
        href="/dashboard"
        className="mb-8 flex h-8 w-8 items-center justify-center"
      >
        <LineChart className="h-[18px] w-[18px] text-foreground" />
      </Link>

      {/* Nav */}
      <nav className="flex flex-1 flex-col items-center gap-1">
        {navItems.map((item) => {
          const isActive = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex h-9 w-9 items-center justify-center rounded-md transition-colors",
                isActive
                  ? "text-foreground"
                  : "text-sidebar-foreground hover:text-foreground"
              )}
            >
              {isActive && (
                <div className="absolute -left-[7px] top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-foreground" />
              )}
              <item.icon className="h-[18px] w-[18px]" />
              <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-md bg-card px-2 py-1 text-[11px] font-medium text-foreground opacity-0 shadow-lg transition-opacity group-hover:opacity-100 border border-border">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Status */}
      <div className="pb-1">
        <div className="h-1.5 w-1.5 rounded-full bg-success/50" />
      </div>
    </aside>
  );
}
