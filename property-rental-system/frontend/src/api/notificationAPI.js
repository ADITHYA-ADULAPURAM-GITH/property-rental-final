import axiosInstance from './axiosInstance';

export const getNotifications = (since) => axiosInstance.get(`/notifications${since ? `?since=${encodeURIComponent(since)}` : ''}`);
export const markNotificationRead = (id) => axiosInstance.patch(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => axiosInstance.patch('/notifications/read-all');
export const deleteNotification = (id) => axiosInstance.delete(`/notifications/${id}`);
export const getUnreadNotificationsCount = () => axiosInstance.get('/notifications/unread-count');
