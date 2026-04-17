import axiosInstance from './axiosInstance';

export const getUsers = (role) => axiosInstance.get(`/users${role ? `?role=${role}` : ''}`);
