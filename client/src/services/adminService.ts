import apiClient from '../api/apiClient';

export const adminService = {
  getDashboard: async () => {
    const res = await apiClient.get('/admin/dashboard');
    return res.data.stats;
  },

  getUsers: async () => {
    const res = await apiClient.get('/admin/users');
    return res.data.users;
  },

  updateUserStatus: async (id: string, status: 'active' | 'blocked') => {
    const res = await apiClient.patch(`/admin/users/${id}/status`, { status });
    return res.data.user;
  },
};
