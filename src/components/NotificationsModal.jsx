import { Bell, CheckCheck, X } from "lucide-react";

export default function NotificationsModal({ open, notifications, onClose, onMarkAllRead }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#16a34a] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            <h2 className="text-base font-black">Order Notifications</h2>
          </div>
          <div className="flex items-center gap-2">
            {notifications.some((n) => !n.read) && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold hover:bg-white/30"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Read all
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="rounded-xl bg-white/15 p-1.5 hover:bg-white/25"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-2.5">
          {notifications.length === 0 ? (
            <p className="py-8 text-center text-xs font-semibold text-slate-500">
              No notifications yet. Order status updates (received, preparing, dispatched, delivered) appear here.
            </p>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-2xl border p-3.5 ${
                  n.read
                    ? "border-slate-100 bg-slate-50/70"
                    : "border-green-200 bg-[#f0fdf4]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-[#14532d]">{n.title}</span>
                  <span className="text-[10px] font-semibold text-slate-400">
                    {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-slate-600">{n.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
