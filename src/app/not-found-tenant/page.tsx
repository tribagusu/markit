export default function TenantNotFound() {
  return (
    <div className="min-h-full flex items-center justify-center bg-noise">
      <div className="text-center px-6">
        <div className="w-16 h-16 rounded-2xl bg-stone-200 flex items-center justify-center mx-auto mb-6">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#78716c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M16 16s-1.5-2-4-2-4 2-4 2" />
            <line x1="9" y1="9" x2="9.01" y2="9" />
            <line x1="15" y1="9" x2="15.01" y2="9" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
          College not found
        </h1>
        <p className="text-stone-500 text-sm mt-2 max-w-sm mx-auto">
          We couldn&apos;t find a college at this address. Check the URL and try again, or contact your administrator.
        </p>
      </div>
    </div>
  );
}
