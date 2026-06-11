import apiClient from '../api/apiClient';
import { TOKEN_KEY } from '../constants/config';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'admin' | 'superAdmin';
  profileImage?: string;
  address?: Record<string, string>;
  status: string;
}

export const authService = {
  register: async (data: { name: string; email: string; phone?: string; password: string }) => {
    const res = await apiClient.post('/auth/register', data);
    if (res.data.accessToken) localStorage.setItem(TOKEN_KEY, res.data.accessToken);
    return res.data;
  },

  login: async (data: { email: string; password: string; rememberMe?: boolean }) => {
    const res = await apiClient.post('/auth/login', data);
    if (res.data.accessToken) localStorage.setItem(TOKEN_KEY, res.data.accessToken);
    return res.data;
  },

  logout: async () => {
    await apiClient.post('/auth/logout');
    localStorage.removeItem(TOKEN_KEY);
  },

  getProfile: async () => {
    const res = await apiClient.get('/auth/profile');
    return res.data.profile as User;
  },

  updateProfile: async (data: Partial<User>) => {
    const res = await apiClient.put('/auth/profile', data);
    return res.data.profile as User;
  },

  changePassword: async (oldPassword: string, newPassword: string) => {
    const res = await apiClient.put('/auth/change-password', { oldPassword, newPassword });
    return res.data;
  },

  forgotPassword: async (email: string) => {
    const res = await apiClient.post('/auth/forgot-password', { email });
    return res.data;
  },

  resetPassword: async (token: string, newPassword: string) => {
    const res = await apiClient.post('/auth/reset-password', { token, newPassword });
    return res.data;
  },

  refresh: async () => {
    const res = await apiClient.post('/auth/refresh');
    if (res.data.accessToken) localStorage.setItem(TOKEN_KEY, res.data.accessToken);
    return res.data;
  },
};
