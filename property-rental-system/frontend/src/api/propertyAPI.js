import axiosInstance from './axiosInstance';

export const getMyProperties = (since) => axiosInstance.get(`/properties/mine${since ? `?since=${encodeURIComponent(since)}` : ''}`);
export const getAvailableProperties = (since) => axiosInstance.get(`/properties${since ? `?since=${encodeURIComponent(since)}` : ''}`);
export const getPropertyById = (id) => axiosInstance.get(`/properties/${id}`);
export const createProperty = (payload) => axiosInstance.post('/properties', payload);
export const updateProperty = (id, payload) => axiosInstance.patch(`/properties/${id}`, payload);
export const deleteProperty = (id) => axiosInstance.delete(`/properties/${id}`);
export const assignTenant = (id, tenantId) => axiosInstance.patch(`/properties/${id}/assign-tenant`, { tenantId });
