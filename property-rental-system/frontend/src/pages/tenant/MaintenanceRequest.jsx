import { useCallback, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { tenantLinks } from '../../utils/navLinks';
import { createMaintenance, getMyMaintenance } from '../../api/maintenanceAPI';
import usePolling from '../../hooks/usePolling';

function MaintenanceRequest() {
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', category: 'other', priority: 'medium' });

  const load = useCallback(async () => {
    const { data } = await getMyMaintenance();
    setRequests(data.data);
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    await createMaintenance(form);
    setForm({ title: '', description: '', category: 'other', priority: 'medium' });
    await load();
  };

  usePolling(load, 5000, true);

  return (
    <DashboardLayout links={tenantLinks}>
      <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-900">
        <h1 className="text-xl font-semibold">Maintenance Requests</h1>
        <input className="mt-3 w-full rounded-xl border p-2 dark:border-slate-700 dark:bg-slate-800" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Issue title" required />
        <textarea className="mt-2 w-full rounded-xl border p-2 dark:border-slate-700 dark:bg-slate-800" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" required />
        <button className="mt-2 rounded-xl bg-primary-600 px-4 py-2 text-white">Submit</button>
      </form>
      <div className="mt-4 space-y-2">
        {requests.map((r) => <div key={r._id} className="rounded-lg bg-white p-3 shadow-sm dark:bg-slate-900">{r.title} - {r.status}</div>)}
      </div>
    </DashboardLayout>
  );
}

export default MaintenanceRequest;
