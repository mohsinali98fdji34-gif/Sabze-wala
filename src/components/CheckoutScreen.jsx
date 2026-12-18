import { useState } from "react";
import { ArrowLeft, CheckCircle2, CreditCard, MapPin, Smartphone, Truck, AlertCircle } from "lucide-react";

export default function CheckoutScreen({
  items,
  subtotal,
  deliveryAreas,
  user,
  settings,
  onBack,
  onPlaceOrder,
}) {
  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0] || null;

  const [editingAddress, setEditingAddress] = useState(!defaultAddr);
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerPhone, setCustomerPhone] = useState(defaultAddr?.phone || user?.phone || "");
  const [areaId, setAreaId] = useState(
    defaultAddr?.areaId || deliveryAreas[0]?.id || "lahore-central"
  );
  const [street, setStreet] = useState(
    defaultAddr ? `${defaultAddr.street}, ${defaultAddr.city}` : "Model Town, Lahore, Pakistan"
  );
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const activeArea =
    deliveryAreas.find((a) => a.id === areaId) || deliveryAreas[0] || { charge: 0, minOrder: 0, name: "Lahore, Pakistan" };
  const deliveryFee = Number(activeArea.charge || 0);
  const grandTotal = subtotal + deliveryFee;
  const belowMinOrder = subtotal < Number(activeArea.minOrder || 0);

  const paymentOptions = [
    {
      id: "cod",
      label: "Cash on Delivery",
      sub: "Pay cash when your fresh produce arrives",
      icon: Truck,
      enabled: settings?.paymentOptions?.cod !== false,
    },
    {
      id: "online",
      label: "Online Payment",
      sub: "Card gateway ready (live merchant connect before launch)",
      icon: CreditCard,
      enabled: settings?.paymentOptions?.online !== false,
    },
    {
      id: "wallet",
      label: "EasyPaisa / JazzCash",
      sub: "Mobile wallet checkout option",
      icon: Smartphone,
      enabled: settings?.paymentOptions?.wallet !== false,
    },
  ].filter((p) => p.enabled);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (belowMinOrder) {
      setError(`Minimum order for ${activeArea.name} is Rs. ${activeArea.minOrder}.`);
      return;
    }
    setSubmitting(true);
    try {
      await onPlaceOrder({
        items: items.map((i) => ({ productId: i.product.id, qty: i.qty })),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        address: street.trim(),
        areaId: activeArea.id,
        paymentMethod,
      });
    } catch (err) {
      setError(err.message || "Could not place order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl pb-24 md:py-4 md:px-6">
      <div className="flex items-center gap-2.5 bg-[#16a34a] px-4 py-3.5 text-white md:rounded-2xl">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to cart"
          className="rounded-xl bg-white/15 p-1.5 hover:bg-white/25"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-black">Checkout</h1>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4 px-3.5 md:px-0">
        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Delivery Address Section matching Screen 07 Mockup */}
        <section className="sabzi-card-4d rounded-2xl border border-white/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-[#112a18]">Delivery Address</h2>
            <button
              type="button"
              onClick={() => setEditingAddress((v) => !v)}
              className="text-xs font-extrabold text-[#16a34a] hover:underline"
            >
              {editingAddress ? "Done" : "Change"}
            </button>
          </div>

          {!editingAddress && customerName && customerPhone && street ? (
            <div className="flex items-start gap-2.5 rounded-xl bg-[#f4fbf4] p-3 border border-green-100">
              <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#16a34a]" />
              <div className="text-xs">
                <p className="font-black text-[#112a18]">
                  {customerName} • {customerPhone}
                </p>
                <p className="mt-0.5 font-semibold text-slate-600">{street}</p>
                <p className="mt-0.5 text-[11px] font-bold text-green-700">
                  Zone: {activeArea.name} ({activeArea.eta})
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {user?.addresses?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {user.addresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setStreet(`${addr.street}, ${addr.city}`);
                        setAreaId(addr.areaId || areaId);
                        setCustomerPhone(addr.phone || customerPhone);
                      }}
                      className="rounded-xl border border-green-200 bg-green-50 px-3 py-1.5 text-[11px] font-extrabold text-[#15803d] hover:bg-green-100"
                    >
                      Use {addr.label}: {addr.street}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-extrabold text-slate-600">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Mohsin Ali"
                    className="mt-1 w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold text-slate-600">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. +92 300 9876543"
                    className="mt-1 w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none focus:border-green-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-slate-600">Delivery Area *</label>
                <select
                  value={areaId}
                  onChange={(e) => setAreaId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-green-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-green-600"
                >
                  {deliveryAreas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} — {a.charge === 0 ? "Free Delivery" : `Rs. ${a.charge} Fee`} (Min Rs. {a.minOrder})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-slate-600">Street / House Address *</label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="House #, Block, Street, City"
                  className="mt-1 w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none focus:border-green-600"
                />
              </div>
            </div>
          )}
        </section>

        {/* Payment Method matching Screen 07 Mockup */}
        <section className="sabzi-card-4d rounded-2xl border border-white/80 p-4 space-y-2.5">
          <h2 className="text-sm font-black text-[#112a18]">Payment Method</h2>

          {paymentOptions.map((opt) => {
            const Icon = opt.icon;
            const active = paymentMethod === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPaymentMethod(opt.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-green-500 bg-[#f0fdf4]"
                    : "border-slate-200 bg-white hover:border-green-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      active ? "bg-[#16a34a] text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <div className="text-xs font-black text-[#112a18]">{opt.label}</div>
                    <div className="text-[11px] font-medium text-slate-500">{opt.sub}</div>
                  </div>
                </div>

                {active ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16a34a]" />
                ) : (
                  <span className="h-5 w-5 shrink-0 rounded-full border-2 border-slate-300" />
                )}
              </button>
            );
          })}
        </section>

        {/* Order Summary + Place Order */}
        <section className="sabzi-card-4d rounded-2xl border border-white/80 p-4 space-y-2">
          <h2 className="text-sm font-black text-[#112a18]">Order Summary ({items.length} items)</h2>
          <div className="flex justify-between text-xs font-semibold text-slate-600">
            <span>Produce Subtotal</span>
            <span className="font-bold text-[#112a18]">Rs. {subtotal}</span>
          </div>
          <div className="flex justify-between text-xs font-semibold text-slate-600">
            <span>Delivery Charges ({activeArea.name})</span>
            <span className="font-bold text-[#16a34a]">
              {deliveryFee === 0 ? "FREE" : `Rs. ${deliveryFee}`}
            </span>
          </div>
          {belowMinOrder && (
            <p className="text-[11px] font-bold text-red-600">
              Add Rs. {activeArea.minOrder - subtotal} more to meet the Rs. {activeArea.minOrder} minimum order for this area.
            </p>
          )}
          <div className="flex justify-between border-t border-green-100 pt-2.5 text-base font-black text-[#112a18]">
            <span>Total Payable</span>
            <span className="text-[#16a34a]">Rs. {grandTotal}</span>
          </div>

          <button
            type="submit"
            disabled={submitting || belowMinOrder}
            className="sabzi-btn-4d mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#22c55e] to-[#15803d] py-3.5 text-sm font-black text-white hover:brightness-105 disabled:cursor-not-allowed disabled:bg-slate-300 transition"
          >
            <CheckCircle2 className="h-4.5 w-4.5" />
            <span>{submitting ? "Placing Order..." : `Place Order • Rs. ${grandTotal}`}</span>
          </button>
        </section>
      </form>
    </div>
  );
}
