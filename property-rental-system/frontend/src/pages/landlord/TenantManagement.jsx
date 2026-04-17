import { useCallback, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { landlordLinks } from '../../utils/navLinks';
import { getLandlordLeases, createLease } from '../../api/leaseAPI';
import { getMyProperties } from '../../api/propertyAPI';
import { getUsers } from '../../api/userAPI';
import usePolling from '../../hooks/usePolling';

function TenantManagement() {
  const [leases, setLeases] = useState([]);
  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [form, setForm] = useState({ property: '', tenant: '', startDate: '', endDate: '', monthlyRent: 0 });

  const load = useCallback(async () => {
    const [l, p, t] = await Promise.all([getLandlordLeases(), getMyProperties(), getUsers('tenant')]);
    setLeases(l.data.data);
    setProperties(p.data.data);
    setTenants(t.data.data);
  }, []);

  usePolling(load, 5000, true);

  const submit = async (e) => {
    e.preventDefault();
    await createLease(form);
    await load();
  };

  return (
    <DashboardLayout links={landlordLinks}>
      <form onSubmit={submit} className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
        <h1 className="text-xl font-semibold">Tenant Management</h1>
        <select className="mt-2 w-full rounded-xl border p-2 dark:border-slate-700 dark:bg-slate-800" onChange={(e) => setForm({ ...form, property: e.target.value })} required>
          <option value="">Select property</option>{properties.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
        </select>
        <select className="mt-2 w-full rounded-xl border p-2 dark:border-slate-700 dark:bg-slate-800" onChange={(e) => setForm({ ...form, tenant: e.target.value })} required>
          <option value="">Select tenant</option>{tenants.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
        </select>
        <input className="mt-2 w-full rounded-xl border p-2 dark:border-slate-700 dark:bg-slate-800" type="date" onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
        <input className="mt-2 w-full rounded-xl border p-2 dark:border-slate-700 dark:bg-slate-800" type="date" onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
        <input className="mt-2 w-full rounded-xl border p-2 dark:border-slate-700 dark:bg-slate-800" type="number" placeholder="Rent" onChange={(e) => setForm({ ...form, monthlyRent: Number(e.target.value) })} required />
        <button className="mt-2 rounded-xl bg-primary-600 px-4 py-2 text-white">Create Rental</button>
      </form>
      <div className="mt-4 space-y-2">{leases.map((l) => <div key={l._id} className="rounded-lg bg-white p-3 shadow-sm dark:bg-slate-900">{l.tenant?.name} {'->'} {l.property?.title} ({l.status})</div>)}</div>
    </DashboardLayout>
  );
}

export default TenantManagement;
