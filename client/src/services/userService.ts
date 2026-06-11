import apiClient from '../api/apiClient';
import { User } from './authService';

export const userService = {
  getProfile: async (): Promise<User> => {
    const res = await apiClient.get('/auth/profile');
    return res.data.profile;
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    const res = await apiClient.put('/auth/profile', data);
    return res.data.profile;
  },
};
