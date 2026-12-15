/** Branded launch splash handed to <MobileSplashGate> for the iOS shell. Text-only — there is no
 *  brand splash image asset yet (see mobile/README.md "App icon + splash"); it matches the #020617
 *  app background so it blends into the native launch screen with no white flash. Inert on web
 *  (the gate renders children immediately off a native shell). */
export default function CbSplash() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#020617] text-white">
      <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#B01C24] mb-3">
        The Crimson Bench
      </p>
      <p className="font-serif text-2xl tracking-tight text-slate-100">Loading your bench…</p>
    </div>
  )
}
