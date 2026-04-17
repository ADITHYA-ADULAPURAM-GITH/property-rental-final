import { useCallback, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { tenantLinks } from '../../utils/navLinks';
import { getMyPayments, submitPayment } from '../../api/paymentAPI';
import usePolling from '../../hooks/usePolling';

function RentPayment() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const { data } = await getMyPayments();
    setPayments(data.data);
  }, []);

  const payNow = async () => {
    setLoading(true);
    try {
      await submitPayment({ method: 'mock' });
      await load();
    } finally {
      setLoading(false);
    }
  };

  usePolling(load, 5000, true);

  return (
    <DashboardLayout links={tenantLinks}>
      <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-900">
        <h1 className="text-xl font-semibold">Rent Payments</h1>
        <button onClick={payNow} disabled={loading} className="mt-3 rounded-xl bg-primary-600 px-4 py-2 text-white">{loading ? 'Processing...' : 'Pay Current Rent'}</button>
        <div className="mt-4 space-y-2">
          {payments.map((p) => <div key={p._id} className="rounded-lg border p-3 dark:border-slate-700">{p.month} - ?{p.amount} - {p.status}</div>)}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default RentPayment;
