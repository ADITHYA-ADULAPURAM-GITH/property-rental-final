import axiosInstance from './axiosInstance';

export const createRentalRequest = (propertyId) => axiosInstance.post('/requests', { propertyId });
export const getLandlordRequests = (since) =>
  axiosInstance.get(`/requests/landlord${since ? `?since=${encodeURIComponent(since)}` : ''}`);
export const getTenantRequests = (since) =>
  axiosInstance.get(`/requests/tenant${since ? `?since=${encodeURIComponent(since)}` : ''}`);
export const updateRentalRequest = (id, status) => axiosInstance.patch(`/requests/${id}`, { status });
