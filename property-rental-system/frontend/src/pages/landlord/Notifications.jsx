import { useCallback, useMemo, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { landlordLinks } from '../../utils/navLinks';
import { getNotifications, markAllNotificationsRead } from '../../api/notificationAPI';
import usePolling from '../../hooks/usePolling';

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [since, setSince] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const { data } = await getNotifications(since || undefined);
      if (!since) setNotifications(data.data);
      else if (data.data.length) setNotifications((prev) => [...data.data, ...prev]);
      if (data.data.length) setSince(new Date().toISOString());
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load notifications');
    }
  }, [since]);

  usePolling(load, 5000, true);

  const unread = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);

  return (
    <DashboardLayout links={landlordLinks}>
      <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Notifications ({unread} unread)</h1>
          <button onClick={async () => { await markAllNotificationsRead(); await load(); }} className="rounded-xl border px-3 py-1">Mark all read</button>
        </div>
        {error && <p className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-600">{error}</p>}
        <div className="mt-3 space-y-2">{notifications.map((n) => <div key={n._id} className="rounded-lg border p-3 dark:border-slate-700">{n.title}</div>)}</div>
      </div>
    </DashboardLayout>
  );
}

export default Notifications;
