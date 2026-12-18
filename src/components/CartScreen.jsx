import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

export default function CartScreen({
  items,
  subtotal,
  onBack,
  onUpdateQty,
  onClearCart,
  onCheckout,
  onBrowse,
}) {
  return (
    <div className="mx-auto max-w-3xl pb-24 md:py-4 md:px-6">
      {/* Green Header matching Screen 06 Mockup */}
      <div className="flex items-center justify-between bg-[#16a34a] px-4 py-3.5 text-white md:rounded-2xl">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="rounded-xl bg-white/15 p-1.5 hover:bg-white/25"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-black">My Cart</h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            aria-label="Clear cart"
            className="rounded-xl bg-white/15 p-1.5 hover:bg-white/25"
          >
            <Trash2 className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="sabzi-card-4d mx-3.5 mt-6 rounded-3xl border border-dashed border-green-300 p-10 text-center md:mx-0">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-[#16a34a]">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-3 text-lg font-black text-[#112a18]">Your cart is empty</h2>
          <p className="mt-1 text-xs font-medium text-slate-500">
            Add fresh tomatoes, potatoes, fruits, or leafy greens to start your order.
          </p>
          <button
            type="button"
            onClick={onBrowse}
            className="mt-5 rounded-full bg-[#16a34a] px-6 py-2.5 text-xs font-black text-white shadow-sm hover:bg-[#15803d]"
          >
            Browse Fresh Produce
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3 px-3.5 md:px-0">
          {items.map(({ product, qty, lineTotal }) => (
            <div
              key={product.id}
              className="sabzi-card-4d flex items-center justify-between gap-3 rounded-2xl border border-white/80 p-3.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-green-50 bg-white p-1">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-black text-[#112a18]">{product.name}</h3>
                  <p className="text-xs font-bold text-slate-500">
                    Rs. {product.price}/{product.unit}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, -1)}
                      aria-label="Decrease quantity"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-green-200 bg-green-50 font-black text-[#15803d]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-5 text-center text-xs font-black text-[#112a18]">
                      {qty}
                    </span>
                    <button
                      type="button"
                      disabled={qty >= product.stock}
                      onClick={() => onUpdateQty(product.id, 1)}
                      aria-label="Increase quantity"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-green-200 bg-green-50 font-black text-[#15803d] disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onUpdateQty(product.id, -qty)}
                  aria-label={`Remove ${product.name}`}
                  className="text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <span className="text-sm font-black text-[#112a18]">Rs. {lineTotal}</span>
              </div>
            </div>
          ))}

          {/* Totals Card matching Screen 06 Mockup */}
          <div className="sabzi-card-4d mt-4 rounded-2xl border border-white/80 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Items Subtotal</span>
              <span className="font-bold text-[#112a18]">Rs. {subtotal}</span>
            </div>
            <div className="flex items-center justify-between border-t border-green-100 pt-3 text-base font-black text-[#112a18]">
              <span>Total Amount</span>
              <span className="text-[#16a34a]">Rs. {subtotal}</span>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="sabzi-btn-4d flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#22c55e] to-[#15803d] py-3.5 text-sm font-black text-white hover:brightness-105 active:scale-[0.99] transition"
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              <span>Checkout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
