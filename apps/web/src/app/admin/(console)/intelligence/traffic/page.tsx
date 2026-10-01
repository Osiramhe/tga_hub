import Link from "next/link";

export default function AdminTrafficPlaceholderPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-display-md text-display-md text-on-surface font-bold">
        Traffic analytics
      </h1>
      <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
        Detailed traffic breakdowns (sources, landing pages, funnel tables) ship in Phase 4. The{" "}
        <Link href="/admin" className="text-secondary underline-offset-2 hover:underline">
          dashboard overview
        </Link>{" "}
        already uses live attribution session and visit data.
      </p>
    </div>
  );
}
