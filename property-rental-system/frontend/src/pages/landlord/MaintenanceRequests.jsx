import { useCallback, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { landlordLinks } from '../../utils/navLinks';
import { getLandlordMaintenance, updateMaintenanceStatus } from '../../api/maintenanceAPI';
import usePolling from '../../hooks/usePolling';

function MaintenanceRequests() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const { data } = await getLandlordMaintenance();
      setRequests(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load maintenance requests');
    }
  }, []);

  usePolling(load, 5000, true);

  return (
    <DashboardLayout links={landlordLinks}>
      <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
        <h1 className="text-xl font-semibold">Maintenance Requests</h1>
        {error && <p className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-600">{error}</p>}
        <div className="mt-3 space-y-2">{requests.map((r) => <div key={r._id} className="rounded-lg border p-3 dark:border-slate-700">{r.title} - {r.status}<button onClick={async () => { try { await updateMaintenanceStatus(r._id, { status: 'approved' }); await load(); } catch (err) { setError(err.response?.data?.message || 'Failed to approve request'); } }} className="ml-2 text-primary-600">Approve</button></div>)}</div>
      </div>
    </DashboardLayout>
  );
}

export default MaintenanceRequests;
