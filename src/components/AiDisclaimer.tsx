// Operative, user-facing disclaimer shown with AI output (BUILD-SPEC §3.6 + §6.1 rider).
// This is a protective product term (CYA), not review meta-commentary.
export default function AiDisclaimer({ className = '' }: { className?: string }) {
  return (
    <p className={`text-[11px] leading-relaxed text-slate-400 dark:text-slate-500 ${className}`}>
      AI-generated from the inputs you provide. For general information only — not legal,
      financial, tax, or other professional advice, and not a substitute for a licensed
      advisor. Review before you act.
    </p>
  )
}
