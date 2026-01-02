import apiClient from './axios';

export interface CreateOrderPayload {
  amount: number;
  currency: string;
  receipt: string;
  user_id?: number;
  ticket_id?: number;
}

export interface VerifyPaymentPayload {
  order_id: string;
  payment_id: string;
  signature: string;
}

export const createOrder = async (payload: CreateOrderPayload) => {
  const response = await apiClient.post('/payments/create-order', payload);
  return response.data;
};

export const verifyPayment = async (payload: VerifyPaymentPayload) => {
  const response = await apiClient.post('/payments/verify', payload);
  return response.data;
};
