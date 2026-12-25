// A J written as one stroke, with the mark of a finished hour beside it.
export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-serif text-[1.7rem] font-semibold leading-none tracking-tight ${className}`}>
      <svg viewBox="0 0 64 64" className="h-9 w-9" aria-hidden="true">
        <path d="M46 6v32a17 17 0 0 1-34 0" fill="none" stroke="currentColor" strokeWidth="12" />
        <path d="M10 6h23v12H10z" fill="#ff9a62" />
      </svg>
      Jornal
    </span>
  )
}
