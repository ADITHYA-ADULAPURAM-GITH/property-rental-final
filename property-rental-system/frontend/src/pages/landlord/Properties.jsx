import { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { landlordLinks } from '../../utils/navLinks';
import { createProperty, deleteProperty, getMyProperties } from '../../api/propertyAPI';

function Properties() {
  const [properties, setProperties] = useState([]);
  const [form, setForm] = useState({ title: '', rentAmount: 0, type: 'apartment' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const { data } = await getMyProperties();
      setProperties(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load properties');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      setError('');
      await createProperty(form);
      setForm({ title: '', rentAmount: 0, type: 'apartment' });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout links={landlordLinks}>
      <form onSubmit={submit} className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
        <h1 className="text-xl font-semibold">Properties</h1>
        {error && <p className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-600">{error}</p>}
        <input className="mt-3 w-full rounded-xl border p-2 dark:border-slate-700 dark:bg-slate-800" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <input className="mt-2 w-full rounded-xl border p-2 dark:border-slate-700 dark:bg-slate-800" type="number" placeholder="Rent" value={form.rentAmount} onChange={(e) => setForm({ ...form, rentAmount: Number(e.target.value) })} required />
        <button disabled={loading} className="mt-2 rounded-xl bg-primary-600 px-4 py-2 text-white disabled:opacity-60">{loading ? 'Adding...' : 'Add Property'}</button>
      </form>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{properties.map((p) => <div key={p._id} className="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-900"><p className="font-semibold">{p.title}</p><p className="text-sm">INR {p.rentAmount}</p><button onClick={async () => { try { await deleteProperty(p._id); await load(); } catch (err) { setError(err.response?.data?.message || 'Delete failed'); } }} className="mt-2 text-sm text-red-600">Delete</button></div>)}</div>
    </DashboardLayout>
  );
}

export default Properties;
