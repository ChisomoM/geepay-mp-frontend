const FEATURES = [
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
      </svg>
    ),
    label: 'Natural Finish',
  },
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-8.659 5.171m12.02-5.171a12.06 12.06 0 00-8.659-5.171m0 0a6.01 6.01 0 00-1.5.189M12 12.75V6.75m0 0a6.01 6.01 0 011.5.189M12 6.75a6.01 6.01 0 00-1.5-.189" />
      </svg>
    ),
    label: 'Eco Innovation',
  },
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
      </svg>
    ),
    label: 'Sustainable Materials',
  },
];

export function FeaturePills() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        {FEATURES.map((f) => (
          <div
            key={f.label}
            className="flex items-center justify-center gap-2.5 rounded-full bg-sage px-6 py-3.5 text-sm font-medium text-forest"
          >
            {f.icon}
            {f.label}
          </div>
        ))}
      </div>
    </section>
  );
}
