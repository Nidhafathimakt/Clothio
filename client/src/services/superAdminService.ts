import apiClient from '../api/apiClient';

export const superAdminService = {
  getAnalytics: async () => {
    const res = await apiClient.get('/super-admin/analytics');
    return res.data.analytics;
  },

  getAdmins: async () => {
    const res = await apiClient.get('/super-admin/admins');
    return res.data.admins;
  },

  createAdmin: async (data: { name: string; email: string; phone?: string; password: string }) => {
    const res = await apiClient.post('/super-admin/admins', data);
    return res.data.admin;
  },

  deleteAdmin: async (id: string) => {
    const res = await apiClient.delete(`/super-admin/admins/${id}`);
    return res.data;
  },

  getAllUsers: async () => {
    const res = await apiClient.get('/super-admin/users');
    return res.data.users;
  },
};
