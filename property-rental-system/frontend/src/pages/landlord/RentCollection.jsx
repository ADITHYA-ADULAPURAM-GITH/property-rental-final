import { useCallback, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { landlordLinks } from '../../utils/navLinks';
import { generateDuePayments, getLandlordPayments, verifyPayment } from '../../api/paymentAPI';
import usePolling from '../../hooks/usePolling';

function RentCollection() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const { data } = await getLandlordPayments();
      setPayments(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load payments');
    }
  }, []);

  usePolling(load, 5000, true);

  return (
    <DashboardLayout links={landlordLinks}>
      <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
        <div className="flex items-center justify-between"><h1 className="text-xl font-semibold">Rent Collection</h1><button onClick={async () => { setLoading(true); try { await generateDuePayments(); await load(); } catch (err) { setError(err.response?.data?.message || 'Failed to generate dues'); } finally { setLoading(false); } }} className="rounded-xl bg-primary-600 px-4 py-2 text-white">{loading ? 'Generating...' : 'Generate Monthly Dues'}</button></div>
        {error && <p className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-600">{error}</p>}
        <div className="mt-3 space-y-2">{payments.map((p) => <div key={p._id} className="rounded-lg border p-3 dark:border-slate-700">{p.month} - {p.tenant?.name} - INR {p.amount} - {p.status} {p.status !== 'paid' && <button onClick={async () => { try { await verifyPayment(p._id); await load(); } catch (err) { setError(err.response?.data?.message || 'Failed to verify payment'); } }} className="ml-2 text-primary-600">Mark Paid</button>}</div>)}</div>
      </div>
    </DashboardLayout>
  );
}

export default RentCollection;
