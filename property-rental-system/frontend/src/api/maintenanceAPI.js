import axiosInstance from './axiosInstance';

export const createMaintenance = (payload) => axiosInstance.post('/maintenance', payload);
export const getMyMaintenance = (since) => axiosInstance.get(`/maintenance/my-requests${since ? `?since=${encodeURIComponent(since)}` : ''}`);
export const getLandlordMaintenance = (since) => axiosInstance.get(`/maintenance/landlord/all${since ? `?since=${encodeURIComponent(since)}` : ''}`);
export const updateMaintenanceStatus = (id, payload) => axiosInstance.patch(`/maintenance/${id}/status`, payload);
export const updateMaintenance = (id, payload) => axiosInstance.patch(`/maintenance/${id}`, payload);
export const deleteMaintenance = (id) => axiosInstance.delete(`/maintenance/${id}`);
