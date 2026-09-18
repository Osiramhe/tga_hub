import { NotificationSubscribe } from "@/components/attribution/notification-subscribe";

export function NotificationSection() {
  return (
    <section
      id="notification-opt-in"
      className="px-gutter-sm lg:px-gutter-lg mx-auto w-full max-w-7xl py-8"
    >
      <div className="bg-surface-container-low rounded-xl p-6 shadow-sm">
        <NotificationSubscribe />
      </div>
    </section>
  );
}
