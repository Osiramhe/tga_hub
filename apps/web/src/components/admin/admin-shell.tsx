"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { BrandImage } from "@/components/brand/brand-image";
import { MaterialIcon } from "@/components/stitch/icon";
import { ADMIN_NAV, ADMIN_SECTION_LABELS, type AdminNavItem } from "@/lib/admin/navigation";
import { adminCanAccess, type AdminSessionUser } from "@/lib/admin/rbac";

const KOINONIA_LOGO_PATH = "/brand/koinonia-logo.png";

interface AdminShellProps {
  user: AdminSessionUser;
  children: React.ReactNode;
}

function visibleNav(user: AdminSessionUser): AdminNavItem[] {
  return ADMIN_NAV.filter((item) => adminCanAccess(user, item.minRole));
}

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const items = visibleNav(user);

  const sections = ["overview", "intelligence", "operations", "system"] as const;

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="bg-surface min-h-screen lg:flex">
      <aside className="border-outline-variant/40 bg-surface-container-low lg:w-72 lg:shrink-0 lg:border-r">
        <div className="border-outline-variant/40 flex items-center gap-3 border-b px-5 py-4">
          <BrandImage
            src={KOINONIA_LOGO_PATH}
            alt="Koinonia"
            width={40}
            height={40}
            className="h-10 w-10"
          />
          <div>
            <p className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
              GA Hub
            </p>
            <p className="font-body-sm text-body-sm text-on-surface font-semibold">
              Operations & Intelligence
            </p>
          </div>
        </div>

        <nav className="max-h-[calc(100vh-5rem)] overflow-y-auto px-3 py-4">
          {sections.map((section) => {
            const sectionItems = items.filter((i) => i.section === section);
            if (!sectionItems.length) return null;
            return (
              <div key={section} className="mb-5">
                <p className="font-label-caps text-label-caps text-on-surface-variant mb-2 px-2 uppercase tracking-wider">
                  {ADMIN_SECTION_LABELS[section]}
                </p>
                <ul className="space-y-1">
                  {sectionItems.map((item) => {
                    const active =
                      item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname.startsWith(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className={`font-body-sm text-body-sm flex items-center justify-between rounded-lg px-3 py-2.5 transition-colors ${
                            active
                              ? "bg-secondary-container/40 text-on-secondary-container font-semibold"
                              : "text-on-surface hover:bg-surface-container-high"
                          }`}
                        >
                          <span>{item.label}</span>
                          {!item.ready && (
                            <span className="text-on-surface-variant text-[10px] uppercase">
                              Soon
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-outline-variant/40 bg-surface/90 sticky top-0 z-10 flex items-center justify-between border-b px-4 py-3 backdrop-blur md:px-6">
          <div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Signed in as</p>
            <p className="font-body-md text-body-md text-on-surface font-medium">
              {user.displayName ?? user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="font-label-caps text-label-caps border-outline-variant/50 text-on-surface inline-flex items-center gap-2 rounded-lg border px-3 py-2 uppercase tracking-wider"
          >
            <MaterialIcon name="logout" className="text-base" />
            Log out
          </button>
        </header>
        <main className="px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
