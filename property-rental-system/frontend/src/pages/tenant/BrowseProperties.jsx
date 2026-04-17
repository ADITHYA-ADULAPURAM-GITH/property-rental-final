import { useCallback, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { tenantLinks } from '../../utils/navLinks';
import { getAvailableProperties } from '../../api/propertyAPI';
import { createRentalRequest, getTenantRequests } from '../../api/requestAPI';
import usePolling from '../../hooks/usePolling';

function BrowseProperties() {
  const [properties, setProperties] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const [propertiesRes, requestsRes] = await Promise.all([getAvailableProperties(), getTenantRequests()]);
      setProperties(propertiesRes.data.data);
      setRequests(requestsRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load properties');
    }
  }, []);

  usePolling(load, 5000, true);

  const requestMap = requests.reduce((acc, item) => {
    acc[item.propertyId?._id || item.propertyId] = item.status;
    return acc;
  }, {});

  const onRequest = async (propertyId) => {
    setLoading(true);
    try {
      setError('');
      await createRentalRequest(propertyId);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send rental request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout links={tenantLinks}>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {properties.map((property) => (
          <div key={property._id} className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
            <h2 className="text-lg font-semibold">{property.title}</h2>
            <p className="text-sm text-slate-500">
              {property.address?.city}, {property.address?.state}
            </p>
            <p className="mt-2 font-medium">₹{property.rentAmount}/month</p>
            <button
              onClick={() => onRequest(property._id)}
              disabled={loading || requestMap[property._id] === 'pending' || requestMap[property._id] === 'approved'}
              className="mt-3 rounded-xl bg-primary-600 px-3 py-2 text-white disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {loading
                ? 'Sending...'
                : requestMap[property._id] === 'pending'
                  ? 'Requested (pending)'
                  : requestMap[property._id] === 'approved'
                    ? 'Already approved'
                    : requestMap[property._id] === 'rejected'
                      ? 'Request Again'
                      : 'Request to Rent'}
            </button>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

export default BrowseProperties;
