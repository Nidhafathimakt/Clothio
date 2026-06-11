import { useMutation } from '@tanstack/react-query';
import { aiService, StylingPreferences } from '../services/aiService';
import toast from 'react-hot-toast';

export const useAIStylist = () => {
  const styling = useMutation({
    mutationFn: (prefs: StylingPreferences) => aiService.getStyling(prefs),
    onError: (err: Error) => toast.error(err.message),
  });

  const chat = useMutation({
    mutationFn: ({ message, history }: { message: string; history: { role: string; content: string }[] }) =>
      aiService.chat(message, history),
    onError: (err: Error) => toast.error(err.message),
  });

  return { styling, chat };
};
