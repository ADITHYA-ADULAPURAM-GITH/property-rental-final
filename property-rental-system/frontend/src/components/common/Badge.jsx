function Badge({ label, variant = 'gray' }) {
  const styles = {
    green: 'bg-green-100 text-green-700',
    yellow: 'bg-amber-100 text-amber-700',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-blue-100 text-blue-700',
    gray: 'bg-slate-100 text-slate-700',
  };
  return <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[variant] || styles.gray}`}>{label}</span>;
}

export default Badge;
