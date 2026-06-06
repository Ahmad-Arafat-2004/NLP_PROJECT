export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  className = '',
  type = 'button',
  loading = false,
}) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-300 cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'text-white shadow-meu-sm hover:shadow-meu active:scale-95',
    secondary: 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50 active:scale-95',
    ghost: 'text-gray-500 hover:text-gray-900 hover:bg-gray-100 active:scale-95',
    danger: 'bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 hover:border-red-300 active:scale-95',
    outline: 'border text-meu-red hover:bg-red-50 active:scale-95',
  };

  const primaryStyle = variant === 'primary'
    ? { background: 'linear-gradient(135deg, #8E1F33 0%, #9B283C 60%, #C84B5C 100%)' }
    : variant === 'outline'
    ? { borderColor: '#9B283C', color: '#9B283C' }
    : {};

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
    xl: 'px-10 py-4 text-lg',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={primaryStyle}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {loading && <span className="w-4 h-4 spinner" />}
      {children}
    </button>
  );
}
