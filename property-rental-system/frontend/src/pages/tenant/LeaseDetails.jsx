import { useCallback, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { tenantLinks } from '../../utils/navLinks';
import { getMyLease } from '../../api/leaseAPI';
import usePolling from '../../hooks/usePolling';

function LeaseDetails() {
  const [lease, setLease] = useState(null);
  const load = useCallback(async () => {
    const { data } = await getMyLease();
    setLease(data.data);
  }, []);
  usePolling(load, 5000, true);

  return (
    <DashboardLayout links={tenantLinks}>
      <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-900">
        <h1 className="text-xl font-semibold">Lease Details</h1>
        {lease ? (
          <div className="mt-3 space-y-1">
            <p>Property: {lease.property?.title}</p>
            <p>Monthly Rent: ?{lease.monthlyRent}</p>
            <p>Status: {lease.status}</p>
          </div>
        ) : (
          <p className="mt-2 text-slate-500">No active lease.</p>
        )}
      </div>
    </DashboardLayout>
  );
}

export default LeaseDetails;
