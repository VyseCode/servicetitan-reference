"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const groups = [
  {
    title: "Operations",
    items: [
      { href: "/", label: "Overview", icon: "◫" },
      { href: "/dispatch", label: "Dispatch board", icon: "▦", count: "12" },
      { href: "/jobs", label: "Jobs", icon: "▣" },
      { href: "/technicians", label: "Technicians", icon: "♙" },
    ],
  },
  {
    title: "Business",
    items: [
      { href: "/estimates", label: "Estimates", icon: "⌁" },
      { href: "/invoices", label: "Invoices", icon: "▤" },
      { href: "/agreements", label: "Service agreements", icon: "◇" },
      { href: "/inventory", label: "Inventory", icon: "▧" },
      { href: "/customers", label: "Customers", icon: "♧" },
    ],
  },
];

const labels: Record<string, string> = {
  "/": "Overview",
  "/dispatch": "Dispatch board",
  "/jobs": "Jobs",
  "/technicians": "Technicians",
  "/estimates": "Estimates",
  "/invoices": "Invoices",
  "/agreements": "Service agreements",
  "/inventory": "Inventory",
  "/customers": "Customers",
};

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const page = labels[pathname] ?? "Operations";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="ServiceTitan Reference home">
          <span className="brand-mark">S</span>
          <span className="brand-copy">
            <span className="brand-name">ServiceTitan</span>
            <span className="brand-caption">Operations demo</span>
          </span>
        </Link>
        <div className="side-scroll">
          {groups.map((group) => (
            <div key={group.title}>
              <div className="nav-label">{group.title}</div>
              {group.items.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    className={`nav-item${active ? " active" : ""}`}
                    href={item.href}
                    key={item.href}
                    aria-current={active ? "page" : undefined}
                  >
                    <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                    <span>{item.label}</span>
                    {item.count ? <span className="nav-count">{item.count}</span> : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
        <div className="side-bottom">
          <div className="demo-tag"><span className="demo-dot" /> Demo environment · local only</div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="crumbs"><span>ServiceTitan</span><span>/</span><strong>{page}</strong></div>
          <div className="top-actions">
            <span className="top-icon" aria-label="Help">?</span>
            <span className="top-icon" aria-label="Notifications">♧</span>
            <span className="avatar" title="Demo administrator">AD</span>
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
