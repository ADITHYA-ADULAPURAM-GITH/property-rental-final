import { useCallback, useState } from 'react';
import { Home, MessageCircle, Wallet, Wrench } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import { tenantLinks } from '../../utils/navLinks';
import { getMyLease } from '../../api/leaseAPI';
import { getMyPayments } from '../../api/paymentAPI';
import { getMyMaintenance } from '../../api/maintenanceAPI';
import { getUnreadMessageCount } from '../../api/messageAPI';
import { getTenantRequests } from '../../api/requestAPI';
import usePolling from '../../hooks/usePolling';

function TenantDashboard() {
  const [stats, setStats] = useState({
    lease: null,
    payment: null,
    maintenanceCount: 0,
    unreadMessages: 0,
    requests: [],
  });

  const fetchData = useCallback(async () => {
    const [leaseRes, payRes, maintenanceRes, unreadRes, requestRes] = await Promise.all([
      getMyLease(),
      getMyPayments(),
      getMyMaintenance(),
      getUnreadMessageCount(),
      getTenantRequests(),
    ]);
    setStats({
      lease: leaseRes.data.data,
      payment: payRes.data.data?.[0] || null,
      maintenanceCount: maintenanceRes.data.data.length,
      unreadMessages: unreadRes.data.data.count,
      requests: requestRes.data.data,
    });
  }, []);

  usePolling(fetchData, 5000, true);

  return (
    <DashboardLayout links={tenantLinks}>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Rent Status" value={stats.payment?.status?.toUpperCase() || 'N/A'} icon={Wallet} />
        <StatCard title="Lease" value={stats.lease?.property?.title || 'No active lease'} icon={Home} />
        <StatCard title="Open Maintenance" value={stats.maintenanceCount} icon={Wrench} />
        <StatCard title="Unread Messages" value={stats.unreadMessages} icon={MessageCircle} />
      </section>
      <section className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
        <h2 className="text-lg font-semibold">My Rental Requests</h2>
        <div className="mt-2 space-y-2">
          {stats.requests.slice(0, 5).map((request) => (
            <div key={request._id} className="rounded-lg border p-2 text-sm dark:border-slate-700">
              {request.propertyId?.title} - {request.status}
            </div>
          ))}
          {!stats.requests.length && <p className="text-sm text-slate-500">No requests yet.</p>}
        </div>
      </section>
    </DashboardLayout>
  );
}

export default TenantDashboard;
