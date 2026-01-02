import apiClient from './axios';

export interface Ticket {
  id: number;
  title: string;
  description: string;
  price: number;
  currency?: string;
  category?: string;
  date?: string;
  location?: string;
  available_seats?: number;
  image_url?: string;
}

export const getTickets = async (): Promise<Ticket[]> => {
  const response = await apiClient.get('/tickets');
  // Handle different response formats
  const data = response.data;
  
  // If data is already an array, return it
  if (Array.isArray(data)) {
    return data;
  }
  
  // If data has a tickets property that's an array
  if (data && Array.isArray(data.tickets)) {
    return data.tickets;
  }
  
  // If data has a data property that's an array
  if (data && Array.isArray(data.data)) {
    return data.data;
  }
  
  // Fallback to empty array
  console.warn('Unexpected tickets response format:', data);
  return [];
};

export const getTicketById = async (id: number): Promise<Ticket> => {
  const response = await apiClient.get(`/tickets/${id}`);
  const data = response.data;
  
  // If data is the ticket object directly
  if (data && typeof data === 'object' && data.id) {
    return data;
  }
  
  // If data has a ticket property
  if (data && data.ticket) {
    return data.ticket;
  }
  
  // If data has a data property
  if (data && data.data) {
    return data.data;
  }
  
  throw new Error('Invalid ticket data received');
};
