"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { JobPosting } from "@job-helper/shared";
import type { ReactNode } from "react";

type AppShellProps = {
  jobs: JobPosting[];
  reviewQueue: JobPosting[];
  captureCount: number;
  children: ReactNode;
};

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/applications", label: "Applications" },
  { href: "/review-queue", label: "Review Queue" },
  { href: "/captures", label: "Captures" },
];

export function AppShell({ jobs, reviewQueue, captureCount, children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  function navMeta(label: string) {
    switch (label) {
      case "Dashboard":
        return jobs.length;
      case "Applications":
        return jobs.length;
      case "Review Queue":
        return reviewQueue.length;
      case "Captures":
        return captureCount;
      default:
        return "";
    }
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="brand-block">
          <div className="brand-mark">JH</div>
          <div>
            <h2 className="brand-title">Job Helper</h2>
            <p className="brand-copy">
              Professional application tracking with extension-powered capture and review.
            </p>
          </div>
        </div>

        <div className="sidebar-group">
          <p className="sidebar-label">Workspace</p>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-button ${pathname === item.href ? "active" : ""}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span>{item.label}</span>
              <span className="nav-meta">{navMeta(item.label)}</span>
            </Link>
          ))}
        </div>

        <div className="sidebar-group">
          <p className="sidebar-label">Quick Actions</p>
          <Link className="quick-action" href="/captures" onClick={() => setSidebarOpen(false)}>
            <span>Record from extension</span>
            <span className="nav-meta">Live</span>
          </Link>
          <Link className="quick-action" href="/review-queue" onClick={() => setSidebarOpen(false)}>
            <span>Review uncertain jobs</span>
            <span className="nav-meta">{reviewQueue.length}</span>
          </Link>
        </div>

        <div className="sidebar-footer">
          <strong>Current focus</strong>
          <p>Use the extension on a live application page, then review the captured metadata here.</p>
        </div>
      </aside>

      <section className="workspace">
        <div className="workspace-menu">
          <button className="sidebar-toggle" type="button" onClick={() => setSidebarOpen((value) => !value)}>
            {sidebarOpen ? "Close Menu" : "Open Menu"}
          </button>
        </div>
        {children}
      </section>
    </main>
  );
}
