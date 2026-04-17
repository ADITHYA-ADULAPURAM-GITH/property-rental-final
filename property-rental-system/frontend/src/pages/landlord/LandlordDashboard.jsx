import { useCallback, useMemo, useState } from 'react';
import { DollarSign, Home, Users, Wrench } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import DashboardLayout from '../../components/common/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import { landlordLinks } from '../../utils/navLinks';
import { getMyProperties } from '../../api/propertyAPI';
import { getLandlordLeases } from '../../api/leaseAPI';
import { getLandlordPayments, getLandlordPendingPayments } from '../../api/paymentAPI';
import { getLandlordMaintenance } from '../../api/maintenanceAPI';
import { getLandlordRequests, updateRentalRequest } from '../../api/requestAPI';
import usePolling from '../../hooks/usePolling';

function LandlordDashboard() {
  const [data, setData] = useState({
    properties: [],
    leases: [],
    payments: [],
    pending: [],
    maintenance: [],
    requests: [],
  });

  const load = useCallback(async () => {
    const [p, l, pay, pending, m, requestsRes] = await Promise.all([
      getMyProperties(),
      getLandlordLeases(),
      getLandlordPayments(),
      getLandlordPendingPayments(),
      getLandlordMaintenance(),
      getLandlordRequests(),
    ]);
    setData({
      properties: p.data.data,
      leases: l.data.data,
      payments: pay.data.data,
      pending: pending.data.data,
      maintenance: m.data.data,
      requests: requestsRes.data.data,
    });
  }, []);

  usePolling(load, 5000, true);

  const revenue = useMemo(() => data.payments.filter((x) => x.status === 'paid').reduce((sum, p) => sum + p.amount, 0), [data.payments]);
  const chart = useMemo(() => {
    const map = new Map();
    data.payments.forEach((p) => map.set(p.month, (map.get(p.month) || 0) + p.amount));
    return [...map.entries()].slice(-6).map(([month, amount]) => ({ month, amount }));
  }, [data.payments]);

  return (
    <DashboardLayout links={landlordLinks}>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Properties" value={data.properties.length} icon={Home} />
        <StatCard title="Active Tenants" value={data.leases.length} icon={Users} />
        <StatCard title="Revenue" value={`? ${revenue}`} icon={DollarSign} color="success" />
        <StatCard title="Pending Payments" value={data.pending.length} icon={Wrench} color="warning" />
      </section>
      <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-900">
        <h2 className="mb-3 text-lg font-semibold">Income Trend</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="amount" fill="#4f46e5" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-900">
        <h2 className="mb-3 text-lg font-semibold">Requests</h2>
        <div className="space-y-2">
          {data.requests.slice(0, 8).map((request) => (
            <div key={request._id} className="flex items-center justify-between rounded-lg border p-2 text-sm dark:border-slate-700">
              <div>
                {request.propertyId?.title} - {request.tenantId?.name} ({request.status})
              </div>
              {request.status === 'pending' && (
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await updateRentalRequest(request._id, 'approved');
                      await load();
                    }}
                    className="rounded bg-green-600 px-2 py-1 text-white"
                  >
                    Approve
                  </button>
                  <button
                    onClick={async () => {
                      await updateRentalRequest(request._id, 'rejected');
                      await load();
                    }}
                    className="rounded bg-red-600 px-2 py-1 text-white"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
          {!data.requests.length && <p className="text-sm text-slate-500">No incoming requests.</p>}
        </div>
      </section>
    </DashboardLayout>
  );
}

export default LandlordDashboard;
