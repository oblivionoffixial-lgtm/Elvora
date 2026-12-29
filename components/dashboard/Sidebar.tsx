"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  CalendarDays,
  CalendarOff,
  FolderKanban,
  Inbox,
  Layers,
  LayoutDashboard,
  Menu,
  Settings,
  X,
} from "lucide-react";
import Logo from "@/components/layout/Logo";
import SignOutButton from "@/components/dashboard/SignOutButton";
import { cn } from "@/lib/utils/cn";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/inquiries", label: "Inquiries", icon: Inbox },
  { href: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/portfolio", label: "Portfolio Management", icon: Briefcase },
  { href: "/admin/services", label: "Services Management", icon: Layers },
  { href: "/admin/availability", label: "Availability Settings", icon: CalendarOff },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
];

export default function Sidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");

  const nav = (
    <nav className="flex flex-1 flex-col gap-1">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={() => setOpen(false)}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
            isActive(link.href)
              ? "bg-accent/15 text-white"
              : "text-slate-400 hover:bg-white/5 hover:text-white"
          )}
        >
          <link.icon className="h-4 w-4 shrink-0" />
          {link.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-white/10 bg-navy-900/60 px-4 py-3 lg:hidden">
        <Logo href="/admin" />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-b border-white/10 bg-navy-900/90 p-4 lg:hidden">
          {nav}
          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="mb-3 truncate text-xs text-slate-500">{email}</p>
            <SignOutButton />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden h-screen flex-col border-r border-white/10 bg-navy-900/40 p-5 lg:sticky lg:top-0 lg:flex">
        <div className="mb-8">
          <Logo href="/admin" />
        </div>
        {nav}
        <div className="mt-6 border-t border-white/10 pt-4">
          <p className="mb-3 truncate text-xs text-slate-500">{email}</p>
          <SignOutButton />
        </div>
      </aside>
    </>
  );
}
