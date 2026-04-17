import axiosInstance from './axiosInstance';

export const getMyLease = () => axiosInstance.get('/leases/my-lease');
export const getLandlordLeases = (since) => axiosInstance.get(`/leases/landlord/all${since ? `?since=${encodeURIComponent(since)}` : ''}`);
export const createLease = (payload) => axiosInstance.post('/leases', payload);
