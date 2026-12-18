import { useState } from "react";
import { Check, CheckCircle2, Clock, Package, RefreshCw, Truck } from "lucide-react";

const ORDER_STEPS = [
  { key: "new", label: "Order Received" },
  { key: "accepted", label: "Order Accepted" },
  { key: "preparing", label: "Freshly Packed" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

export default function OrderSuccessScreen({
  order,
  onRefreshTrack,
  onContinueShopping,
}) {
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  if (!order) return null;

  const currentIdx = ORDER_STEPS.findIndex((s) => s.key === order.status);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefreshTrack(order.id);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 pb-24">
      <div className="sabzi-border-4d rounded-3xl">
        <div className="rounded-[22px] bg-gradient-to-b from-white/95 via-[#f7fdf7]/95 to-[#eefaf0]/95 backdrop-blur-md p-6 text-center">
        {/* Big Green Checkmark matching Screen 08 Mockup */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#16a34a] text-white shadow-lg shadow-green-600/30">
          <Check className="h-10 w-10 stroke-[3.2]" />
        </div>

        <h1 className="mt-4 text-2xl font-black text-[#112a18]">Order Placed!</h1>
        <p className="mt-1 text-xs font-semibold text-slate-600">
          Your fresh vegetables will be delivered soon.
        </p>

        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-1.5 text-xs font-black text-[#15803d]">
          <span>Order #{order.id}</span>
          <span>•</span>
          <span>Rs. {order.total}</span>
        </div>

        {/* Order Details Summary */}
        <div className="mt-5 rounded-2xl border border-green-100 bg-white p-4 text-left text-xs space-y-2">
          <div className="flex justify-between font-bold text-[#112a18]">
            <span>Delivery Area</span>
            <span>{order.areaName}</span>
          </div>
          <div className="flex justify-between font-semibold text-slate-600">
            <span>Estimated Arrival</span>
            <span className="font-bold text-[#16a34a]">{order.eta || "35 – 50 mins"}</span>
          </div>
          <div className="border-t border-green-50 pt-2 space-y-1">
            {(order.items || []).map((item) => (
              <div key={item.productId} className="flex justify-between text-slate-700 font-semibold">
                <span>
                  {item.qty} {item.unit} × {item.name}
                </span>
                <span className="font-bold text-[#112a18]">Rs. {item.subtotal}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => setTrackingOpen((v) => !v)}
            className="sabzi-btn-4d flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-b from-[#22c55e] to-[#15803d] py-3.5 text-sm font-black text-white hover:brightness-105"
          >
            <CheckCircle2 className="h-4.5 w-4.5" />
            <span>{trackingOpen ? "Hide Order Tracker" : "Track Order"}</span>
          </button>

          <button
            type="button"
            onClick={onContinueShopping}
            className="flex-1 rounded-2xl border border-green-200 bg-white py-3.5 text-sm font-black text-[#14532d] hover:bg-green-50"
          >
            Back to Store
          </button>
        </div>

        {trackingOpen && (
          <div className="mt-5 rounded-2xl border border-green-200 bg-white p-4 text-left">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-black text-[#14532d]">
                <Truck className="h-4 w-4 text-[#16a34a]" /> Live Order Tracking
              </h2>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-bold text-[#15803d] hover:bg-green-100"
              >
                <RefreshCw className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`} /> Refresh
              </button>
            </div>

            {order.status === "cancelled" ? (
              <p className="rounded-xl bg-red-50 p-3 text-xs font-bold text-red-700">
                This order was cancelled.
              </p>
            ) : (
              <div className="space-y-3">
                {ORDER_STEPS.map((st, idx) => {
                  const done = currentIdx >= idx;
                  return (
                    <div key={st.key} className="flex items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                          done ? "bg-[#16a34a] text-white" : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {done ? <Check className="h-4 w-4" /> : <Clock className="h-3.5 w-3.5" />}
                      </span>
                      <div className="flex-1">
                        <p className={`text-xs font-black ${done ? "text-[#112a18]" : "text-slate-400"}`}>
                          {st.label}
                        </p>
                      </div>
                      {idx === currentIdx && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-black text-green-800">
                          <Package className="h-3 w-3" /> Current
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
