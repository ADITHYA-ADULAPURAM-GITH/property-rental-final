import axiosInstance from './axiosInstance';

export const sendMessage = (payload) => axiosInstance.post('/messages/send', payload);
export const getConversations = () => axiosInstance.get('/messages/conversations');
export const getConversationWithUser = (userId, since) => axiosInstance.get(`/messages/conversation/${userId}${since ? `?since=${encodeURIComponent(since)}` : ''}`);
export const markConversationRead = (conversationId) => axiosInstance.patch(`/messages/read/${conversationId}`);
export const getUnreadMessageCount = () => axiosInstance.get('/messages/unread-count');
