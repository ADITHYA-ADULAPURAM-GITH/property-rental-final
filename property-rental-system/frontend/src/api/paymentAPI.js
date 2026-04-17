import axiosInstance from './axiosInstance';

export const submitPayment = (payload) => axiosInstance.post('/payments', payload);
export const getMyPayments = (since) => axiosInstance.get(`/payments/my-payments${since ? `?since=${encodeURIComponent(since)}` : ''}`);
export const getLandlordPayments = (since) => axiosInstance.get(`/payments/landlord/all${since ? `?since=${encodeURIComponent(since)}` : ''}`);
export const getLandlordPendingPayments = () => axiosInstance.get('/payments/landlord/pending');
export const generateDuePayments = () => axiosInstance.post('/payments/generate-due');
export const verifyPayment = (id) => axiosInstance.patch(`/payments/${id}/verify`);
