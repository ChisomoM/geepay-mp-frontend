const VARIANTS = {
  primary: 'bg-forest text-cream hover:bg-forest-dark disabled:opacity-60',
  secondary: 'border border-cream-dark bg-white text-charcoal hover:bg-cream',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  ghost: 'text-forest-muted hover:bg-cream',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-xl font-semibold transition focus:outline-none focus:ring-2 focus:ring-forest/30 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
