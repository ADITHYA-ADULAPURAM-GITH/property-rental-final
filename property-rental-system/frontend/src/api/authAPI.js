import axiosInstance from './axiosInstance';

export const loginAPI = (payload) => axiosInstance.post('/auth/login', payload);
export const registerAPI = (payload) => axiosInstance.post('/auth/register', payload);
export const meAPI = () => axiosInstance.get('/auth/me');
export const logoutAPI = (refreshToken) => axiosInstance.post('/auth/logout', { refreshToken });
export const switchRoleAPI = () => axiosInstance.patch('/auth/switch-role');
export const updateProfileAPI = (payload) => axiosInstance.patch('/auth/profile', payload);
