import { useEffect } from "react";
import SabziLogo from "./SabziLogo";

export default function SplashScreen({ onFinish }) {
  useEffect(() => {
    const id = window.setTimeout(() => {
      onFinish();
    }, 1550);
    return () => window.clearTimeout(id);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-gradient-to-b from-[#ecfdf5]/95 via-[#bbf7d0]/95 to-[#16a34a]/95 backdrop-blur-md px-6 py-10 text-center">
      <div className="pt-4">
        <SabziLogo size="lg" showTagline />
      </div>

      <div className="relative my-4 flex flex-col items-center w-full max-w-sm">
        {/* 5D Orbital Halo & Tilted Ring Around Produce Basket */}
        <span
          aria-hidden="true"
          className="sabzi-orbit-3d pointer-events-none absolute -bottom-4 h-36 w-72 rounded-full border-2 border-white/70 shadow-[0_0_28px_rgba(255,255,255,0.5)]"
        />
        <div className="sabzi-border-5d sabzi-float-5d relative z-10 w-full rounded-3xl">
          <div className="overflow-hidden rounded-[21.5px] bg-white">
            <img
              src="/images/hero-produce.jpg"
              alt="Fresh organic vegetables basket"
              className="h-56 w-full object-cover sm:h-64"
            />
          </div>
        </div>
        <span
          aria-hidden="true"
          className="sabzi-shadow-5d pointer-events-none mt-4 h-3.5 w-52 rounded-full bg-emerald-950/35 blur-md"
        />
        <p className="mt-4 font-serif text-xl italic font-bold text-[#052e16] drop-shadow-2xs">
          Eat Fresh... Live Healthy...
        </p>
      </div>

      <div className="w-full max-w-xs space-y-3 pb-4">
        <div className="mx-auto h-2 w-full overflow-hidden rounded-full bg-white/45 p-0.5 shadow-inner">
          <div className="sabzi-splash-progress h-full rounded-full bg-white" />
        </div>
        <div className="flex items-center justify-between text-xs font-bold text-white">
          <span>Loading 4D fresh farm catalog...</span>
          <button
            type="button"
            onClick={onFinish}
            className="rounded-full bg-white/25 px-3 py-1 font-extrabold hover:bg-white/35"
          >
            Skip →
          </button>
        </div>
      </div>
    </div>
  );
}
