function Toast({ toast }) {
  if (!toast) return null;
  const map = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    warning: 'bg-amber-500',
    info: 'bg-blue-600',
  };
  return <div className={`fixed bottom-4 right-4 z-50 rounded-xl px-4 py-3 text-white shadow-lg ${map[toast.type] || map.info}`}>{toast.message}</div>;
}

export default Toast;
