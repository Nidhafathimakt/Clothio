import apiClient from '../api/apiClient';

export interface StylingPreferences {
  age?: string;
  occasion?: string;
  bodyType?: string;
  preferredColor?: string;
  season?: string;
  fashionStyle?: string;
}

export const aiService = {
  getStyling: async (preferences: StylingPreferences) => {
    const res = await apiClient.post('/ai/styling', preferences);
    return res.data.recommendations;
  },

  chat: async (message: string, history: { role: string; content: string }[] = []) => {
    const axios = (await import('axios')).default;
    const { API_BASE_URL } = await import('../constants/config');
    const res = await axios.post(`${API_BASE_URL}/ai/chat`, { message, history });
    return res.data.reply;
  },
};
