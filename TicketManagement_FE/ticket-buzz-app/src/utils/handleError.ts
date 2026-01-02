import { toast } from 'sonner';

export const handleError = (error: any, defaultMessage: string = 'Something went wrong') => {
  const message = error?.response?.data?.message || error?.message || defaultMessage;
  toast.error(message);
  console.error('Error:', error);
};
